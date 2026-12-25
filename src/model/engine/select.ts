// Selection policy (TECH-DESIGN-BE 4.5): score = expected drop in E per minute.
//   new item:   quota_c × share_sub × P(wrong) × gain(p) per minute  +  β · quota_c × share_sub × sd(θ_sub) per minute
//   due review: quota_c × (1 − R) / n_c per minute
// Thompson sampling: one sampleTheta draw per block. Caps: 10 items per block, reviews ≤ REVIEW_SHARE of the slots
// (15%, set on the simulator; the design allows up to 40%), new items
// from at most 2 subtopics, one true contrast item per false one (≤ 20% of a block), no figure twice in a block
// (in sign chapters the block's own sign may repeat),
// no qid again within 3 days unless due. The model returns codes; the UI words them through the i18n keys below.
import { guessOn, joinRecall, linkP, paceOf, sampleTheta, type Ability, type EngineState } from './ability';
import { retrievability } from './fsrs';
import { chapterPWrong } from './expected';
import { SIGN_CHAPTERS, type EngineBank } from './priors';
import { dayOf, DAY_MS, GUESS, hash32, knowFromP, seededRng, SLIP, type Clock, type Mode, type Qid, type Rng } from './types';

export type Reason = 'share' | 'due' | 'explore' | 'contrast' | 'mock' | 'rules' | 'check' | 'errors' | 'repeat';
/** i18n key per reason (src/i18n/{en,it}.json, param {topic} = chapter). */
export const REASON_KEY: Record<Reason, string> = {
  share: 'reason.share',
  due: 'reason.due',
  explore: 'reason.explore',
  contrast: 'reason.contrast',
  mock: 'reason.mock',
  rules: 'reason.rules',
  check: 'reason.check',
  errors: 'reason.errors',
  repeat: 'reason.repeat',
};
export interface Block {
  id: string;
  mode: Mode;
  items: Qid[];
  minutes: number;
  reason: Reason;
  /** i18n key of the one-line reason; `reason.shareTop` for the top chapter when it has 2 exam questions */
  reasonKey: string;
  chapter?: number;
  rank?: number;
  exam?: true;
  /** Error review only (D-57): per item, the missed subtopic it is asked for (a chapter fallback keeps that key). */
  forSub?: string[];
}
export interface Plan {
  day: string;
  seed: number;
  slots: number;
  minutes: number;
  blocks: Block[];
}
export interface PlanCtx {
  minutes: number;
  checkState?: 'none' | 'partial' | 'done';
  /** days between mocks at the learner's stage: 7 until M2, 3 after M2, 2 from M4 */
  mockGap?: number;
  available?: (q: Qid) => boolean;
  /** fitted learning-rate scale (goals.ts); 1 by default */
  rate?: number;
  /** statements seen outside the answer log (a "true on the same rule" reading, D-56): time last shown */
  seen?: (q: Qid) => number | undefined;
  /** Subtopics missed in 2 of the last 5 mocks (ruling #7, goals.repeatedRules over TestRow.missedSubs): their new
   *  items are worth TUNE.repeatBoost more, and they get a block of their own (REPEAT_N items) after the mock. */
  repeatSubs?: string[];
  /** false: no block of their own today (the app: the chapter was revised in the 3 days before); the boost stays */
  repeatBlock?: boolean;
}
export const BLOCK_MAX = 10;
export const REVIEW_SHARE = 0.15;
export const CONTRAST_SHARE = 0.2;
export const AVOID_DAYS = 3;
export const BETA = 0.15;
/** Share of a subtopic's learning that carries over to the rest of its chapter (the chapter level moves too). */
export const TRANSFER = 0.1;
export const CHECK_N = 60;
export const DEFAULT_SECS = 25;

/** Learning gain of practising an item answered right with probability p, scaled by the learner's learning rate.
 *  It is the engine's own learning step: skill rises by about learnStep × P(wrong), and P(wrong) falls by
 *  p(1 − p) per unit of skill. So P(wrong) × gain(p) is the expected drop in P(wrong) on the subtopic. */
