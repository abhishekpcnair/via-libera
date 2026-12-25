// Bayesian IRT with hierarchical shrinkage (TECH-DESIGN-BE 4.1).
// theta = g + ch[c] + sub[c:s]; logit k = theta − (b0_i + δ_i) + trap_i · read, k = P(knows the rule).
// Guessing model (opts.guess, on by default): a forced answer is right with GUESS·(1 − k) + (1 − SLIP)·k; in the
// check, "Non lo so" is seen only when the learner does not know, at the learner's own rate q (estimated from the
// check: q = "Non lo so" / ("Non lo so" + 2 × wrong)). Off: the logit is P(correct) itself (the v0.2.0 link).
// One extended-Kalman (Laplace) step per answer over diagonal Gaussians: means and variances both move.
// replay() over the answer log is the only definition of engine state; applyEvent() is its single step.
import { FSRS5_DEFAULT, grade, refit, retrievability, review, type FsrsParams, type Mem, type ReviewLog } from './fsrs';
import type { EngineBank } from './priors';
import {
  clamp, clampP, dayOf, daysFrom, GUESS, IMPORT_MODES, KNOWN_MODES, normal, pFromKnow, REVIEW_MODES_V2, sigmoid, sigmoidMean, SLIP,
  type Clock, type Ev, type Gauss, type Qid, type Rng,
} from './types';

export interface Ability {
  g: Gauss;
  ch: Gauss[];
  sub: Record<string, Gauss>;
  read: Gauss;
  day: string;
  /** V2: the learner's own weight of item recall in the join, [items missed before, items only right before];
   *  undefined = [1, 1] (the shipped join). Fitted from the learner's repeat answers (opts.recallFit). */
  rs?: [number, number];
}
export const PRIOR = { g: 1.0, ch: 0.49, sub: 0.25, read: 0.16, delta: 0.25 } as const;
/** Variance added per idle day (capped at the prior). */
export const DRIFT = { g: 0.002, ch: 0.003, sub: 0.006, read: 0.002 } as const;
const V_FLOOR = 0.004;
/** Process noise per practice answer: learning moves the subtopic (and a little the chapter), so recent change
 *  is credited there and not to the overall skill. */
/** Modes whose answers also move the overall and chapter skill. */
export const LEVEL_MODES = new Set(['c', 'x', 'd']);
export const LEARN_NOISE = { sub: 0.04, ch: 0.01 } as const;
/** Mean P(wrong) of a new learner over the bank (D-19 baseline). Re-set for the guessing model (DEF-08): 0.2 meant
 *  P(knows) about 0.63 for someone who has not studied yet, and the Result came out too low after the check. */
export const NEW_LEARNER_PWRONG = 0.3;

export interface EngineOpts {
  itemDelta: boolean;
  readSkill: boolean;
  decay: boolean;
  refit: boolean;
  /** How item recall (FSRS) joins skill on tracked items. */
  recall: 'mix' | 'max' | 'none';
  /** Let repeat answers of an item move skill too. Off: a repeat measures memory of that item, so it moves δ and FSRS only. */
  skillFromRepeats: boolean;
  /** expected gain of the subtopic skill per practice answer with feedback, scaled by P(wrong) (guessing model:
   *  by 1 − P(knows)); 0.4 set on the simulator with the guessing model (0.2 with the v0.2.0 link) */
  learnStep: number;
  /** share of the learning step that also moves the chapter skill (all its subtopics); default 0 */
  learnCh?: number;
  /** "Non lo so" as the outcome of a blind guess (0.5, and never above the prediction) and not as a wrong answer.
   *  P(correct) and E are on the scale of forced answers (a guess is right half the time, D-06), so a wrong-answer
   *  update reads a learner who uses "Non lo so" as weaker than one who guesses. Default: off (see engine-audit.md). */
  dkAsGuess?: boolean;
  /** mean P(wrong) of a new learner over the bank; default NEW_LEARNER_PWRONG */
  baseline?: number;
  /** Guessing model (DEF-08): the logit is P(knows); a forced answer is a guess when the learner does not know, and
   *  "Non lo so" is strong evidence of not knowing. Off (false): the v0.2.0 link, logit = P(correct). Default on. */
  guess?: boolean;
  /** Weight of one imported paper answer (mode 'i', V1) in the skill and item updates; 0 ignores them (the shipped
   *  behaviour before V1). */
  importWeight?: number;
  /** Extra drift per idle day after imported evidence, as a multiple of DRIFT (the age discount of paper answers, V1). */
  importDrift?: number;
  /** V2: fit the weight of item recall in the join from the learner's own repeat answers (a grid of 0..1 by log-loss,
   *  per group: items missed before / items only right before). Off: the shipped join (weight 1). */
  recallFit?: boolean;
  /** V2 groups: 'tracked' (missed at least once / never missed) or 'open' (missed and not yet right on a later day /
   *  the rest) */
  recallGroups?: 'tracked' | 'open';
}
export const DEFAULT_OPTS: EngineOpts = {
  itemDelta: true, readSkill: true, decay: true, refit: false, recall: 'max', skillFromRepeats: false, learnStep: 0.4, learnCh: 0.05, guess: true,
  importWeight: 0.3, importDrift: 4, recallFit: true, recallGroups: 'open',
};
/** V2 recall-weight fit: repeat answers of a group before it may move from 1, and the log-loss gain (nats) over the
 *  weight 1 it must show. */