export const gain = (p: number, rate = 1): number => rate * p * (1 - p) * 4;
/** The engine's learning step on a subtopic from one practice answer on an item known with probability k (the update
 *  adds learnStep × (1 − k)), scaled by the learner's rate; the factor 4 keeps it on the scale of BETA. */
export const stepOf = (k: number, rate = 1): number => rate * (1 - k) * 4;
/** Selection settings set on the simulator (tools/simulate.mjs --select). subGain: value a new item by its learning
 *  step times the slope of its whole subtopic (off: the v0.2.0 per-item gain). The review share grows from
 *  reviewLo (E at or above reviewEHi) to reviewHi (E at or below reviewELo): near the bar the errors that are left
 *  are mostly the learner's own open mistakes. */
export const TUNE = {
  /** The mock draw puts never-seen statements first and the last 3 days last (D-56). Held off by D-58: on base 5000
   *  it moves a blocking gate row (1 of 287 unreachable cohort dates shown reachable). Off: the plain random draw. */
  unseenDraw: false as boolean,
  subGain: true, reviewLo: REVIEW_SHARE, reviewHi: REVIEW_SHARE, reviewEHi: 4, reviewELo: 2, beta: 0.01, mistakes: true,
  /** Error review on new statements of the missed rules (D-57, ruling #4) in place of the re-ask of the missed ones.
   *  Off until the held-out ablation shows it lowers true E (DECISIONS D-58). */
  errSiblings: false as boolean,
  /** The ablation's sham arm: the same review, but from a random other chapter (simulator only). */
  errSham: false as boolean,
  /** With errSiblings: also after a practice block with errors, not only after a mock. */
  errPractice: true as boolean,
  /** Simulator only: the learner takes the error-review step after each mock (the re-ask when errSiblings is off).
   *  On in both arms of the D-57 ablation; off in the release gate runs, as in D-49 (D-58). */
  errStep: false as boolean,
  /** Shuffle the order inside a practice block across its subtopics (ruling #29). */
  mixBlock: true as boolean,
  /** Ruling #7: rules missed in 2 of the last 5 mocks get their own block, and their new items this value factor. */
  repeatRules: true as boolean,
  repeatBoost: 1.5,
};
/** The block on the rules missed in 2 of the last 5 mocks (ruling #7): this many items, from at most REPEAT_SUBS of them. */
export const REPEAT_N = 10;
export const REPEAT_SUBS = 3;
/** Review share of the slots at expected errors E (see TUNE). */
export function reviewShare(E: number): number {
  const t = Math.min(1, Math.max(0, (TUNE.reviewEHi - E) / Math.max(1e-9, TUNE.reviewEHi - TUNE.reviewELo)));
  return TUNE.reviewLo + t * (TUNE.reviewHi - TUNE.reviewLo);
}

/** Seconds an item is expected to take: the learner's median time per character, adjusted for figures. */
export function secondsFor(eb: EngineBank, st: EngineState, i: number): number {
  const mpc = paceOf(st);
  const base = mpc !== null ? (mpc * Math.max(20, eb.len[i]!)) / 1000 : DEFAULT_SECS * (0.6 + (0.4 * eb.len[i]!) / eb.lenMedian);
  return Math.min(90, Math.max(5, base + (eb.fig[i] ? 3 : 0)));
}
export function meanSeconds(eb: EngineBank, st: EngineState): number {
  const mpc = paceOf(st);
  return mpc !== null ? Math.min(90, Math.max(6, (mpc * eb.lenMedian) / 1000 + 1.5)) : DEFAULT_SECS;
}

function pPoint(s: Ability, eb: EngineBank, st: EngineState, i: number, now: number): number {
  const it = st.items.get(eb.qid[i]!),
    d = st.opts.itemDelta && it ? it.delta.mu : 0,
    t = st.opts.readSkill ? eb.trap[i]! : 0;
  return joinRecall(linkP(s.g.mu + s.ch[eb.ch[i]!]!.mu + s.sub[eb.key[i]!]!.mu - eb.b0[i]! - d + t * s.read.mu, 0, st.opts), it, now, st.opts, st.a.rs);
}

/** The chapters ranked by their share of E (1 = largest). */
export function chapterRanks(eb: EngineBank, st: EngineState, clock: Pick<Clock, 'now'>): { rank: number[]; pw: number[] } {
  const pw = chapterPWrong(eb, st.a, st.items, clock, st),
    order = pw.map((p, c) => ({ c, v: eb.quota[c]! * p })).sort((x, y) => y.v - x.v || x.c - y.c),
    rank = new Array(eb.chapters).fill(0);
  order.forEach((o, k) => (rank[o.c] = k + 1));
  return { rank, pw };
}

export function reasonKeyOf(reason: Reason, rank: number | undefined, quota: number | undefined): string {
  return reason === 'share' && rank === 1 && quota === 2 ? 'reason.shareTop' : REASON_KEY[reason];
}

/** What the learner has seen, for the mock draw (D-56): each statement's last answer time (or the day it was shown as
 *  a reading, E7), and now. */
export interface Seen {
  last: (q: Qid) => number | undefined;
  now: number;
}
/** Statements answered this many days before a mock go last in its draw (D-56). */
export const DRAW_RECENT_DAYS = 3;
/** A mock counts as fresh when at least this share of its 30 statements was not answered in the FRESH_DAYS before it. */
export const FRESH_DAYS = 14;
export const FRESH_SHARE = 0.7;
/** The engine's own view of what was seen: the last answer of every statement. */
export const seenOf = (st: EngineState, now: number, also?: (q: Qid) => number | undefined): Seen => ({
  now,
  last: (q) => {
    const a = st.items.get(q)?.last,
      b = also ? also(q) : undefined;
    return a === undefined ? b : b === undefined ? a : Math.max(a, b);
  },
});

/** A mock by the quota table: a quota-2 chapter's two items come from different subtopics and figures; no figure twice.
 *  With `seen` (D-56): never-seen statements first, then the least recently seen, and those answered in the last
 *  DRAW_RECENT_DAYS days last. Without it, the plain random draw (the simulator's true-mock measure uses it). */
export function drawExam(eb: EngineBank, rng: Rng, available?: (q: Qid) => boolean, seen?: Seen): Qid[] {
  if (seen) return drawUnseenFirst(eb, rng, seen, available);
  const out: number[] = [],
    figs = new Set<number>();
  for (let c = 0; c < eb.chapters; c++) {
    const pool = eb.byCh[c]!.filter((i) => !available || available(eb.qid[i]!)),
      subs = new Set<string>();
    let got = 0;
    for (let k = 0; k < 400 && got < eb.quota[c]! && pool.length; k++) {
      const i = pool[Math.floor(rng() * pool.length)]!;
      if (out.includes(i) || (eb.fig[i] && figs.has(eb.fig[i]!)) || (k < 300 && subs.has(eb.key[i]!))) continue;
      out.push(i);
      subs.add(eb.key[i]!);
      if (eb.fig[i]) figs.add(eb.fig[i]!);
      got++;
    }
  }
  for (let k = out.length - 1; k > 0; k--) {
    const j = Math.floor(rng() * (k + 1));
    [out[k], out[j]] = [out[j]!, out[k]!];
  }
  return out.map((i) => eb.qid[i]!);
}