export const RECALL_FIT = { min: 30, margin: 2 } as const;
export const RS_GRID = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1];
/** The guessing model is on unless an option set turns it off. */
export const guessOn = (opts: EngineOpts): boolean => opts.guess !== false;
/** P(correct) of a forced answer from a logit mean and variance, under the option set's link. */
export function linkP(m: number, v: number, opts: EngineOpts): number {
  const k = sigmoidMean(m, v);
  return guessOn(opts) ? pFromKnow(k) : clampP(k);
}

export interface ItemState {
  delta: Gauss;
  mem: Mem | null;
  tracked: boolean;
  newToYou: boolean;
  closed: boolean;
  rightDays: string[];
  sibOk: boolean;
  last: number;
  n: number;
  /** The day of the last wrong answer ('' for none). A right answer on that same day earns no closing credit (D-56). */
  lastWrongDay: string;
}
export const newItem = (): ItemState => ({
  delta: { mu: 0, v: PRIOR.delta }, mem: null, tracked: false, newToYou: false, closed: false, rightDays: [], sibOk: false, last: 0, n: 0,
  lastWrongDay: '',
});

const subG = (a: Ability, k: string): Gauss => a.sub[k] || { mu: 0, v: PRIOR.sub };

/** Logit mean and variance of an item for the learner. */
export function itemLogit(a: Ability, eb: EngineBank, i: number, delta?: Gauss, opts: EngineOpts = DEFAULT_OPTS): { m: number; v: number } {
  const c = eb.ch[i]!,
    ch = a.ch[c]!,
    sb = subG(a, eb.key[i]!),
    t = opts.readSkill ? eb.trap[i]! : 0,
    d = opts.itemDelta && delta ? delta : { mu: 0, v: 0 };
  return {
    m: a.g.mu + ch.mu + sb.mu - eb.b0[i]! - d.mu + t * a.read.mu,
    v: a.g.v + ch.v + sb.v + d.v + t * a.read.v,
  };
}

/** Posterior-mean P(correct) from skill alone, clamped to [0.02, 0.98]. */
export function pSkill(a: Ability, eb: EngineBank, i: number, delta?: Gauss, opts: EngineOpts = DEFAULT_OPTS): number {
  const { m, v } = itemLogit(a, eb, i, delta, opts);
  return linkP(m, v, opts);
}

/** P(correct) with item memory joined on tracked items (D-06 formula choice in opts.recall). */
export function pCorrect(a: Ability, eb: EngineBank, i: number, it: ItemState | undefined, clock: Pick<Clock, 'now'>, opts: EngineOpts = DEFAULT_OPTS): number {
  const ps = pSkill(a, eb, i, it && it.delta, opts);
  return joinRecall(ps, it, clock.now, opts, a.rs);
}
/** Join item memory (FSRS recall R) to a skill-based P(correct) for an item seen before. */
export function joinRecall(ps: number, it: ItemState | undefined, now: number, opts: EngineOpts, rs?: [number, number]): number {
  if (!it || !it.mem || opts.recall === 'none') return ps;
  const R = retrievability(it.mem, { now }) * recallScale(rs, it, opts);
  return clampP(opts.recall === 'mix' ? R + (1 - R) * ps : Math.max(ps, 0.5 + 0.5 * R));
}
/** The learner's recall weight for one item (V2): by whether the item was ever missed. */
export const recallGroup = (it: Pick<ItemState, 'tracked' | 'rightDays'>, opts?: Pick<EngineOpts, 'recallGroups'>): 0 | 1 =>
  (opts && opts.recallGroups === 'open' ? it.tracked && it.rightDays.length === 0 : it.tracked) ? 0 : 1;
export const recallScale = (rs: [number, number] | undefined, it: Pick<ItemState, 'tracked' | 'rightDays'>, opts?: Pick<EngineOpts, 'recallGroups'>): number =>
  rs ? rs[recallGroup(it, opts)] : 1;

/** Stats (D-72): the chance right on a rule (subtopic) in the exam, at the mean of its items (P(correct) floored at
 *  0.5, as E is), with a 10th to 90th range from the spread of the skill behind it (overall, chapter and rule). Skill
 *  only: item memory is left out, so it says how well the rule is known, not how well its seen items are remembered. */
export function subSkill(a: Ability, eb: EngineBank, key: string, opts: EngineOpts = DEFAULT_OPTS): { p: number; lo: number; hi: number } {
  const list = eb.bySub.get(key) || [];
  if (!list.length) return { p: 0.5, lo: 0.5, hi: 0.5 };
  const c = eb.ch[list[0]!]!,
    ch = a.ch[c]!,
    sb = subG(a, key),
    m0 = a.g.mu + ch.mu + sb.mu,
    v0 = a.g.v + ch.v + sb.v,
    z = 1.2816 * Math.sqrt(v0),
    gm = guessOn(opts),
    at = (m: number) => Math.max(0.5, gm ? pFromKnow(sigmoid(m)) : clampP(sigmoid(m)));
  let p = 0,
    lo = 0,
    hi = 0;
  for (const i of list) {
    const off = -eb.b0[i]! + (opts.readSkill ? eb.trap[i]! * a.read.mu : 0);
    p += Math.max(0.5, linkP(m0 + off, v0, opts));
    lo += at(m0 + off - z);
    hi += at(m0 + off + z);
  }
  const n = list.length;
  return { p: p / n, lo: Math.min(p / n, lo / n), hi: Math.max(p / n, hi / n) };
}

/** A fresh ability whose mean P(wrong) over the bank is NEW_LEARNER_PWRONG. */
export function initAbility(eb: EngineBank, opts: EngineOpts = DEFAULT_OPTS, target = NEW_LEARNER_PWRONG): Ability {
  const a: Ability = {
    g: { mu: 0, v: PRIOR.g },
    ch: Array.from({ length: eb.chapters }, () => ({ mu: 0, v: PRIOR.ch })),
    sub: {},
    read: { mu: 0, v: PRIOR.read },
    day: '',
  };
  let lo = -4,
    hi = 6;
  for (let k = 0; k < 40; k++) {
    a.g.mu = (lo + hi) / 2;
    let w = 0;
    for (let i = 0; i < eb.n; i++) w += 1 - pSkill(a, eb, i, undefined, opts);
    if (w / eb.n > target) lo = a.g.mu;
    else hi = a.g.mu;
  }
  a.g.mu = (lo + hi) / 2;
  return a;
}

function cloneAbility(a: Ability): Ability {
  return { g: { ...a.g }, ch: a.ch.map((x) => ({ ...x })), sub: { ...a.sub }, read: { ...a.read }, day: a.day, ...(a.rs ? { rs: a.rs } : {}) };
}

/** One EKF step on the components listed. J: Jacobian of the logit by each component. Mutates the Gauss objects. */
function ekf(parts: { x: Gauss; J: number }[], m: number, y: number, weight = 1, cap = false): void {
  let S = 0;
  for (const p of parts) S += p.J * p.J * p.x.v;
  const p0 = sigmoid(m),
    pp = sigmoidMean(m, S),
    info = Math.max(1e-4, p0 * (1 - p0)) * weight,
    den = info * S + 1,
    yy = cap ? Math.min(y, pp) : y;
  for (const p of parts) {
    const k = (p.x.v * p.J) / den;
    p.x.mu += k * (yy - pp) * weight;
    p.x.v = Math.max(V_FLOOR, p.x.v - (p.x.v * p.x.v * p.J * p.J * info) / den);
  }
}