function drawUnseenFirst(eb: EngineBank, rng: Rng, seen: Seen, available?: (q: Qid) => boolean): Qid[] {
  const out: number[] = [],
    figs = new Set<number>(),
    taken = new Set<number>(),
    recent = seen.now - DRAW_RECENT_DAYS * DAY_MS;
  // 0: never seen (in random order), 1: seen before the last 3 days, 2: seen in them; within 1 and 2 the oldest first
  const tier = (t: number | undefined) => (t === undefined ? 0 : t < recent ? 1 : 2);
  for (let c = 0; c < eb.chapters; c++) {
    const pool = eb.byCh[c]!.filter((i) => !available || available(eb.qid[i]!));
    for (let k = pool.length - 1; k > 0; k--) {
      const j = Math.floor(rng() * (k + 1));
      [pool[k], pool[j]] = [pool[j]!, pool[k]!];
    }
    const at = new Map(pool.map((i) => [i, seen.last(eb.qid[i]!)]));
    const order = pool
      .map((i, k) => ({ i, k, t: at.get(i), r: tier(at.get(i)) }))
      .sort((x, y) => x.r - y.r || (x.r ? x.t! - y.t! : 0) || x.k - y.k)
      .map((x) => x.i);
    const subs = new Set<string>();
    let got = 0;
    // the subtopic rule first; only when the chapter cannot meet it is a second statement of one subtopic taken
    for (const distinct of [true, false]) {
      for (const i of order) {
        if (got >= eb.quota[c]!) break;
        if (taken.has(i) || (eb.fig[i] && figs.has(eb.fig[i]!)) || (distinct && subs.has(eb.key[i]!))) continue;
        out.push(i);
        taken.add(i);
        subs.add(eb.key[i]!);
        if (eb.fig[i]) figs.add(eb.fig[i]!);
        got++;
      }
    }
  }
  for (let k = out.length - 1; k > 0; k--) {
    const j = Math.floor(rng() * (k + 1));
    [out[k], out[j]] = [out[j]!, out[k]!];
  }
  return out.map((i) => eb.qid[i]!);
}