/** Likelihood of one outcome as A + B·k, k = P(knows) (guessing model). */
export interface Lik {
  A: number;
  B: number;
}
/** A learner's "Non lo so" rate q in the check: dk / (dk + 2 × wrong), shrunk towards 0.2 at the start. A learner
 *  who does not know says "Non lo so" at rate q and otherwise guesses (wrong half the time), so dk / wrong = 2q / (1 − q). */
export function dkRate(dk: number, wrong: number): number {
  return (dk + 0.2) / (dk + 2 * wrong + 1);
}
/** The outcome likelihood under the guessing model. q: the "Non lo so" rate in the check; 0 elsewhere. */
export function outcomeLik(ok: number, dk: number | undefined, q: number): Lik {
  if (dk) return { A: 1, B: -1 }; // ∝ q·(1 − k): only a learner who does not know says "Non lo so"
  const c = (1 - q) * GUESS; // P(a learner who does not know answers anyway and is right by luck)
  return ok ? { A: c, B: 1 - SLIP - c } : { A: c, B: SLIP - c };
}
/** One Laplace step for a likelihood A + B·σ(m). The score uses the probit mean of σ over the prior (as ekf does);
 *  the curvature is the observed one at the mean, floored. For A = 0, B = 1 (or A = 1, B = −1) it equals ekf. */
function ekfLik(parts: { x: Gauss; J: number }[], m: number, L: Lik, weight = 1): void {
  let S = 0;
  for (const p of parts) S += p.J * p.J * p.x.v;
  const sb = sigmoidMean(m, S),
    s0 = sigmoid(m),
    g = (weight * (L.B * sb * (1 - sb))) / Math.max(1e-6, L.A + L.B * sb),
    L0 = Math.max(1e-6, L.A + L.B * s0),
    d0 = L.B * s0 * (1 - s0),
    h = weight * Math.max(1e-4, -((d0 * (1 - 2 * s0)) / L0 - (d0 * d0) / (L0 * L0))),
    den = h * S + 1;
  for (const p of parts) {
    p.x.mu += ((p.x.v * p.J) / den) * g;
    p.x.v = Math.max(V_FLOOR, p.x.v - (p.x.v * p.x.v * p.J * p.J * h) / den);
  }
}

/** Update skill and item difficulty after one answer. Review answers (r, s) move δ only; "Non lo so" counts as
 *  "does not know" and never as a reading slip; a change from right to wrong counts double for reading.
 *  q: the learner's "Non lo so" rate in the check (guessing model; see dkRate). */