/** Today's plan. Built once a day with seed = hash(day, answers so far) unless an rng is passed (D-21). */
export function buildPlan(eb: EngineBank, st: EngineState, ctx: PlanCtx, clock: Clock, rng?: Rng): Plan {
  const day = dayOf(clock.now, clock),
    seed = hash32(day + ':' + st.n),
    r = rng || seededRng(seed),
    secs = meanSeconds(eb, st),
    // minutes that are not a number (a damaged setting) give the smallest plan, not an empty one
    slots = Math.max(BLOCK_MAX, Number.isFinite(ctx.minutes) ? Math.round((ctx.minutes * 60) / secs) : 0),
    blocks: Block[] = [],
    used = new Set<Qid>(),
    ok = (q: Qid) => !used.has(q) && (!ctx.available || ctx.available(q));
  let left = slots;
  const { rank, pw: chPw } = chapterRanks(eb, st, clock),
    eNow = chPw.reduce((a, p, c) => a + eb.quota[c]! * p, 0);
  // 1. the check comes first while it is not finished
  if (ctx.checkState !== 'done' && st.checkN < CHECK_N && ctx.checkState !== undefined) {
    const n = CHECK_N - st.checkN;
    blocks.push({ id: 'check', mode: 'c', items: [], minutes: Math.round((n * secs) / 60), reason: 'check', reasonKey: REASON_KEY.check });
    left -= n;
  }
  // 2. a mock when the gap since the last one is reached
  const mockDays = Object.values(st.mocks)
    .filter((m) => m.n >= 20)
    .map((m) => m.day)
    .sort();
  const lastMock = mockDays[mockDays.length - 1],
    gap = lastMock ? Math.round((Date.parse(day) - Date.parse(lastMock)) / DAY_MS) : 99;
  // imported paper answers (V1) count toward the CHECK_N answers a first mock needs: a learner with months of paper
  // mocks does not need 60 answers in the app first (V6)
  if ((ctx.checkState === undefined || ctx.checkState === 'done') && ctx.minutes >= 20 && gap >= (ctx.mockGap ?? 7) && st.n + (st.nImport ?? 0) >= CHECK_N) {
    const items = drawExam(eb, r, ctx.available, TUNE.unseenDraw ? seenOf(st, clock.now, ctx.seen) : undefined);
    items.forEach((q) => used.add(q));
    blocks.push({ id: 'mock', mode: 'x', items, minutes: 20, reason: 'mock', reasonKey: REASON_KEY.mock, exam: true });
    left -= Math.round((20 * 60) / secs);
  }
  // 3. due reviews, highest score first, at most REVIEW_SHARE of the slots
  const now = clock.now,
    due: { i: number; v: number }[] = [];
  for (const [q, it] of st.items) {
    if (!it.tracked || it.closed || !it.mem || it.mem.due > now) continue;
    // nothing answered today comes back today, a miss least of all (D-56): it waits for tomorrow
    if (it.last && dayOf(it.last, clock) === day) continue;
    const i = eb.idx.get(q);
    if (i === undefined || !ok(q)) continue;
    const c = eb.ch[i]!;
    due.push({ i, v: (eb.quota[c]! * (1 - retrievability(it.mem, clock))) / eb.byCh[c]!.length / (secondsFor(eb, st, i) / 60) });
  }
  due.sort((x, y) => y.v - x.v || x.i - y.i);
  const revCap = Math.floor(Math.max(0, left) * reviewShare(eNow)),
    revs = due.slice(0, revCap).map((d) => d.i);
  for (let k = 0; k < revs.length; k += BLOCK_MAX) {
    const part = revs.slice(k, k + BLOCK_MAX);
    part.forEach((i) => used.add(eb.qid[i]!));
    blocks.push({
      id: 'rev' + k / BLOCK_MAX, mode: 'r', items: part.map((i) => eb.qid[i]!), reason: 'due', reasonKey: REASON_KEY.due,
      minutes: part.reduce((a, i) => a + secondsFor(eb, st, i), 0) / 60,
    });
  }
  left -= revs.length;
  // 4. new-item blocks, one Thompson draw each
  const recent = (q: Qid) => {
    const it = st.items.get(q);
    if (!it) return false;
    if (it.tracked && !it.closed && !TUNE.mistakes) return true; // open mistakes come back through reviews only
    return now - it.last < AVOID_DAYS * DAY_MS;
  };
  const sd = (k: string, c: number) => Math.sqrt((st.a.sub[k]?.v ?? 0.25) + st.a.ch[c]!.v);
  const gm = guessOn(st.opts);
  const repeatSubs = TUNE.repeatRules ? (ctx.repeatSubs ?? []).filter((k) => eb.bySub.has(k)) : [],
    boost = new Set(repeatSubs);
  // 3b. the rules missed in 2 of the last 5 mocks (ruling #7): one block of their new items, the most valuable first
  // (one Thompson draw, as every block), at least one with each answer when both exist, no figure twice
  if (repeatSubs.length && ctx.repeatBlock !== false && left >= 3) {
    const s = sampleTheta(st.a, eb, r),
      subs = repeatSubs.slice(0, REPEAT_SUBS),
      cand: { i: number; v: number }[] = [];
    for (const k of subs)
      for (const i of eb.bySub.get(k)!) {
        const q = eb.qid[i]!;
        if (!ok(q) || recent(q)) continue;
        const p = pPoint(s, eb, st, i, now),
          kn = gm ? knowFromP(p) : p;
        cand.push({ i, v: (eb.quota[eb.ch[i]!]! * stepOf(kn, ctx.rate ?? 1) * 60) / secondsFor(eb, st, i) });
      }
    cand.sort((x, y) => y.v - x.v || x.i - y.i);
    const size = Math.min(REPEAT_N, left),
      pick: number[] = [],
      figs = new Set<number>();
    // round-robin over the rules, so each one gets its share of the block
    const bySubC = subs.map((k) => cand.filter((c) => eb.key[c.i] === k).map((c) => c.i));
    for (let round = 0; pick.length < size && bySubC.some((l) => l.length); round++)
      for (const l of bySubC) {
        while (l.length) {
          const i = l.shift()!;
          if (eb.fig[i] && figs.has(eb.fig[i]!)) continue;
          pick.push(i);
          if (eb.fig[i]) figs.add(eb.fig[i]!);
          break;
        }
        if (pick.length >= size) break;
      }
    // one statement with the other answer when the block has only one kind and the rules have the other
    if (pick.length > 1 && new Set(pick.map((i) => eb.ans[i])).size === 1) {
      const other = cand.find((c) => eb.ans[c.i] !== eb.ans[pick[0]!] && !pick.includes(c.i) && !(eb.fig[c.i] && figs.has(eb.fig[c.i]!)));
      if (other) pick[pick.length - 1] = other.i;
    }
    if (pick.length) {
      const mr = seededRng(hash32(seed + ':repeat'));
      for (let x = pick.length - 1; x > 0; x--) {
        const j = Math.floor(mr() * (x + 1));
        [pick[x], pick[j]] = [pick[j]!, pick[x]!];
      }
      pick.forEach((i) => used.add(eb.qid[i]!));
      const c = +subs[0]!.split(':')[0]!;
      blocks.push({
        id: 'repeat', mode: 'w', items: pick.map((i) => eb.qid[i]!), reason: 'repeat', reasonKey: REASON_KEY.repeat, chapter: c, forSub: pick.map((i) => eb.key[i]!),
        minutes: pick.reduce((a, i) => a + secondsFor(eb, st, i), 0) / 60,
      });
      left -= pick.length;
    }
  }
  let bn = 0;
  while (left >= 3 && bn < 20) {
    const s = sampleTheta(st.a, eb, r);
    const val = new Float64Array(eb.n),
      bon = new Float64Array(eb.n),
      pk = new Float64Array(eb.n),
      slope = new Map<string, number>(),
      bySub = new Map<string, number[]>();
    // the drop in the subtopic's mean P(wrong) per unit of its skill: mean of dP(wrong)/dθ over all its items
    for (let i = 0; i < eb.n; i++) {
      const p = pPoint(s, eb, st, i, now),
        k = gm ? knowFromP(p) : p;
      pk[i] = k;
      slope.set(eb.key[i]!, (slope.get(eb.key[i]!) || 0) + (gm ? 1 - GUESS - SLIP : 1) * k * (1 - k));
    }
    for (const [k, v] of slope) slope.set(k, v / eb.bySub.get(k)!.length);
    for (let i = 0; i < eb.n; i++) {
      const q = eb.qid[i]!;
      if (!ok(q) || recent(q)) continue;
      const c = eb.ch[i]!,
        k = eb.key[i]!,
        w = eb.quota[c]! * (eb.share.get(k)! + TRANSFER),
        perMin = 60 / secondsFor(eb, st, i);
      // expected drop in E: the learning step of this item (larger when it is not known) times the subtopic's slope
      val[i] = (TUNE.subGain ? w * stepOf(pk[i]!, ctx.rate ?? 1) * slope.get(k)! * perMin : w * (1 - pk[i]!) * gain(pk[i]!, ctx.rate ?? 1) * perMin) * (boost.has(k) ? TUNE.repeatBoost : 1);
      bon[i] = TUNE.beta * w * sd(k, c) * perMin;
      const l = bySub.get(k);
      if (l) l.push(i);
      else bySub.set(k, [i]);
    }
    if (!bySub.size) break;
    const subScore = (l: number[]) => {
      const t = l.map((i) => val[i]! + bon[i]!).sort((x, y) => y - x);
      const top = t.slice(0, 5);
      return top.reduce((a, b) => a + b, 0) / Math.max(5, top.length);
    };
    const ranked = Array.from(bySub.entries())
      .map(([k, l]) => ({ k, l, v: subScore(l) }))
      .sort((x, y) => y.v - x.v || (x.k < y.k ? -1 : 1));
    const first = ranked[0]!,
      c = +first.k.split(':')[0]!,
      second = ranked.find((x) => x !== first && +x.k.split(':')[0]! === c && x.v >= 0.5 * first.v);
    const size = Math.min(BLOCK_MAX, left);
    const byScore = (l: number[]) => l.slice().sort((x, y) => val[y]! + bon[y]! - (val[x]! + bon[x]!) || x - y);
    let pool = byScore(first.l).slice(0, second ? Math.ceil(size * 0.6) : size);
    if (second) pool = pool.concat(byScore(second.l));
    // when the subtopics run out, fill from the same chapter
    pool = pool.concat(byScore(eb.byCh[c]!.filter((i) => val[i]! + bon[i]! > 0 && !pool.includes(i))));
    const pick: number[] = [],
      figs = new Set<number>(),
      own = new Set([first.k, second ? second.k : first.k]);
    // in sign chapters a subtopic is one sign, so its figure may repeat inside the block's own subtopics;
    // without this the figure cap would spread a sign block over 10 subtopics
    const figBlocked = (j: number) => !!eb.fig[j] && figs.has(eb.fig[j]!) && !(SIGN_CHAPTERS.has(c) && own.has(eb.key[j]!));
    for (const i of pool) {
      if (pick.length >= size) break;
      if (pick.includes(i) || figBlocked(i)) continue;
      pick.push(i);
      if (eb.fig[i]) figs.add(eb.fig[i]!);
    }
    if (!pick.length) break;
    // contrast: one true sibling for each false item, up to 20% of the block
    const maxC = Math.floor(size * CONTRAST_SHARE);
    let nC = 0;
    const paired = new Set<number>();
    for (const i of pick.filter((j) => !eb.ans[j])) {
      if (nC >= maxC) break;
      if (!pick.includes(i)) continue; // dropped to make room for an earlier contrast
      const sib = (eb.bySub.get(eb.key[i]!) || []).find(
        (j) => eb.ans[j] && !pick.includes(j) && ok(eb.qid[j]!) && !recent(eb.qid[j]!) && !figBlocked(j),
      );
      if (sib === undefined) continue;
      if (pick.length >= size) {
        // make room: the last true item, else the last false item that is not this one and has no contrast yet
        const drop = pick.filter((j) => eb.ans[j] === 1 && !paired.has(j)).pop() ?? pick.filter((j) => j !== i && !eb.ans[j] && !paired.has(j)).pop();
        if (drop === undefined) continue;
        pick.splice(pick.indexOf(drop), 1);
      }
      pick.push(sib);
      paired.add(i).add(sib);
      if (eb.fig[sib]) figs.add(eb.fig[sib]!);
      nC++;
    }
    // interleave (ruling #29): the block's subtopics and its contrast items in a mixed order, not one subtopic after
    // the other. Its own rng from the plan seed, so the Thompson draws of the later blocks stay as they were.
    if (TUNE.mixBlock) {
      const mr = seededRng(hash32(seed + ':mix:' + bn));
      for (let x = pick.length - 1; x > 0; x--) {
        const j = Math.floor(mr() * (x + 1));
        [pick[x], pick[j]] = [pick[j]!, pick[x]!];
      }
    }
    const exploit = pick.reduce((a, i) => a + val[i]!, 0),
      explore = pick.reduce((a, i) => a + bon[i]!, 0);
    const reason: Reason = explore > exploit ? 'explore' : nC >= 2 && exploit < 2 * explore ? 'contrast' : 'share';
    pick.forEach((i) => used.add(eb.qid[i]!));
    blocks.push({
      id: 'b' + bn, mode: reason === 'explore' ? 'f' : 'w', items: pick.map((i) => eb.qid[i]!), reason,
      reasonKey: reasonKeyOf(reason, rank[c], eb.quota[c]), chapter: c, rank: rank[c],
      minutes: pick.reduce((a, i) => a + secondsFor(eb, st, i), 0) / 60,
    });
    left -= pick.length;
    bn++;
  }
  return { day, seed, slots, minutes: ctx.minutes, blocks };
}