export function update(
  a0: Ability, item0: Gauss, eb: EngineBank, i: number, ev: Pick<Ev, 'ok' | 'mode' | 'changed' | 'dk'>, opts: EngineOpts = DEFAULT_OPTS, first = true,
  q = 0,
  inPlace = false,
): { a: Ability; item: Gauss } {
  // replay updates its own state in place (a copy of every subtopic per answer made 20,000 answers take seconds)
  const a = inPlace ? a0 : cloneAbility(a0),
    item = { ...item0 },
    k = eb.key[i]!,
    c = eb.ch[i]!,
    gm = guessOn(opts),
    guess = !gm && !!ev.dk && !!opts.dkAsGuess,
    y = guess ? 0.5 : ev.ok && !ev.dk ? 1 : 0,
    trap = opts.readSkill && !ev.dk ? eb.trap[i]! : 0;
  const sb = { ...subG(a, k) },
    ch = { ...a.ch[c]! };
  const imp = IMPORT_MODES.has(ev.mode as string),
    wImp = imp ? (opts.importWeight ?? 0) : 1;
  const learns = !REVIEW_MODES_V2.has(ev.mode as string) && ev.mode !== 'c' && !imp;
  if (learns) {
    sb.v = Math.min(PRIOR.sub, sb.v + LEARN_NOISE.sub);
    ch.v = Math.min(PRIOR.ch, ch.v + LEARN_NOISE.ch);
  }
  const m = itemLogit(a, eb, i, item, opts).m;
  const parts: { x: Gauss; J: number }[] = [],
    skill = !REVIEW_MODES_V2.has(ev.mode as string) && (first || opts.skillFromRepeats);
  if (skill) {
    // the overall level and the reading skill learn only from unbiased samples (LEVEL_MODES: check, mocks,
    // diagnostic); targeted practice changes the learner while it measures, so it moves the chapter and subtopic only
    const level = LEVEL_MODES.has(ev.mode as string) || imp || opts.skillFromRepeats;
    if (level) parts.push({ x: a.g, J: 1 });
    parts.push({ x: ch, J: 1 }, { x: sb, J: 1 });
    if (trap && level) parts.push({ x: a.read, J: 1 });
  }
  if (opts.itemDelta || !skill) parts.push({ x: item, J: -1 });
  if (parts.length && wImp > 0) {
    if (gm) ekfLik(parts, m, outcomeLik(ev.ok, ev.dk, ev.mode === 'c' ? q : 0), wImp);
    else ekf(parts, m, y, wImp, guess);
  }
  // feedback teaches: the expected learning step is added after the answer, and later answers correct it
  if (learns && opts.learnStep > 0) {
    const tr = opts.readSkill ? eb.trap[i]! : 0,
      m1 = a.g.mu + ch.mu + sb.mu - eb.b0[i]! - (opts.itemDelta ? item.mu : 0) + tr * a.read.mu,
      step = opts.learnStep * (1 - sigmoid(m1));
    sb.mu += step;
    // a share of it carries over to the rest of the chapter (the selection's TRANSFER makes the same bet)
    if (opts.learnCh) ch.mu += opts.learnCh * step;
  }
  a.ch[c] = ch;
  a.sub[k] = sb;
  if (skill && trap && !y && ev.changed === 1 && LEVEL_MODES.has(ev.mode as string) && !imp) {
    const m2 = itemLogit(a, eb, i, item, opts).m;
    if (gm) ekfLik([{ x: a.read, J: 1 }], m2, outcomeLik(0, 0, 0));
    else ekf([{ x: a.read, J: 1 }], m2, 0);
  }
  return { a, item };
}

/** Widen variances for idle days, capped at the prior. Means stay. */
export function decay(a0: Ability, days: number, inPlace = false, x = 1): Ability {
  if (days <= 0) return a0;
  days *= x;
  const a = inPlace ? a0 : cloneAbility(a0),
    w = (x: Gauss, q: number, cap: number): Gauss => ({ mu: x.mu, v: Math.min(cap, x.v + q * days) });
  a.g = w(a.g, DRIFT.g, PRIOR.g);
  a.ch = a.ch.map((x) => w(x, DRIFT.ch, PRIOR.ch));
  for (const k in a.sub) a.sub[k] = w(a.sub[k]!, DRIFT.sub, PRIOR.sub);
  a.read = w(a.read, DRIFT.read, PRIOR.read);
  return a;
}

/** One joint draw of every component (variances set to 0), for Thompson sampling and the E range. */
export function sampleTheta(a: Ability, eb: EngineBank, rng: Rng): Ability {
  const d = (x: Gauss): Gauss => ({ mu: x.mu + Math.sqrt(x.v) * normal(rng), v: 0 });
  const sub: Record<string, Gauss> = {};
  for (const k of eb.bySub.keys()) sub[k] = d(subG(a, k));
  return { g: d(a.g), ch: a.ch.map(d), sub, read: d(a.read), day: a.day, ...(a.rs ? { rs: a.rs } : {}) };
}