/** Error review (D-57, ruling #4): at most this many missed subtopics, 3 new statements each, about 12 minutes. */
export const ERR_SUBS = 5;
export const ERR_PER_SUB = 3;
export const ERR_MINUTES = 12;
/** A subtopic with fewer statements than this takes its siblings from the whole chapter. */
export const ERR_MIN_SUB = 4;

export interface ErrorReviewCtx {
  /** the statements just answered wrong (a mock or a practice block), in the order asked */
  missed: Qid[];
  /** missedSubs of the last mocks, newest last (TestRow.missedSubs, D-56): a subtopic missed in 2 of the last 5 goes first */
  pastMissedSubs?: string[][];
  available?: (q: Qid) => boolean;
  /** time last seen outside the answer log (the "true on the same rule" readings) */
  seen?: (q: Qid) => number | undefined;
  /** the ablation's sham arm: siblings from a random other chapter */
  sham?: boolean;
}

/**
 * The error review after a mock or a practice block with errors: for each missed subtopic, 3 statements of the same
 * rule that are not the missed ones, at least one with the opposite answer, none answered in the last 3 days, never
 * seen first. Subtopics missed in 2 of the last 5 mocks first, then by exam weight (chapter quota over its
 * subtopics). Mode 'w' (practice). Null when nothing is left to ask.
 */
export function errorReview(eb: EngineBank, st: EngineState, ctx: ErrorReviewCtx, clock: Pick<Clock, 'now'>, rng: Rng): Block | null {
  const now = clock.now,
    missed = new Set(ctx.missed),
    seen = seenOf(st, now, ctx.seen),
    avoid = now - AVOID_DAYS * DAY_MS;
  const firstMiss = new Map<string, number>();
  for (const q of ctx.missed) {
    const i = eb.idx.get(q);
    if (i !== undefined && !firstMiss.has(eb.key[i]!)) firstMiss.set(eb.key[i]!, i);
  }
  if (!firstMiss.size) return null;
  const past = (ctx.pastMissedSubs ?? []).slice(-5);
  const often = (k: string) => past.filter((l) => l.includes(k)).length >= 2;
  const weight = (k: string) => {
    const c = +k.split(':')[0]!;
    return eb.quota[c]! / Math.max(1, eb.subsOf[c]!.length);
  };
  const order = [...firstMiss.keys()]
    .map((k, n) => ({ k, n, o: often(k) ? 1 : 0, w: weight(k) }))
    .sort((x, y) => y.o - x.o || y.w - x.w || x.n - y.n)
    .slice(0, ERR_SUBS);
  const taken = new Set<number>(),
    items: number[] = [],
    forSub: string[] = [];
  let secs = 0;
  for (const { k } of order) {
    const miss = firstMiss.get(k)!,
      c = eb.ch[miss]!;
    let from: number[];
    if (ctx.sham) {
      const other = Array.from({ length: eb.chapters }, (_, x) => x).filter((x) => x !== c);
      from = eb.byCh[other[Math.floor(rng() * other.length)]!]!;
    } else {
      const sub = eb.bySub.get(k) ?? [];
      from = sub.length < ERR_MIN_SUB ? eb.byCh[c]! : sub;
    }
    const pool = from.filter((i) => {
      const q = eb.qid[i]!;
      if (missed.has(q) || taken.has(i) || (ctx.available && !ctx.available(q))) return false;
      const t = seen.last(q);
      return t === undefined || t < avoid;
    });
    for (let x = pool.length - 1; x > 0; x--) {
      const j = Math.floor(rng() * (x + 1));
      [pool[x], pool[j]] = [pool[j]!, pool[x]!];
    }
    // never seen first (in random order), then the least recently seen
    const ranked = pool
      .map((i, n) => ({ i, n, t: seen.last(eb.qid[i]!) }))
      .sort((x, y) => (x.t === undefined ? 0 : 1) - (y.t === undefined ? 0 : 1) || (x.t ?? 0) - (y.t ?? 0) || x.n - y.n)
      .map((x) => x.i);
    const pick: number[] = [];
    const opp = ranked.find((i) => eb.ans[i] !== eb.ans[miss]);
    if (opp !== undefined) pick.push(opp);
    for (const i of ranked) {
      if (pick.length >= ERR_PER_SUB) break;
      if (!pick.includes(i)) pick.push(i);
    }
    const cost = pick.reduce((a, i) => a + secondsFor(eb, st, i), 0);
    if (items.length && secs + cost > ERR_MINUTES * 60) break;
    for (const i of pick) {
      taken.add(i);
      items.push(i);
      forSub.push(k);
    }
    secs += cost;
  }
  if (!items.length) return null;
  return { id: 'errors', mode: 'w', items: items.map((i) => eb.qid[i]!), minutes: secs / 60, reason: 'errors', reasonKey: REASON_KEY.errors, forSub };
}