// ---------- engine state and replay ----------
export interface DayStat {
  ms: number;
  n: number;
}
export interface MockStat {
  day: string;
  n: number;
  errors: number;
}
export interface EngineState {
  a: Ability;
  items: Map<Qid, ItemState>;
  opts: EngineOpts;
  w: FsrsParams;
  /** answers applied (known qid and mode) */
  n: number;
  checkN: number;
  /** "Non lo so" and wrong answers in the check, for the learner's "Non lo so" rate (dkRate) */
  checkDk: number;
  checkWrong: number;
  days: Record<string, DayStat>;
  mocks: Record<string, MockStat>;
  pace: number[];
  reviews: ReviewLog[];
  /** [answers so far, E at the end of the previous study day] for the learning curve */
  series: [number, number][];
  lastTs: number;
  /** The last day with an answer given in the app (not imported); '' before the first. Study-day boundaries (series,
   *  study days) follow it; the skill's idle-day drift follows a.day, the last day of any answer. */
  studyDay: string;
  /** a.day was reached by imported answers only (V1): the idle days after it drift by opts.importDrift */
  impTail: boolean;
  /** imported answers applied (they are not counted in n) */
  nImport: number;
  /** V2: log-loss of the repeat answers at each RS_GRID weight, per group (missed before / only right before), and counts */
  rsLoss: [number[], number[]];
  rsN: [number, number];
}
export function initState(eb: EngineBank, opts: EngineOpts = DEFAULT_OPTS): EngineState {
  return {
    a: initAbility(eb, opts, opts.baseline ?? NEW_LEARNER_PWRONG), items: new Map(), opts, w: FSRS5_DEFAULT.slice(), n: 0, checkN: 0, checkDk: 0, checkWrong: 0, days: {}, mocks: {}, pace: [], reviews: [],
    series: [], lastTs: 0, studyDay: '', impTail: false, nImport: 0, rsLoss: [RS_GRID.map(() => 0), RS_GRID.map(() => 0)], rsN: [0, 0],
  };
}
export const evOrder = (x: Ev, y: Ev): number => x.ts - y.ts || (x.sid < y.sid ? -1 : x.sid > y.sid ? 1 : 0) || x.seq - y.seq;

/** Median ms per character over the last 200 timed answers (ms > 0, D-55); null before 100 answers (D-06). */
const paceMemo = new WeakMap<EngineState, { n: number; v: number | null }>();
/** st.pace kept sorted alongside, by applyEvent (sorting 200 numbers on every answer was most of replay's time) */
const paceSorted = new WeakMap<EngineState, number[]>();
function lowerBound(xs: number[], x: number): number {
  let lo = 0,
    hi = xs.length;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (xs[mid]! < x) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}
export function paceOf(st: EngineState): number | null {
  const m = paceMemo.get(st);
  if (m && m.n === st.n) return m.v;
  let v: number | null = null;
  if (st.n >= 100 && st.pace.length >= 20) {
    const kept = paceSorted.get(st),
      s = kept && kept.length === st.pace.length ? kept : st.pace.slice().sort((a, b) => a - b);
    v = s[Math.floor(s.length / 2)]!;
  }
  paceMemo.set(st, { n: st.n, v });
  return v;
}

/** st.items by item index, kept by applyEvent: E at a day boundary reads every item, and 7,000 lookups by string id
 *  were most of its time. Built from the map on first use; rebuilt when the sizes differ. */
const indexed = new WeakMap<Map<Qid, ItemState>, { n: number; at: (ItemState | undefined)[] }>();
export function itemsByIndex(eb: EngineBank, items: Map<Qid, ItemState>): (ItemState | undefined)[] {
  let x = indexed.get(items);
  if (!x || x.n !== items.size) {
    x = { n: items.size, at: eb.qid.map((q) => items.get(q)) };
    indexed.set(items, x);
  }
  return x.at;
}
function setItem(st: EngineState, eb: EngineBank, i: number, it: ItemState): void {
  st.items.set(eb.qid[i]!, it);
  const x = indexed.get(st.items);
  if (x) {
    x.at[i] = it;
    x.n = st.items.size;
  }
}

/** Stats (D-72): called by replay before an answer is applied, with the P(correct) the engine gave it from the answers
 *  before it only. Only for answers outside the check that are not "Non lo so". */
export type PredictHook = (ev: Ev, p: number) => void;

/** Hook used by replay to record E at day boundaries (expected.ts provides it; kept injectable to avoid a cycle). */
export type EHook = (st: EngineState, now: number) => number;
/** Study-day points kept for the learning curve: the most recent ones. E at a day boundary costs a pass over the
 *  bank, so replay computes it only for the boundaries it keeps (a year of study took most of replay's time). */
export const SERIES_MAX = 60;

/** V2: score the repeat answer at every recall weight, then refit the learner's weight of that group. */
function fitRecall(st: EngineState, eb: EngineBank, i: number, it: ItemState, ts: number, y: number): void {
  const grp = recallGroup(it, st.opts),
    R = retrievability(it.mem!, { now: ts }),
    ps = pSkill(st.a, eb, i, it.delta, st.opts),
    mix = st.opts.recall === 'mix',
    L = st.rsLoss[grp];
  for (let k = 0; k < RS_GRID.length; k++) {
    const r = R * RS_GRID[k]!,
      p = clampP(mix ? r + (1 - r) * ps : Math.max(ps, 0.5 + 0.5 * r));
    L[k]! -= Math.log(y ? p : 1 - p);
  }
  st.rsN[grp]++;
  const rs: [number, number] = st.a.rs ? [st.a.rs[0], st.a.rs[1]] : [1, 1];
  if (st.rsN[grp] >= RECALL_FIT.min) {
    let best = RS_GRID.length - 1;
    for (let k = 0; k < RS_GRID.length; k++) if (L[k]! < L[best]!) best = k;
    rs[grp] = L[RS_GRID.length - 1]! - L[best]! >= RECALL_FIT.margin ? RS_GRID[best]! : 1;
  }
  st.a.rs = rs[0] === 1 && rs[1] === 1 ? undefined : rs;
}

/** Apply one answer. Mutates and returns st. Unknown qid or mode, or a timestamp that is not a finite number
 *  (a damaged backup or import): ignored, so one bad row cannot stop replay. */
export function applyEvent(st: EngineState, eb: EngineBank, ev: Ev, clock: Pick<Clock, 'tzOffsetMin'>, eHook?: EHook, onPredict?: PredictHook): EngineState {
  const i = eb.idx.get(ev.qid);
  if (i === undefined || !KNOWN_MODES.has(ev.mode as string)) return st;
  if (typeof ev.ts !== 'number' || !Number.isFinite(ev.ts)) return st;
  // a missing or broken answer time counts as 0 ms: it must not turn the day total or the pace into NaN
  const ms = typeof ev.ms === 'number' && Number.isFinite(ev.ms) ? Math.max(0, ev.ms) : ev.ms === Infinity ? 120000 : 0;
  const ts = Math.max(ev.ts, st.lastTs),
    day = dayOf(ts, clock),
    imp = IMPORT_MODES.has(ev.mode as string);
  if (!imp && st.studyDay && day !== st.studyDay && eHook) {
    st.series.push([st.n, eHook(st, ts)]);
    if (st.series.length > SERIES_MAX) st.series.shift();
  }
  if (st.a.day && day !== st.a.day && st.opts.decay) st.a = decay(st.a, daysFrom(st.a.day, day), true, st.impTail ? 1 + (st.opts.importDrift ?? 0) : 1);
  if (imp) {
    // V1: a paper answer moves skill and the item's difficulty at a reduced weight; no learning step, no memory card,
    // no study day, no pace, no mock. The item stays unseen for the planner and for freshness.
    const it0 = st.items.get(ev.qid);
    if ((st.opts.importWeight ?? 0) > 0) {
      const up = update(st.a, (it0 || newItem()).delta, eb, i, ev, st.opts, !it0 || it0.n === 0, 0, true);
      st.a = up.a;
      setItem(st, eb, i, { ...(it0 || newItem()), delta: up.item });
    }
    st.a.day = day;
    st.impTail = true;
    st.nImport++;
    st.lastTs = ts;
    return st;
  }
  st.impTail = false;
  st.studyDay = day;
  const it = st.items.get(ev.qid) || newItem();
  if (onPredict && ev.mode !== 'c' && !ev.dk) onPredict(ev, pCorrect(st.a, eb, i, st.items.get(ev.qid), { now: ts }, st.opts));
  if (st.opts.recallFit && it.mem && st.opts.recall !== 'none') fitRecall(st, eb, i, it, ts, ev.ok && !ev.dk ? 1 : 0);
  const up = update(st.a, it.delta, eb, i, ev, st.opts, it.n === 0, dkRate(st.checkDk, st.checkWrong), true);
  st.a = up.a;
  st.a.day = day;
  const ok = ev.ok && !ev.dk ? 1 : 0;
  // memory: tracked items are every item answered wrong at least once, plus "new to you" (check "Non lo so")
  const was = it.tracked;
  const nx: ItemState = { ...it, delta: up.item, last: ts, n: it.n + 1, rightDays: it.rightDays };
  const pace = paceOf(st);
  if (!ok) {
    if (!was) {
      nx.tracked = true;
      nx.newToYou = ev.mode === 'c' && !!ev.dk;
    }
    nx.closed = false;
    nx.rightDays = [];
    nx.sibOk = false;
    nx.lastWrongDay = day;
  }
  // every answered item has a memory (it predicts repeats); only tracked items are scheduled for review
  {
    const g = grade({ ok: ev.ok, changed: ev.changed, dk: ev.dk, ms }, { msPerChar: pace }, eb.len[i]!);
    nx.mem = review(it.mem, g, { now: ts }, st.w);
    st.reviews.push({ qid: ev.qid, ts, g });
    // a right answer on the day of a miss is short-term recall, not a closing step (D-56 backstop)
    if (nx.tracked && ok && was && nx.lastWrongDay !== day) {
      if (!nx.rightDays.includes(day)) nx.rightDays = nx.rightDays.concat([day]);
      const n = nx.rightDays.length;
      if (nx.mem.s >= 21 && (n >= 3 || (n >= 2 && nx.sibOk))) nx.closed = true;
    }
    if (st.opts.refit && st.reviews.length >= 300 && st.reviews.length % 100 === 0) st.w = refit(st.reviews);
  }
  setItem(st, eb, i, nx);
  // a right answer on a sibling with the opposite answer helps close open mistakes of the same subtopic
  if (ok) {
    for (const j of eb.bySub.get(eb.key[i]!) || []) {
      if (eb.ans[j] === eb.ans[i]) continue;
      const o = st.items.get(eb.qid[j]!);
      if (o && o.tracked && !o.closed && !o.sibOk) setItem(st, eb, j, { ...o, sibOk: true });
    }
  }
  st.n++;
  if (ev.mode === 'c') {
    st.checkN++;
    if (ev.dk) st.checkDk++;
    else if (!ev.ok) st.checkWrong++;
  }
  const ds = st.days[day] || (st.days[day] = { ms: 0, n: 0 });
  ds.ms += clamp(ms, 0, 120000);
  ds.n++;
  if (ev.mode === 'x') {
    const m = st.mocks[ev.sid] || (st.mocks[ev.sid] = { day, n: 0, errors: 0 });
    m.n++;
    if (!ok) m.errors++;
  }
  // an answer with no time (mock rows before v0.6.0 were stored with ms 0, D-55) says nothing about the pace: left out
  if (ms > 0) {
    const pv = ms / Math.max(20, eb.len[i]!);
    let sorted = paceSorted.get(st);
    if (!sorted || sorted.length !== st.pace.length) paceSorted.set(st, (sorted = st.pace.slice().sort((a, b) => a - b)));
    st.pace.push(pv);
    sorted.splice(lowerBound(sorted, pv), 0, pv);
    if (st.pace.length > 200) sorted.splice(lowerBound(sorted, st.pace.shift()!), 1);
  }
  st.lastTs = ts;
  return st;
}

/** The engine state from the log alone. Events are sorted by (ts, sid, seq). */
export function replay(eb: EngineBank, evs: Ev[], clock: Pick<Clock, 'tzOffsetMin'>, opts: EngineOpts = DEFAULT_OPTS, eHook?: EHook, onPredict?: PredictHook): EngineState {
  const st = initState(eb, opts),
    sorted = evs.slice().sort(evOrder);
  if (!eHook) {
    for (const ev of sorted) applyEvent(st, eb, ev, clock, undefined, onPredict);
    return st;
  }
  // count the day boundaries applyEvent will see, and record E only at the last SERIES_MAX of them
  let n = 0,
    last = 0,
    day = '';
  for (const ev of sorted) {
    if (eb.idx.get(ev.qid) === undefined || !KNOWN_MODES.has(ev.mode as string) || typeof ev.ts !== 'number' || !Number.isFinite(ev.ts)) continue;
    last = Math.max(ev.ts, last);
    if (IMPORT_MODES.has(ev.mode as string)) continue;
    const d = dayOf(last, clock);
    if (day && d !== day) n++;
    day = d;
  }
  let k = 0;
  const skip = n - SERIES_MAX;
  for (const ev of sorted) {
    const before = st.studyDay;
    applyEvent(st, eb, ev, clock, k >= skip ? eHook : undefined, onPredict);
    if (before && st.studyDay !== before) k++;
  }
  return st;
}
