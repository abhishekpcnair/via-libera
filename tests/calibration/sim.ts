/* eslint-disable @typescript-eslint/no-explicit-any */
// Simulated learners (TECH-DESIGN-BE section 8) for the v0.2 engine gates. The truth is hidden from the engine and
// is deliberately not the engine's own model: a 0.5 guessing floor on true/false, item b* = b0 + N(0, 0.5),
// power-law forgetting of item knowledge (not the FSRS curve), slow decay of subtopic skill, reading slips on trap
// words, lognormal answer times, skipped days. The check counts toward day one.
//
// Sets (TEST-PLAN section 5, D-07):
//   gate: novice, returning, weak reader, weak on signs, fast forgetter, irregular (all gates)
//   guessing: heavy "Non lo so" user, guesser who never uses it (ECE ≤ 0.08 and the E gates, incl. the Result's E)
//   stress: priors wrong for trap words, other forgetting with shifted priors, no hierarchy (reported, ECE ≤ 0.10)
//   near the bar: strong learner, 45 minutes (engine ≥ port, DEF-14; "Book the exam")
//   goal set: learners run to day GOAL_DAYS with exam dates around their true ready day (DEF-07)
import {
  applyEvent, errorDist, repeatedRules, BOOK_RULE, BOOK_RULE_D05, bookTheExam, bookingMocks, FRESH_SHARE, type BookRule, createEngine, dailyTarget, drawExam, errorReview, expected, TUNE, expectedMid, meanSeconds, nextCheckItem, normal, pCorrect,
  planGoal, retentionGap, seededRng, dayOf, DAY_MS, FRESH_DAYS, TARGET_E, type Engine, type EngineOpts, type EngineState, type Ev, type GoalStatus, type HoursRange,
  type Priors, type Rng, DEFAULT_OPTS,
} from '../../src/model/engine';
import { buildModel } from '../../src/model/model';
import { examDraw } from '../../src/model/draw';
import { todayPlan } from '../../src/model/plan';
import { BASE_RATE, HALF_DAYS, K_CH, K_SUB } from '../../src/model/bank';

export type PersonaId =
  | 'novice' | 'weakReader' | 'weakSigns' | 'fastForgetter' | 'returning' | 'irregular' | 'strong' | 'heavyDk' | 'guesser'
  | 'stressTrap' | 'stressForget' | 'stressFlat' | 'confuser';
export interface Persona {
  id: PersonaId;
  g: number;
  slip: number;
  dk: number;
  learn: number;
  /** power-law forgetting of item knowledge: boost · (1 + days/tau)^(−d) */
  tau: number;
  d: number;
  /** daily decay of subtopic learning */
  subDecay: number;
  signs: number;
  minutes: number;
  skip: number;
  secs: number;
  /** returning learner: share of subtopics studied before, and how much of it is left */
  prior?: number;
  priorL?: number;
  /** stress: true difficulty of trap-word items shifted by this (priors wrong for one feature) */
  trapShift?: number;
  /** stress: whole bank shifted by this */
  bShift?: number;
  /** stress: no chapter or subtopic structure in the truth */
  flat?: boolean;
  /** item boost from the feedback after a wrong answer (default 1.4): low = recall after a lapse well below what
   *  FSRS assumes (a learner who confuses siblings, V2) */
  lapseBoost?: number;
}
const base = { slip: 0.06, learn: 1, tau: 3, d: 0.5, subDecay: 0.004, signs: 0, minutes: 30, skip: 0.15, secs: 22 };
export const PERSONAS: Record<PersonaId, Persona> = {
  novice: { ...base, id: 'novice', g: -0.5, dk: 0.4 },
  weakReader: { ...base, id: 'weakReader', g: -0.3, slip: 0.25, dk: 0.3, learn: 0.9, secs: 30 },
  weakSigns: { ...base, id: 'weakSigns', g: 0.0, dk: 0.3, signs: -1.2 },
  fastForgetter: { ...base, id: 'fastForgetter', g: -0.4, slip: 0.08, dk: 0.4, tau: 1, d: 0.9, subDecay: 0.015, skip: 0.2 },
  // studied before, came back: 60% of the subtopics still partly known
  returning: { ...base, id: 'returning', g: -0.2, dk: 0.3, prior: 0.6, priorL: 1.2, secs: 20 },
  // skips more than half the days
  irregular: { ...base, id: 'irregular', g: -0.5, dk: 0.4, skip: 0.55 },
  strong: { ...base, id: 'strong', g: 0.9, slip: 0.04, dk: 0.2, minutes: 45, skip: 0.1, secs: 18 },
  heavyDk: { ...base, id: 'heavyDk', g: -0.5, dk: 0.9 },
  guesser: { ...base, id: 'guesser', g: -0.8, dk: 0 },
  stressTrap: { ...base, id: 'stressTrap', g: -0.4, dk: 0.3, trapShift: 0.8 },
  stressForget: { ...base, id: 'stressForget', g: -0.4, dk: 0.3, tau: 10, d: 0.3, subDecay: 0.001, bShift: 0.5 },
  stressFlat: { ...base, id: 'stressFlat', g: -0.4, dk: 0.3, flat: true },
  // V2: feedback after a miss barely sticks (recall after a lapse far below the FSRS default)
  confuser: { ...base, id: 'confuser', g: -0.3, dk: 0.3, lapseBoost: 0 },
};
/** Seed order: the index of a persona in this list is part of its learners' seeds, so the list only grows at the end. */
export const ALL_PERSONAS: PersonaId[] = [
  'novice', 'weakReader', 'weakSigns', 'fastForgetter', 'returning', 'irregular', 'strong', 'heavyDk', 'guesser', 'stressTrap', 'stressForget', 'stressFlat',
  'confuser',
];
/** V2 report set: post-lapse recall below the FSRS default. */
export const LAPSE_PERSONAS: PersonaId[] = ['confuser'];
/** V1 report set: learners who bring months of paper-sheet answers into the app (imported history). */
export const IMPORT_PERSONAS: PersonaId[] = ['novice', 'returning', 'weakSigns', 'strong'];
export const GATE_PERSONAS: PersonaId[] = ['novice', 'returning', 'weakReader', 'weakSigns', 'fastForgetter', 'irregular'];
export const GUESS_PERSONAS: PersonaId[] = ['heavyDk', 'guesser'];
export const STRESS_PERSONAS: PersonaId[] = ['stressTrap', 'stressForget', 'stressFlat'];
export const BAR_PERSONAS: PersonaId[] = ['strong'];
/** The gate personas (kept as PERSONA_IDS for older callers). */
export const PERSONA_IDS = GATE_PERSONAS;
const SIGN = new Set([1, 2, 3, 4, 7, 8, 9]);

export interface World {
  bank: any;
  priors: Priors;
  engine: Engine;
  legacyB: any;
}

/** The hidden learner. Knowledge of item i: k = σ(θ*_sub + L_sub + boost_i − b*_i). P(correct) = k(1 − slip·trap) + (1 − k)/2. */
export class Truth {
  th: Float64Array;
  bStar: Float64Array;
  L: Map<string, number> = new Map();
  boost = new Map<number, { a: number; t: number }>();
  constructor(
    public w: World,
    public p: Persona,
    rng: Rng,
  ) {
    const eb = w.engine.eb,
      g = p.g + 0.5 * normal(rng),
      ch = Array.from({ length: eb.chapters }, () => 0.5 * normal(rng)),
      sub = new Map<string, number>();
    ch.forEach((x, c) => (ch[c] = (p.flat ? 0 : x) + (SIGN.has(c) ? p.signs : 0)));
    for (const k of eb.bySub.keys()) {
      const x = 0.4 * normal(rng);
      sub.set(k, p.flat ? 0 : x);
    }
    this.th = new Float64Array(eb.n);
    this.bStar = new Float64Array(eb.n);
    for (let i = 0; i < eb.n; i++) {
      this.th[i] = g + ch[eb.ch[i]!]! + sub.get(eb.key[i]!)!;
      this.bStar[i] = eb.b0[i]! + 0.5 * normal(rng) + (p.bShift ?? 0) + (p.trapShift && eb.trap[i] ? p.trapShift : 0);
    }
    // the draws below come after the shared ones, so the older personas keep their learners
    if (p.prior) for (const k of eb.bySub.keys()) if (rng() < p.prior) this.L.set(k, (p.priorL ?? 1) * (0.5 + rng()));
  }
  boostAt(i: number, t: number): number {
    const b = this.boost.get(i);
    return b ? b.a * Math.pow(1 + Math.max(0, t - b.t) / DAY_MS / this.p.tau, -this.p.d) : 0;
  }
  know(i: number, t: number): number {
    const x = this.th[i]! + (this.L.get(this.w.engine.eb.key[i]!) || 0) + this.boostAt(i, t) - this.bStar[i]!;
    return 1 / (1 + Math.exp(-x));
  }
  pCorrect(i: number, t: number): number {
    const k = this.know(i, t);
    return k * (1 - this.p.slip * this.w.engine.eb.trap[i]!) + (1 - k) * 0.5;
  }
  /** Answer item i at time t; learns from the feedback unless mode is the check. */
  answer(i: number, t: number, mode: string, rng: Rng): { ok: 0 | 1; dk: 0 | 1; changed: 0 | 1 | 2; ms: number } {
    const eb = this.w.engine.eb,
      k = this.know(i, t),
      knows = rng() < k;
    let ok: 0 | 1 = 0,
      dk: 0 | 1 = 0,
      changed: 0 | 1 | 2 = 0;
    if (knows) {
      const slipped = eb.trap[i] && rng() < this.p.slip;
      ok = slipped ? 0 : 1;
      if (slipped && rng() < 0.5) changed = 1;
    } else if (mode === 'c' && rng() < this.p.dk) dk = 1;
    else ok = rng() < 0.5 ? 1 : 0;
    if (!changed && rng() < 0.04) changed = 2;
    const ms = Math.round(1000 * this.p.secs * (0.6 + (0.4 * eb.len[i]!) / eb.lenMedian) * Math.exp(0.35 * normal(rng)) + (eb.fig[i] ? 3000 : 0));
    if (mode !== 'c') this.learn(i, t, ok, mode === 'x' ? 0.5 : 1);
    return { ok, dk, changed, ms };
  }
  learn(i: number, t: number, ok: number, f: number): void {
    const eb = this.w.engine.eb,
      k = eb.key[i]!,
      gap = 1 - this.know(i, t),
      l = this.p.learn * f;
    this.boost.set(i, { a: this.boostAt(i, t) + l * (ok ? 0.5 : (this.p.lapseBoost ?? 1.4)), t });
    this.L.set(k, (this.L.get(k) || 0) + l * 0.25 * (0.5 + gap));
    // a little transfer to the rest of the chapter
    for (const k2 of eb.subsOf[eb.ch[i]!]!) if (k2 !== k) this.L.set(k2, (this.L.get(k2) || 0) + l * 0.01);
  }
  endDay(): void {
    for (const [k, v] of this.L) this.L.set(k, v * (1 - this.p.subDecay));
  }
  /** P(wrong) per chapter at time t (the exam's quota draws are chapter means). */
  chapterPWrong(t: number): number[] {
    const eb = this.w.engine.eb,
      s = new Array(eb.chapters).fill(0);
    for (let i = 0; i < eb.n; i++) s[eb.ch[i]!] += 1 - this.pCorrect(i, t);
    return s.map((x, c) => x / eb.byCh[c]!.length);
  }
  trueE(t: number): number {
    const eb = this.w.engine.eb;
    return this.chapterPWrong(t).reduce((a, x, c) => a + eb.quota[c]! * x, 0);
  }
  /** Mean errors over n simulated mocks at time t (no learning). */
  mockErrors(t: number, rng: Rng, n = 20): number {
    return this.mocks(t, rng, n).reduce((a, b) => a + b, 0) / n;
  }
  /** Errors of n simulated mocks at time t (no learning). */
  mocks(t: number, rng: Rng, n: number): number[] {
    const eb = this.w.engine.eb,
      out: number[] = [];
    for (let k = 0; k < n; k++) {
      let e = 0;
      for (const q of drawExam(eb, rng)) e += rng() < this.pCorrect(eb.idx.get(q)!, t) ? 0 : 1;
      out.push(e);
    }
    return out;
  }
}

/** The legacy estimate (src/model/rates.ts chapterRates), kept incrementally: decayed error rates per chapter and
 *  subtopic with the same constants, so its log-loss can be compared at every answer (TEST-PLAN section 5). */
export class LegacyRates {
  private N = 0;
  private W = 0;
  private Nc: number[];
  private Wc: number[];
  private sN = new Map<string, number>();
  private sW = new Map<string, number>();
  constructor(
    chapters: number,
    private t0: number,
  ) {
    this.Nc = new Array(chapters).fill(0);
    this.Wc = new Array(chapters).fill(0);
  }
  /** weights are stored scaled by 2^((t − t0) / half-life), so a sum read at `now` is multiplied by 2^(−(now − t0) / half-life) */
  private f = (t: number) => Math.pow(2, (t - this.t0) / DAY_MS / HALF_DAYS);
  add(c: number, k: string, ok: number, t: number): void {
    const w = this.f(t),
      bad = ok ? 0 : 1;
    this.N += w;
    this.W += w * bad;
    this.Nc[c]! += w;
    this.Wc[c]! += w * bad;
    this.sN.set(k, (this.sN.get(k) || 0) + w);
    this.sW.set(k, (this.sW.get(k) || 0) + w * bad);
  }
  /** P(correct) of an item of chapter c, subtopic k, at time now. */
  p(c: number, k: string, now: number): number {
    const s = 1 / this.f(now),
      pg = (this.W * s + BASE_RATE * 30) / (this.N * s + 30),
      pc = (this.Wc[c]! * s + K_CH * pg) / (this.Nc[c]! * s + K_CH),
      n = this.sN.get(k);
    const pw = n === undefined ? pc : ((this.sW.get(k) || 0) * s + K_SUB * pc) / (n * s + K_SUB);
    return Math.min(0.98, Math.max(0.02, 1 - pw));
  }
}

export interface Pred {
  p: number;
  y: number;
  tracked: boolean;
  /** the learner's running accuracy before this answer (baseline) */
  base?: number;
  /** the legacy chapterRates prediction before this answer */
  leg?: number;
  first?: boolean;
  mode?: string;
}
export interface Checkpoint {
  day: number;
  E: number;
  lo: number;
  hi: number;
  mock: number;
  trueE: number;
  /** V3/V4 (report only): pass chance (averaged, and at the mean), the predictive range of one exam, one simulated
   *  mock and the learner's true pass chance */
  pass?: number;
  passMid?: number;
  plo?: number;
  phi?: number;
  mock1?: number;
  truePass?: number;
  /** the range shown before V4: 10–90% of one exam at the posterior mean only */
  ulo?: number;
  uhi?: number;
}
export interface RunResult {
  seed: number;
  persona: PersonaId;
  policy: 'engine' | 'legacy';
  minutes: number;
  answers: number;
  trueE: number;
  preds: Pred[];
  checkpoints: Checkpoint[];
  /** the Result right after the 60-statement check (DEF-08) */
  result?: { E: number; lo: number; hi: number; trueE: number; dk: number };
  goal?: { status: GoalStatus; examDay: number; trueEAtExam: number; hoursHi: number; availH: number };
  /** goal probes for the balanced goal set: hours and effective minutes at each probe day, and the daily trace */
  probes?: { day: number; today: string; hours: HoursRange; effective: number; paceLow: number; minutes: number; E: { mid: number; lo: number; hi: number }; series: [number, number][]; secs: number; answers: number; retention: { gap: number; n: number } }[];
  /** true E at the end of each day (index = day, 1-based; [0] is NaN) and cumulative study minutes */
  trace?: { trueE: number[]; cumMin: number[] };
  /** daily targets: study days, and days on which the offered target was met */
  targets?: { days: number; met: number };
  /** first day "Book the exam" was shown, with the learner's true pass chance then and one simulated mock */
  book?: BookShown;
  /** the same under the booking rule before ruling #9 (D-05) and with its condition (c) (no rule missed in 2 of the
   *  last 5 mocks), for the false-ready comparison (report only) */
  bookBy?: Partial<Record<BookVariant, BookShown>>;
  modes?: Record<string, number>;
  chapters?: number[];
  /** per mock taken: the share of its statements not answered in the FRESH_DAYS before it (D-56, report only) */
  fresh?: number[];
  /** error review (D-57): sessions run and statements asked in them */
  errReview?: { sessions: number; items: number };
  debug?: { st: EngineState; truth: Truth };
  /** imported-history set (V1): the estimate when the app opens, before any answer given in it */
  pre?: Checkpoint;
}

export interface BookShown {
  day: number;
  E: number;
  hi: number;
  truePass: number;
  mockErrors: number;
}
/** The booking rules the simulator reads side by side (ruling #9): the shipped one, D-05 before it, and the shipped
 *  one with condition (c). */
export type BookVariant = 'now' | 'd05' | 'repeat';
export const BOOK_VARIANTS: Record<BookVariant, BookRule> = { now: BOOK_RULE, d05: BOOK_RULE_D05, repeat: { ...BOOK_RULE, repeat: true } };

const T0 = Date.UTC(2027, 0, 4, 17, 0, 0);
const CLOCK_TZ = { tzOffsetMin: 0 };

/** Day plan shared by both policies of one learner: which days are skipped and how many minutes each day has. */
function schedule(seed: number, p: Persona, days: number): number[] {
  const r = seededRng(seed ^ 0x5bd1e995);
  return Array.from({ length: days }, (_, d) => (d > 0 && r() < p.skip ? 0 : Math.round(p.minutes * (0.75 + 0.5 * r()))));
}

export interface RunOpts {
  days?: number;
  opts?: EngineOpts;
  /** set an exam date this many days after day `goalDay` and keep studying until it */
  goal?: { goalDay: number; examIn: number };
  /** record hours and effective minutes at the end of these days (balanced goal set) */
  probeDays?: number[];
  /** record true E and minutes every day */
  trace?: boolean;
  checkpoints?: number[];
  noChecks?: boolean;
  /** skip the per-answer legacy prediction (it costs little, but the ablation does not need it) */
  noLegacy?: boolean;
  /** look for "Book the exam" at the end of each day */
  book?: boolean;
  /** control (D-57): a random planner, statements drawn at random from the bank instead of the engine's plan */
  randomPlan?: boolean;
  /** V1: months of paper sheets before day 0, given to the engine as mode 'i' (imported), as 'x' (the naive mapping),
   *  or not at all ('none', what the shipped engine does with them); no check on day 0 */
  history?: 'i' | 'x' | 'none';
  debug?: boolean;
}
/** Checkpoints for the E gates: days 1, 2 and 5 (early, DEF-08) and 10, 20, 30 (the v0.2 gate). */
export const CHECKPOINTS = [1, 2, 5, 10, 20, 30];
export const EARLY_DAYS = new Set([1, 2, 5]);

/** P(3 errors or fewer) over the 30 quota draws at true chapter P(wrong). */
function truePass(pw: number[], quota: number[]): number {
  let d = [1];
  pw.forEach((p, c) => {
    for (let k = 0; k < (quota[c] || 0); k++) {
      const nx = new Array(d.length + 1).fill(0);
      for (let j = 0; j < d.length; j++) {
        nx[j] += d[j]! * (1 - p);
        nx[j + 1] += d[j]! * p;
      }
      d = nx;
    }
  });
  return d.slice(0, 4).reduce((a, b) => a + b, 0);
}

/** A checkpoint at time `end` (E with its ranges, the truth, one simulated mock). */
function checkpointAt(eb: Engine['eb'], st: EngineState, truth: Truth, end: number, day: number, seed: number, rngSeed: number): Checkpoint {
  const E = expected(eb, st, { now: end }, seededRng(rngSeed));
  return {
    day, E: E.mid, lo: E.lo, hi: E.hi, mock: truth.mockErrors(end, seededRng(seed * 13 + day - 1)), trueE: truth.trueE(end),
    pass: E.pass, passMid: E.passMid, plo: E.plo, phi: E.phi, mock1: truth.mocks(end, seededRng(seed * 19 + day), 1)[0]!, truePass: truePass(truth.chapterPWrong(end), eb.quota),
    ulo: Math.min(Math.round(E.mid), distQ(errorDist(E.pw, eb.quota), 0.1)), uhi: Math.max(Math.round(E.mid), distQ(errorDist(E.pw, eb.quota), 0.9)),
  };
}
function distQ(d: number[], q: number): number {
  let c = 0;
  for (let k = 0; k < d.length; k++) {
    c += d[k]!;
    if (c >= q - 1e-12) return k;
  }
  return d.length - 1;
}
/** Paper sheets before the app (V1): mocks and topic sheets on random days over HISTORY_DAYS, with feedback. */
export const HISTORY = { days: 120, mocks: 30, topics: 60, gap: 7 } as const;
function paperHistory(eb: Engine['eb'], truth: Truth, seed: number, mode: string): Ev[] {
  const r = seededRng(seed * 23 + 5),
    sheets: { day: number; topic: number }[] = [];
  for (let k = 0; k < HISTORY.mocks; k++) sheets.push({ day: -HISTORY.days + Math.floor(r() * (HISTORY.days - HISTORY.gap)), topic: -1 });
  for (let k = 0; k < HISTORY.topics; k++) sheets.push({ day: -HISTORY.days + Math.floor(r() * (HISTORY.days - HISTORY.gap)), topic: Math.floor(r() * eb.chapters) });
  sheets.sort((a, b) => a.day - b.day || a.topic - b.topic);
  const evs: Ev[] = [];
  let day = -HISTORY.days,
    t = 0;
  sheets.forEach((sh, k) => {
    while (day < sh.day) {
      truth.endDay();
      day++;
    }
    t = Math.max(t, T0 + sh.day * DAY_MS + 3600000 * (2 + (k % 8)));
    const items = sh.topic < 0 ? drawExam(eb, r) : Array.from({ length: 30 }, () => eb.byCh[sh.topic]![Math.floor(r() * eb.byCh[sh.topic]!.length)]!).map((i) => eb.qid[i]!);
    items.forEach((q, seq) => {
      const a = truth.answer(eb.idx.get(q)!, t, sh.topic < 0 ? 'x' : 'p', r);
      evs.push({ sid: 'paper' + k, seq, qid: q, ok: a.ok, ms: 0, changed: 0, mode, ts: t, ...(a.dk ? { dk: 1 as const } : {}) });
      t += 20000;
    });
  });
  while (day < 0) {
    truth.endDay();
    day++;
  }
  return evs;
}

export function runEngine(w: World, seed: number, persona: PersonaId, ro: RunOpts = {}): RunResult {
  const p = PERSONAS[persona],
    eng = ro.opts ? createEngine(w.bank, w.priors, ro.opts) : w.engine,
    eb = eng.eb,
    truth = new Truth(w, p, seededRng(seed)),
    rng = seededRng(seed * 7 + 1),
    examDay = ro.goal ? ro.goal.goalDay + ro.goal.examIn : -1,
    days = Math.max(ro.days ?? 30, examDay),
    sched = schedule(seed, p, days),
    cps = new Set(ro.checkpoints ?? CHECKPOINTS),
    horizon = ro.days ?? 30,
    leg = ro.noLegacy ? null : new LegacyRates(eb.chapters, T0);
  const st: EngineState = eng.replay([], CLOCK_TZ);
  const hook = (s: EngineState, now: number) => expectedMid(eb, s, now);
  const res: RunResult = { seed, persona, policy: 'engine', minutes: 0, answers: 0, trueE: 0, preds: [], checkpoints: [] };
  if (ro.history) {
    const evs = paperHistory(eb, truth, seed, ro.history === 'none' ? 'x' : ro.history);
    if (ro.history !== 'none') for (const ev of evs) applyEvent(st, eb, ev, CLOCK_TZ, hook);
    res.pre = checkpointAt(eb, st, truth, T0 - 60000, 0, seed, seed + 3);
  }
  if (ro.trace) res.trace = { trueE: [NaN], cumMin: [0] };
  let seq = 0,
    usedMs = 0,
    curDay = 0,
    nOk = 0,
    nAll = 0,
    cum = 0;
  const ask = (q: string, mode: string, t: number, sid: string): number => {
    const i = eb.idx.get(q)!;
    const it = st.items.get(q);
    const pr = pCorrect(st.a, eb, i, it, { now: t }, st.opts);
    const a = truth.answer(i, t, mode, rng);
    if (st.n >= 60)
      res.preds.push({ p: pr, y: a.ok, tracked: !!(it && it.tracked), base: (nOk + 1) / (nAll + 2), leg: leg ? leg.p(eb.ch[i]!, eb.key[i]!, t) : undefined, first: !it, mode });
    nOk += a.ok;
    nAll++;
    // the legacy estimate leaves review modes out (REVIEW_MODES in src/model/bank.ts)
    if (leg && mode !== 'r' && mode !== 's') leg.add(eb.ch[i]!, eb.key[i]!, a.ok, t);
    const ev: Ev = { sid, seq: seq++, qid: q, ok: a.ok, ms: a.ms, changed: a.changed, mode, ts: t, dk: a.dk };
    applyEvent(st, eb, ev, CLOCK_TZ, hook);
    res.modes = res.modes || {};
    res.modes[mode] = (res.modes[mode] || 0) + 1;
    (res.chapters = res.chapters || new Array(eb.chapters).fill(0))[eb.ch[i]!]++;
    if (curDay < horizon) res.answers++; // minutes and answers compare the policies over the same days
    usedMs += a.ms;
    lastOk = a.ok;
    return a.ms + 2000;
  };
  let lastOk: 0 | 1 = 0;
  /** subtopics missed in each mock so far (TestRow.missedSubs, D-56) */
  const mockMissed: string[][] = [];
  /** what the app stores on each mock's TestRow (D-56): fresh and missedSubs, by the mock's session id */
  const mockRow: Record<string, { fresh: boolean; missedSubs?: string[] }> = {};
  /** The error review after a mock or a practice block with errors (D-57). With TUNE.errSiblings off the app re-asks
   *  the missed statements of a mock (startMockReview) and nothing follows a practice block. */
  const review = (wrong: string[], afterMock: boolean, sid: string): void => {
    if (!TUNE.errStep || !wrong.length || usedMs >= budget) return;
    let items: string[] = [],
      mode = 'w';
    if (TUNE.errSiblings) {
      const b = errorReview(eb, st, { missed: wrong, pastMissedSubs: mockMissed.slice(0, afterMock ? -1 : undefined), sham: TUNE.errSham }, { now: t }, rng);
      if (b) items = b.items;
    } else if (afterMock) {
      items = wrong;
      mode = 'r';
    }
    if (!items.length) return;
    const er = res.errReview || (res.errReview = { sessions: 0, items: 0 });
    er.sessions++;
    for (const q of items) {
      if (usedMs >= budget) break;
      t += ask(q, mode, t, sid + 'e');
      er.items++;
    }
  };
  let budget = 0,
    t = T0;
  for (let d = 0; d < days; d++) {
    const dayStart = T0 + d * DAY_MS;
    const budgetMs = sched[d]! * 60000;
    budget = budgetMs;
    t = dayStart;
    const sid = 's' + d;
    usedMs = 0;
    curDay = d;
    // the daily target offered this morning (as the facade computes it, from the days before today)
    let target = 0;
    if (budgetMs > 0 && d > 0) {
      const today = dayOf(t, CLOCK_TZ),
        act = Object.keys(st.days)
          .filter((x) => x < today)
          .sort()
          .map((x) => st.days[x]!.ms / 60000);
      target = dailyTarget(act, p.minutes, meanSeconds(eb, st)).minutes;
    }
    if (d === 0 && !ro.history) {
      const asked: string[] = [];
      let dk = 0;
      for (let k = 0; k < 60; k++) {
        const q = nextCheckItem(eb, st.a, asked, rng);
        if (!q) break;
        asked.push(q);
        t += ask(q, 'c', t, 'check');
      }
      dk = st.checkDk;
      if (!ro.noChecks) {
        const E = expected(eb, st, { now: t }, seededRng(seed + 5));
        res.result = { E: E.mid, lo: E.lo, hi: E.hi, trueE: truth.trueE(t), dk };
      }
    }
    let guard = 0;
    while (usedMs < budgetMs && guard++ < 6) {
      const lastE = st.series.length ? st.series[st.series.length - 1]![1] : 6;
      // the plan comes from the facade (engine.plan), the same call the store makes, so the gates test the shipped path
      const plan = ro.randomPlan
        ? { blocks: [{ mode: 'w', items: Array.from({ length: 40 }, () => eb.qid[Math.floor(rng() * eb.n)]!), exam: undefined }] }
        : eng.plan(
            st,
            // ruling #7: the rules missed in 2 of the last 5 mocks, as the app passes them (the learner never revises a
            // chapter here, so their block is never held)
            { minutes: Math.max(10, (budgetMs - usedMs) / 60000), checkState: 'done', mockGap: lastE > 4 ? 7 : lastE > 2.5 ? 3 : 2, repeatSubs: repeatedRules(mockMissed) },
            { now: t, tzOffsetMin: 0 },
          );
      let any = false;
      for (const b of plan.blocks) {
        if (usedMs >= budgetMs) break;
        if (b.exam && budgetMs - usedMs < 20 * 60000) continue;
        if (b.exam) {
          const cut = t - FRESH_DAYS * DAY_MS,
            share = b.items.filter((q) => !((st.items.get(q)?.last ?? -Infinity) >= cut)).length / b.items.length;
          (res.fresh = res.fresh || []).push(share);
          mockRow['mock' + d] = { fresh: share >= FRESH_SHARE };
        }
        const wrong: string[] = [];
        for (const q of b.items) {
          if (!b.exam && usedMs >= budgetMs) break;
          t += ask(q, b.mode, t, b.exam ? 'mock' + d : sid);
          if (!lastOk) wrong.push(q);
          any = true;
        }
        if (ro.randomPlan) continue;
        if (b.exam) {
          mockMissed.push([...new Set(wrong.map((q) => eb.key[eb.idx.get(q)!]!))]);
          if (mockRow['mock' + d]) mockRow['mock' + d]!.missedSubs = mockMissed[mockMissed.length - 1];
          review(wrong, true, 'mock' + d);
        } else if ((b.mode === 'w' || b.mode === 'f') && TUNE.errPractice) review(wrong, false, sid);
      }
      if (!any) break;
    }
    if (d < horizon) res.minutes += usedMs / 60000;
    cum += usedMs / 60000;
    if (d > 0 && budgetMs > 0 && d < horizon) {
      const tg = res.targets || (res.targets = { days: 0, met: 0 });
      tg.days++;
      if (usedMs / 60000 >= target - 1e-9) tg.met++;
    }
    truth.endDay();
    const end = dayStart + DAY_MS - 3600000;
    if (cps.has(d + 1) && !ro.noChecks) res.checkpoints.push(checkpointAt(eb, st, truth, end, d + 1, seed, seed + d));
    if (res.trace) {
      res.trace.trueE.push(truth.trueE(end));
      res.trace.cumMin.push(cum);
    }
    if (ro.book && (!res.bookBy || Object.keys(res.bookBy).length < 3)) {
      // the app's M5 rule (D-55): the same booking list, abandoned mocks left out (the simulator never abandons one),
      // with the fresh and missedSubs the app stores on each TestRow (ruling #9)
      const mocks = bookingMocks(Object.entries(st.mocks).map(([sid, m]) => ({ ...m, ...mockRow[sid] })));
      const by = (res.bookBy = res.bookBy || {});
      let E: ReturnType<typeof expected> | null = null;
      for (const v of ['now', 'd05', 'repeat'] as BookVariant[]) {
        // cheap test first: the mock rule; then E and its range (one E per day, the same for every rule)
        if (by[v] || !bookTheExam({ mid: 0, hi: 0 }, mocks, undefined, BOOK_VARIANTS[v])) continue;
        E = E || expected(eb, st, { now: end }, seededRng(seed + 77 + d));
        if (bookTheExam(E, mocks, undefined, BOOK_VARIANTS[v]))
          by[v] = { day: d + 1, E: E.mid, hi: E.hi, truePass: truePass(truth.chapterPWrong(end), eb.quota), mockErrors: truth.mocks(end, seededRng(seed * 17 + d), 1)[0]! };
      }
      if (by.now) res.book = by.now;
    }
    if (ro.probeDays?.includes(d + 1)) {
      const clock = { now: end, tzOffsetMin: 0 },
        g = eng.goal(st, { minutes: p.minutes, examDate: null }, clock, seededRng(seed + 99));
      (res.probes = res.probes || []).push({
        day: d + 1, today: dayOf(end, clock), hours: g.hours, effective: g.effective, paceLow: g.paceLow, minutes: p.minutes, E: { mid: g.E.mid, lo: g.E.lo, hi: g.E.hi },
        series: st.series.slice(), secs: meanSeconds(eb, st), answers: st.n, retention: retentionGap(st.reviews),
      });
    }
    if (ro.goal && d + 1 === ro.goal.goalDay) {
      const clock = { now: end, tzOffsetMin: 0 },
        examIso = dayOf(T0 + (examDay - 1) * DAY_MS, clock);
      const g = eng.goal(st, { minutes: p.minutes, examDate: examIso }, clock, seededRng(seed + 99));
      // planGoal counts whole days from `clock` (the morning after day d + 1) to the exam day: examDay − d − 2
      res.goal = { status: g.status, examDay, trueEAtExam: NaN, hoursHi: g.hours.hi, availH: (Math.max(0, examDay - d - 2) * g.effective) / 60 };
    }
    if (res.goal && d + 1 === examDay) res.goal.trueEAtExam = truth.trueE(dayStart + DAY_MS - 3600000);
    if (d + 1 === (ro.days ?? 30)) res.trueE = truth.trueE(end);
  }
  if (ro.debug) res.debug = { st, truth };
  return res;
}

/** The ported v0.1 planner on the same learner and the same minutes. Date.now and Math.random are stubbed. */
export function runLegacy(w: World, seed: number, persona: PersonaId, ro: RunOpts = {}): RunResult {
  const p = PERSONAS[persona],
    eb = w.engine.eb,
    B = w.legacyB,
    truth = new Truth(w, p, seededRng(seed)),
    rng = seededRng(seed * 7 + 1),
    rngL = seededRng(seed * 11 + 3),
    days = ro.days ?? 30,
    sched = schedule(seed, p, days);
  const res: RunResult = { seed, persona, policy: 'legacy', minutes: 0, answers: 0, trueE: 0, preds: [], checkpoints: [] };
  const docs: any[] = [],
    tests: any[] = [],
    prefs = { revise: true, budget: p.minutes, buffer: 7, hidden: {}, revised: {}, tags: {} };
  const realNow = Date.now,
    realRand = Math.random;
  let now = T0;
  Date.now = () => now;
  Math.random = rngL;
  try {
    for (let d = 0; d < days; d++) {
      const dayStart = T0 + d * DAY_MS,
        budgetMs = sched[d]! * 60000,
        doc = { day: new Date(dayStart).toISOString().slice(0, 10), sessions: { ['s' + d]: { id: 's' + d, activeMs: 0 } } as any, events: [] as any[] };
      docs.push(doc);
      let t = dayStart,
        used = 0,
        guard = 0;
      const ask = (qi: number, mode: string): boolean => {
        const q = B.q[qi][5],
          i = eb.idx.get(q);
        if (i === undefined) return false;
        const a = truth.answer(i, t, mode, rng);
        res.modes = res.modes || {};
        res.modes[mode] = (res.modes[mode] || 0) + 1;
        (res.chapters = res.chapters || new Array(eb.chapters).fill(0))[eb.ch[i]!]++;
        doc.events.push([q, a.ok, a.ms, a.changed, mode, t, 's' + d]);
        used += a.ms;
        doc.sessions['s' + d].activeMs += a.ms;
        t += a.ms + 2000;
        res.answers++;
        return !!a.ok;
      };
      while (used < budgetMs && guard++ < 6) {
        now = t;
        const m = buildModel(B, docs, [], [], tests, prefs);
        const plan = todayPlan(B, m);
        let any = false;
        for (const b of plan.blocks) {
          if (used >= budgetMs) break;
          if (b.exam) {
            if (budgetMs - used < 20 * 60000) continue;
            const qs = examDraw(B);
            let errors = 0;
            for (const qi of qs) if (!ask(qi, 'x')) errors++;
            tests.push({ id: 'mock' + d, date: doc.day, errors });
            any = true;
            continue;
          }
          for (const it of b.items) {
            if (used >= budgetMs) break;
            if (it.qi === undefined) continue;
            ask(it.qi, it.mode);
            any = true;
          }
        }
        if (!any) break;
      }
      res.minutes += used / 60000;
      truth.endDay();
      if (d + 1 === days) res.trueE = truth.trueE(dayStart + DAY_MS - 3600000);
    }
  } finally {
    Date.now = realNow;
    Math.random = realRand;
  }
  return res;
}

// ---------- metrics ----------
/** Expected calibration error, 10 equal-mass bins. */
export function ece(preds: Pred[], bins = 10): number {
  if (!preds.length) return NaN;
  const s = preds.slice().sort((a, b) => a.p - b.p),
    n = s.length;
  let e = 0;
  for (let b = 0; b < bins; b++) {
    const part = s.slice(Math.floor((b * n) / bins), Math.floor(((b + 1) * n) / bins));
    if (!part.length) continue;
    const mp = part.reduce((a, x) => a + x.p, 0) / part.length,
      my = part.reduce((a, x) => a + x.y, 0) / part.length;
    e += (part.length / n) * Math.abs(mp - my);
  }
  return e;
}
/** One bin of the reliability plot of P(correct) (TEST-PLAN section 5, DEF-22). */
export interface ReliabilityBin {
  lo: number;
  hi: number;
  n: number;
  /** mean predicted P(correct) and the share answered right in the bin (NaN when the bin is empty) */
  meanP: number;
  observed: number;
}
/** Reliability plot data: equal-width bins of the predicted P(correct) against the share answered right. */
export function reliability(preds: Pred[], bins = 10): ReliabilityBin[] {
  const out: ReliabilityBin[] = Array.from({ length: bins }, (_, b) => ({ lo: b / bins, hi: (b + 1) / bins, n: 0, meanP: 0, observed: 0 }));
  for (const x of preds) {
    const b = out[Math.min(bins - 1, Math.max(0, Math.floor(x.p * bins)))]!;
    b.n++;
    b.meanP += x.p;
    b.observed += x.y;
  }
  for (const b of out) {
    b.meanP = b.n ? b.meanP / b.n : NaN;
    b.observed = b.n ? b.observed / b.n : NaN;
  }
  return out;
}
/** Area under the ROC curve of p against y (ties count half); NaN without both outcomes. */
export function auc(preds: Pred[], key: (x: Pred) => number = (x) => x.p): number {
  const s = preds.map((x) => ({ v: key(x), y: x.y })).sort((a, b) => a.v - b.v);
  const pos = s.filter((x) => x.y).length,
    neg = s.length - pos;
  if (!pos || !neg) return NaN;
  let rankSum = 0;
  for (let i = 0; i < s.length; ) {
    let j = i;
    while (j < s.length && s[j]!.v === s[i]!.v) j++;
    const r = (i + 1 + j) / 2;
    for (let k = i; k < j; k++) if (s[k]!.y) rankSum += r;
    i = j;
  }
  return (rankSum - (pos * (pos + 1)) / 2) / (pos * neg);
}
/** Within-learner AUC (D-57): the AUC of each learner's own answers, averaged over learners. It asks whether the
 *  engine ranks one learner's statements, which a running accuracy (one number per learner at a time) cannot. */
export function aucWithin(perLearner: Pred[][], key?: (x: Pred) => number): number {
  return mean(perLearner.map((ps) => auc(ps, key)).filter(Number.isFinite));
}
/** Calibration slope: the logistic regression y ~ a + b·logit(p) (Newton steps); 1 is calibrated, < 1 overconfident. */
export function calSlope(preds: Pred[]): number {
  if (preds.length < 10) return NaN;
  const x = preds.map((q) => {
    const p = Math.min(1 - 1e-6, Math.max(1e-6, q.p));
    return Math.log(p / (1 - p));
  });
  let a = 0,
    b = 1;
  for (let it = 0; it < 25; it++) {
    let g0 = 0,
      g1 = 0,
      h00 = 0,
      h01 = 0,
      h11 = 0;
    for (let i = 0; i < x.length; i++) {
      const m = 1 / (1 + Math.exp(-(a + b * x[i]!))),
        r = preds[i]!.y - m,
        w = m * (1 - m);
      g0 += r;
      g1 += r * x[i]!;
      h00 += w;
      h01 += w * x[i]!;
      h11 += w * x[i]! * x[i]!;
    }
    const det = h00 * h11 - h01 * h01;
    if (!(Math.abs(det) > 1e-12)) break;
    const da = (h11 * g0 - h01 * g1) / det,
      db = (h00 * g1 - h01 * g0) / det;
    a += da;
    b += db;
    if (Math.abs(da) + Math.abs(db) < 1e-9) break;
  }
  return b;
}
/** Paired bootstrap of the mean difference: mean and 95% percentile interval over `reps` resamples. */
export function bootstrapMean(d: number[], reps = 2000, seed = 1): [number, number, number] {
  if (!d.length) return [NaN, NaN, NaN];
  const r = seededRng(seed),
    ms: number[] = [];
  for (let k = 0; k < reps; k++) {
    let t = 0;
    for (let i = 0; i < d.length; i++) t += d[Math.floor(r() * d.length)]!;
    ms.push(t / d.length);
  }
  ms.sort((a, b) => a - b);
  return [mean(d), ms[Math.floor(0.025 * reps)]!, ms[Math.min(reps - 1, Math.floor(0.975 * reps))]!];
}
export function logLoss(preds: Pred[]): number {
  return preds.reduce((a, x) => a - Math.log(x.y ? Math.max(1e-6, x.p) : Math.max(1e-6, 1 - x.p)), 0) / Math.max(1, preds.length);
}
export const mean = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

export function makeWorld(bank: any, priors: Priors, indexBank: (b: any, n: any) => any, opts: EngineOpts = DEFAULT_OPTS): World {
  return { bank, priors, engine: createEngine(bank, priors, opts), legacyB: indexBank(bank, { words: [] }) };
}

/** Learner seeds: persona p (index in ALL_PERSONAS), learner k. Held-out seeds (the Tester's) start at 1e6. */
export const learnerSeed = (pi: number, k: number, base = 1000): number => base + pi * 10007 + k * 101;
export const seedOf = (pid: PersonaId, k: number, base = 1000): number => learnerSeed(ALL_PERSONAS.indexOf(pid), k, base);

// ---------- jobs (one learner each; serialisable, so tools/simulate.mjs can run them in worker threads) ----------
/** Days on which the goal is read: two weeks in, and again at day 35, when the engine has seen more of the learner.
 *  The goal is also read on the day after each (same exam dates), only for the status flips reported by D-49. */
export const GOAL_PROBE_DAYS = [14, 35];
export const GOAL_DAYS = 150;
/** Personas of the balanced goal set: learners who reach the bar within GOAL_DAYS, and some who do not. */
export const GOAL_PERSONAS: PersonaId[] = ['novice', 'returning', 'strong', 'irregular', 'weakSigns', 'fastForgetter'];
export const BOOK_DAYS = 60;

export type Job =
  | { kind: 'cohort'; pid: PersonaId; seed: number; days?: number; legacy: boolean }
  | { kind: 'goal'; pid: PersonaId; seed: number }
  | { kind: 'book'; pid: PersonaId; seed: number }
  | { kind: 'import'; pid: PersonaId; seed: number; arm: 'i' | 'x' | 'none' };
export interface CohortRow {
  pid: PersonaId;
  seed: number;
  en: RunResult;
  lg?: RunResult;
}
export interface JobOut {
  job: Job;
  row?: CohortRow;
  goal?: GoalCase[];
  probes?: RunResult['probes'];
  trace?: RunResult['trace'];
  book?: RunResult['book'] | null;
  bookBy?: RunResult['bookBy'];
  imp?: { arm: 'i' | 'x' | 'none'; pid: PersonaId; pre: Checkpoint; cps: Checkpoint[] };
}
export function runJob(w: World, job: Job): JobOut {
  if (job.kind === 'cohort') {
    const examIn = 7 + (job.seed % 39);
    // the low-recall set (V2) gets the app's re-ask of a mock's missed statements (startMockReview), so repeats right
    // after a miss are measured; TUNE is per worker and jobs run one at a time, so it is set back below
    const reask = LAPSE_PERSONAS.includes(job.pid),
      keep = TUNE.errStep;
    if (reask) TUNE.errStep = true;
    let en: RunResult;
    try {
      en = runEngine(w, job.seed, job.pid, { days: job.days ?? 30, goal: { goalDay: 14, examIn }, book: true });
    } finally {
      TUNE.errStep = keep;
    }
    const lg = job.legacy ? runLegacy(w, job.seed, job.pid, { days: job.days ?? 30 }) : undefined;
    return { job, row: { pid: job.pid, seed: job.seed, en, lg } };
  }
  if (job.kind === 'import') {
    const r = runEngine(w, job.seed, job.pid, { days: 20, history: job.arm, noLegacy: true, checkpoints: [1, 2, 5, 10, 20] });
    return { job, imp: { arm: job.arm, pid: job.pid, pre: r.pre!, cps: r.checkpoints } };
  }
  if (job.kind === 'goal') {
    const r = runEngine(w, job.seed, job.pid, { days: GOAL_DAYS, trace: true, probeDays: [...GOAL_PROBE_DAYS, ...GOAL_PROBE_DAYS.map((d) => d + 1)], noChecks: true, noLegacy: true });
    const probes = r.probes || [];
    return {
      job, goal: probes.filter((pr) => GOAL_PROBE_DAYS.includes(pr.day)).flatMap((pr) => goalCases(r, pr, probes.find((x) => x.day === pr.day + 1))),
      probes: r.probes, trace: r.trace,
    };
  }
  const r = runEngine(w, job.seed, job.pid, { days: BOOK_DAYS, book: true, noChecks: true, noLegacy: true });
  return { job, book: r.book ?? null, bookBy: r.bookBy ?? {} };
}

/** Jobs of a full gate run. n learners per persona of each set. */
export function gateJobs(o: { n: number; base?: number; goalN?: number; bookN?: number; legacy?: boolean; sets?: ('gate' | 'guess' | 'stress' | 'bar' | 'goal' | 'book' | 'lapse' | 'import')[] }): Job[] {
  const sets = new Set(o.sets ?? ['gate', 'guess', 'stress', 'bar', 'goal', 'book']),
    b = o.base ?? 1000,
    jobs: Job[] = [],
    legacy = o.legacy ?? true;
  const cohort = (ps: PersonaId[], lg: boolean) => ps.forEach((pid) => {
    for (let k = 0; k < o.n; k++) jobs.push({ kind: 'cohort', pid, seed: seedOf(pid, k, b), legacy: lg });
  });
  if (sets.has('gate')) cohort(GATE_PERSONAS, legacy);
  if (sets.has('bar')) cohort(BAR_PERSONAS, legacy);
  if (sets.has('guess')) cohort(GUESS_PERSONAS, legacy);
  if (sets.has('stress')) cohort(STRESS_PERSONAS, legacy);
  // report-only sets of the replay review (V1, V2); not in the default sets
  if (sets.has('lapse')) cohort(LAPSE_PERSONAS, false);
  if (sets.has('import')) IMPORT_PERSONAS.forEach((pid) => {
    for (let k = 0; k < o.n; k++) for (const arm of ['none', 'i', 'x'] as const) jobs.push({ kind: 'import', pid, seed: seedOf(pid, 700 + k, b), arm });
  });
  // the goal and book sets use their own seeds (k from 500 on), apart from the cohorts
  if (sets.has('goal')) GOAL_PERSONAS.forEach((pid) => {
    for (let k = 0; k < (o.goalN ?? o.n); k++) jobs.push({ kind: 'goal', pid, seed: seedOf(pid, 500 + k, b) });
  });
  if (sets.has('book')) (['strong', 'returning', 'novice'] as PersonaId[]).forEach((pid) => {
    for (let k = 0; k < (o.bookN ?? o.n); k++) jobs.push({ kind: 'book', pid, seed: seedOf(pid, 700 + k, b) });
  });
  return jobs;
}

// ---------- the balanced goal set (DEF-07) ----------
export interface GoalCase {
  pid: PersonaId;
  seed: number;
  /** the day the goal was read */
  probeDay: number;
  /** exam day (1-based) and how far it is from the learner's true ready day, as a share of the days to it */
  examDay: number;
  readyDay: number | null;
  f: number | null;
  trueE: number;
  unreachable: boolean;
  /** clear case: the study hours to the true ready day are more than 1.5 × the hours studied by the exam (a learner who
   *  never reaches the bar is a clear case, D-49) */
  clear: boolean;
  /** what the screen shows (D-49): on track, tight or not reachable */
  status: GoalShown;
  /** the same exam date read the next day (null when the next read has no such date left), for the flip rate */
  next: GoalShown | null;
  /** the forecast at the probe (hours) and the truth: hours studied from the probe to the true ready day, and by the exam */
  hours: HoursRange;
  effective: number;
  needH: number;
  studiedH: number;
  /** true E at the probe */
  trueE0: number;
}
/** Shares of the days from the probe to the true ready day at which exam dates are set: half before, half after,
 *  with near-boundary cases at 0.9 to 1.1. */
export const GOAL_FRACTIONS = [0.3, 0.55, 0.75, 0.9, 0.97, 1.03, 1.1, 1.3, 1.6, 2.2];
/** A goal status as the screen shows it (D-49): "unreachable" splits into tight and not reachable. */
export type GoalShown = 'onTrack' | 'tight' | 'notReachable' | 'noDate' | 'past';
export const goalShown = (st: GoalStatus): GoalShown => (st.kind === 'unreachable' ? st.state : st.kind);
type Probe = NonNullable<RunResult['probes']>[number];
export function goalCases(r: RunResult, pr: Probe, nextPr?: Probe): GoalCase[] {
  const tr = r.trace!,
    D = pr.day,
    last = tr.trueE.length - 1;
  // the true ready day: the first day after the probe from which true E stays at or under the bar for 3 days
  let ready: number | null = null;
  for (let d = D + 1; d <= last - 2 && ready === null; d++) if (tr.trueE[d]! <= TARGET_E && tr.trueE[d + 1]! <= TARGET_E && tr.trueE[d + 2]! <= TARGET_E) ready = d;
  const days = ready !== null ? GOAL_FRACTIONS.map((f) => D + Math.max(2, Math.round(f * (ready! - D)))) : [D + 7, D + 30, D + 60, D + 100, last];
  const out: GoalCase[] = [];
  for (const X of Array.from(new Set(days)).filter((x) => x > D + 1 && x <= last)) {
    const examIso = dayOf(T0 + (X - 1) * DAY_MS, CLOCK_TZ),
      st = planGoal({ today: pr.today, examDate: examIso, minutes: pr.minutes, effective: pr.effective, paceLow: pr.paceLow, hours: pr.hours }),
      nx = nextPr && X > nextPr.day + 1 ? planGoal({ today: nextPr.today, examDate: examIso, minutes: nextPr.minutes, effective: nextPr.effective, paceLow: nextPr.paceLow, hours: nextPr.hours }) : null;
    const studied = tr.cumMin[X]! - tr.cumMin[D]!,
      need = ready !== null ? tr.cumMin[ready]! - tr.cumMin[D]! : Infinity;
    out.push({
      pid: r.persona, seed: r.seed, probeDay: D, examDay: X, readyDay: ready, f: ready !== null ? (X - D) / (ready - D) : null, trueE: tr.trueE[X]!,
      unreachable: tr.trueE[X]! > TARGET_E, clear: need > 1.5 * studied, status: goalShown(st), next: nx ? goalShown(nx) : null,
      hours: pr.hours, effective: pr.effective, needH: need / 60, studiedH: studied / 60, trueE0: tr.trueE[D]!,
    });
  }
  return out;
}
/** Counts of the three states over a set of goal reads. */
export interface StateCounts {
  cases: number;
  onTrack: number;
  tight: number;
  notReachable: number;
}
/** D-49 figures over a set of goal reads (all reads, one persona or one probe day). */
export interface GoalStats {
  cases: number;
  unreachable: number;
  /** "not reachable": shown, and truly unreachable among them */
  shownNotReachable: number;
  hitNotReachable: number;
  /** precision and recall of "not reachable" */
  precision: number;
  recallNotReachable: number;
  /** share of reads shown tight, and the share of tight reads that are truly unreachable */
  tightShare: number;
  tightUnreachable: number;
}
export interface GoalReport extends GoalStats {
  reachable: number;
  /** unreachable dates shown on track (must be 0) */
  missed: number;
  /** recall of "not on track" (tight or not reachable) over the unreachable dates */
  recall: number;
  /** reachable dates shown "not reachable", reported */
  falseAlarms: number;
  clear: number;
  /** clear cases not shown on track (must be all) */
  clearFlagged: number;
  /** clear cases shown "not reachable" */
  clearNotReachable: number;
  /** clear cases with finite hours: the learner reaches the bar, but the date needs more than 1.5 × the available hours */
  clearFinite: number;
  clearFiniteNotReachable: number;
  /** never-ready learners' dates (all clear cases), and those shown tight */
  neverReady: number;
  neverReadyTight: number;
  clearTight: number;
  /** reachable dates by state; the same for dates at 1.4 × the ready day or later */
  reachableStates: StateCounts;
  reachableFarStates: StateCounts;
  /** states by the exam date over the true ready day */
  byPosition: ({ band: string } & StateCounts)[];
  /** the same exam date read on two days in a row: reads compared, any change of state, and tight ↔ not reachable */
  flips: { pairs: number; changed: number; tightNotReachable: number; fromOnTrack: number; toOnTrack: number };
  nearBoundary: { cases: number; missed: number; falseAlarms: number };
  /** m-03 (report only): unreachable dates just above the bar (true E at the exam over 1.8, at most NEAR_BAR_E), by state;
   *  the misses sit here when they happen */
  nearBar: StateCounts;
  perPersona: ({ pid: PersonaId; missed: number; falseAlarms: number } & GoalStats)[];
  /** the same figures by the day the goal was read */
  perProbe: ({ day: number; missed: number; falseAlarms: number; recall: number } & GoalStats)[];
  learnersReady: number;
  learners: number;
}
const ratio = (a: number, b: number, empty = 1): number => (b ? a / b : empty);
const states = (cs: GoalCase[]): StateCounts => ({
  cases: cs.length,
  onTrack: cs.filter((c) => c.status === 'onTrack').length,
  tight: cs.filter((c) => c.status === 'tight').length,
  notReachable: cs.filter((c) => c.status === 'notReachable').length,
});
function goalStats(cs: GoalCase[]): GoalStats {
  const un = cs.filter((c) => c.unreachable),
    shown = cs.filter((c) => c.status === 'notReachable'),
    hit = shown.filter((c) => c.unreachable).length,
    tight = cs.filter((c) => c.status === 'tight');
  return {
    cases: cs.length, unreachable: un.length, shownNotReachable: shown.length, hitNotReachable: hit,
    precision: ratio(hit, shown.length), recallNotReachable: ratio(hit, un.length),
    tightShare: ratio(tight.length, cs.length, 0), tightUnreachable: ratio(tight.filter((c) => c.unreachable).length, tight.length, 0),
  };
}
/** Top of the near-bar band (m-03): true E at the exam over TARGET_E and at most this. */
export const NEAR_BAR_E = 1.9;
/** Bands of the exam date over the true ready day (D-49 report). */
const POSITION_BANDS: [string, (f: number | null) => boolean][] = [
  ['under 0.7', (f) => f !== null && f < 0.7],
  ['0.7 to 1', (f) => f !== null && f >= 0.7 && f < 1],
  ['1 to 1.4', (f) => f !== null && f >= 1 && f < 1.4],
  ['1.4 and over', (f) => f !== null && f >= 1.4],
  ['never ready', (f) => f === null],
];
export function summarizeGoals(cs: GoalCase[]): GoalReport {
  const un = cs.filter((c) => c.unreachable),
    re = cs.filter((c) => !c.unreachable),
    notOnTrack = (c: GoalCase) => c.status !== 'onTrack',
    near = cs.filter((c) => c.f !== null && c.f >= 0.85 && c.f <= 1.15),
    clear = cs.filter((c) => c.clear),
    finite = clear.filter((c) => c.readyDay !== null),
    never = cs.filter((c) => c.readyDay === null),
    pairs = cs.filter((c) => c.next !== null),
    learners = new Set(cs.map((c) => c.seed));
  const fa = (x: GoalCase[]) => x.filter((c) => !c.unreachable && c.status === 'notReachable').length,
    miss = (x: GoalCase[]) => x.filter((c) => c.unreachable && c.status === 'onTrack').length;
  return {
    ...goalStats(cs),
    reachable: re.length,
    missed: miss(cs),
    recall: ratio(un.filter(notOnTrack).length, un.length),
    falseAlarms: fa(cs),
    clear: clear.length,
    clearFlagged: clear.filter(notOnTrack).length,
    clearNotReachable: clear.filter((c) => c.status === 'notReachable').length,
    clearFinite: finite.length,
    clearFiniteNotReachable: finite.filter((c) => c.status === 'notReachable').length,
    neverReady: never.length,
    neverReadyTight: never.filter((c) => c.status === 'tight').length,
    clearTight: clear.filter((c) => c.status === 'tight').length,
    reachableStates: states(re),
    reachableFarStates: states(re.filter((c) => c.f !== null && c.f >= 1.4)),
    byPosition: POSITION_BANDS.map(([band, inBand]) => ({ band, ...states(cs.filter((c) => inBand(c.f))) })),
    flips: {
      pairs: pairs.length,
      changed: pairs.filter((c) => c.next !== c.status).length,
      tightNotReachable: pairs.filter((c) => (c.status === 'tight' && c.next === 'notReachable') || (c.status === 'notReachable' && c.next === 'tight')).length,
      fromOnTrack: pairs.filter((c) => c.status === 'onTrack' && c.next !== 'onTrack').length,
      toOnTrack: pairs.filter((c) => c.status !== 'onTrack' && c.next === 'onTrack').length,
    },
    nearBoundary: { cases: near.length, missed: miss(near), falseAlarms: fa(near) },
    nearBar: states(un.filter((c) => c.trueE <= NEAR_BAR_E)),
    perPersona: GOAL_PERSONAS.filter((p) => cs.some((c) => c.pid === p)).map((pid) => {
      const x = cs.filter((c) => c.pid === pid);
      return { pid, missed: miss(x), falseAlarms: fa(x), ...goalStats(x) };
    }),
    perProbe: Array.from(new Set(cs.map((c) => c.probeDay))).sort((a, b) => a - b).map((day) => {
      const x = cs.filter((c) => c.probeDay === day),
        u = x.filter((c) => c.unreachable);
      return { day, missed: miss(x), falseAlarms: fa(x), recall: ratio(u.filter(notOnTrack).length, u.length), ...goalStats(x) };
    }),
    learnersReady: new Set(cs.filter((c) => c.readyDay !== null).map((c) => c.seed)).size,
    learners: learners.size,
  };
}

// ---------- the stress history (DEF-10): a year of study, 20,000 answers ----------
export const STRESS_N = 20000;
export const STRESS_LIMIT_MS = 500;
const STRESS_T0 = Date.UTC(2027, 0, 4, 8, 0, 0);
/** 20,000 answers over 365 days: the check, then practice, reviews and a mock every few days. */
export function stressHistory(eng: Engine): Ev[] {
  const eb = eng.eb,
    r = seededRng(20000),
    evs: Ev[] = [],
    perDay = Math.ceil((STRESS_N - 60) / 365);
  for (let k = 0; k < 60; k++) evs.push({ sid: 'check', seq: k, qid: eb.qid[Math.floor(r() * eb.n)]!, ok: r() < 0.6 ? 1 : 0, ms: 20000, changed: 0, mode: 'c', ts: STRESS_T0 + k * 20000, dk: r() < 0.1 ? 1 : 0 });
  for (let d = 0; evs.length < STRESS_N; d++) {
    let t = STRESS_T0 + d * DAY_MS + 3600000;
    for (let k = 0; k < perDay && evs.length < STRESS_N; k++) {
      const mode = d % 3 === 2 && k < 30 ? 'x' : k % 7 === 0 ? 'r' : k % 2 ? 'w' : 'f';
      const p = Math.min(0.95, 0.6 + d / 900);
      evs.push({ sid: (mode === 'x' ? 'mock' : 's') + d, seq: k, qid: eb.qid[Math.floor(r() * eb.n)]!, ok: r() < p ? 1 : 0, ms: 8000 + Math.floor(r() * 30000), changed: r() < 0.04 ? 2 : 0, mode, ts: (t += 25000) });
    }
  }
  return evs;
}
const timed = (f: () => unknown): number => {
  f();
  const ts: number[] = [];
  for (let k = 0; k < 3; k++) {
    const t = performance.now();
    f();
    ts.push(performance.now() - t);
  }
  return ts.sort((a, b) => a - b)[1]!;
};
/** Median ms of each engine view on the stress history. Only meaningful with nothing else running. */
export function stressTimings(eng: Engine, evs: Ev[]): Record<'replay' | 'answer' | 'expected' | 'plan' | 'goal', number> {
  const TZ = { tzOffsetMin: 60 },
    clock = { now: evs[evs.length - 1]!.ts + 3600000, tzOffsetMin: 60 },
    st = eng.replay(evs, TZ);
  return {
    replay: timed(() => eng.replay(evs, TZ)),
    answer: timed(() => eng.answer(eng.replay(evs.slice(0, 100), TZ), evs[100]!, TZ)),
    expected: timed(() => eng.expected(st, clock, seededRng(1))),
    plan: timed(() => eng.plan(st, { minutes: 30, checkState: 'done' }, clock, seededRng(2))),
    goal: timed(() => eng.goal(st, { minutes: 30, examDate: '2028-03-01' }, clock, seededRng(3))),
  };
}

// ---------- cohorts and the gate report ----------
export function runCohort(w: World, o: { n: number; days?: number; base?: number; personas?: PersonaId[]; progress?: (pid: string) => void }): CohortRow[] {
  const rows: CohortRow[] = [];
  (o.personas ?? GATE_PERSONAS).forEach((pid) => {
    for (let k = 0; k < o.n; k++) {
      const out = runJob(w, { kind: 'cohort', pid, seed: seedOf(pid, k, o.base ?? 1000), days: o.days, legacy: true });
      rows.push(out.row!);
    }
    if (o.progress) o.progress(pid);
  });
  return rows;
}

export interface PersonaRow {
  pid: PersonaId;
  n: number;
  engineE: number;
  legacyE: number;
  /** paired difference engine − port, mean and 95% interval */
  diff: number;
  diffLo: number;
  diffHi: number;
  wins: number;
  ece: number;
  engineMin: number;
  legacyMin: number;
  maeTruth: number;
  resultMae: number;
  resultBias: number;
  targets: number;
  /** mean share of a mock's statements not answered in the 14 days before it (D-56, report only) */
  fresh: number;
}
export interface SetStats {
  learners: number;
  ece: number;
  eceTracked: number;
  logLoss: number;
  logLossRunning: number;
  logLossLegacy: number;
  maeMock: number;
  maeTruth: number;
  /** days 1, 2 and 5 */
  maeEarly: number;
  /** the Result right after the check */
  resultMae: number;
  resultBias: number;
  resultCover: number;
  /** D-57 measures (report only): within-learner AUC of P(correct) and of the running accuracy, the calibration
   *  slope, the ECE on first answers to a statement, and E − true E at days 10, 20 and 30 */
  aucWithin: number;
  aucRunning: number;
  slope: number;
  eceFirst: number;
  bias: Record<number, number>;
  /** V2-V4 (report only): repeat answers (calibration slope, mean P(correct) vs share right), pass chance (Brier
   *  against one mock, mean against the true pass chance; averaged and at the mean) and the coverage of one mock by
   *  the E band (lo–hi) and by the predictive range (plo–phi), checkpoints from day 5 on */
  unc?: UncStats;
}
export interface UncStats {
  repeats: number;
  slopeRepeat: number;
  meanPRepeat: number;
  rightRepeat: number;
  eceRepeat: number;
  cps: number;
  brierPass: number;
  brierPassMid: number;
  meanPass: number;
  meanPassMid: number;
  meanTruePass: number;
  passRate: number;
  coverBand: number;
  coverPred: number;
  coverShipped: number;
  /** repeats split: items missed before (tracked) and items only answered right before */
  missed: { n: number; meanP: number; right: number; slope: number };
  onlyRight: { n: number; meanP: number; right: number; slope: number };
}
const grp = (ps: Pred[]) => ({ n: ps.length, meanP: mean(ps.map((p) => p.p)), right: mean(ps.map((p) => p.y)), slope: calSlope(ps) });
export function uncStats(preds: Pred[], cps: Checkpoint[]): UncStats {
  const rp = preds.filter((p) => !p.first),
    c = cps.filter((x) => x.mock1 !== undefined && x.day >= 5);
  return {
    repeats: rp.length, slopeRepeat: calSlope(rp), meanPRepeat: mean(rp.map((p) => p.p)), rightRepeat: mean(rp.map((p) => p.y)), eceRepeat: ece(rp),
    cps: c.length,
    brierPass: mean(c.map((x) => (x.pass! - (x.mock1! <= 3 ? 1 : 0)) ** 2)), brierPassMid: mean(c.map((x) => (x.passMid! - (x.mock1! <= 3 ? 1 : 0)) ** 2)),
    meanPass: mean(c.map((x) => x.pass!)), meanPassMid: mean(c.map((x) => x.passMid!)), meanTruePass: mean(c.map((x) => x.truePass!)), passRate: mean(c.map((x) => (x.mock1! <= 3 ? 1 : 0))),
    coverBand: mean(c.map((x) => (x.mock1! >= x.lo && x.mock1! <= x.hi ? 1 : 0))), coverPred: mean(c.map((x) => (x.mock1! >= x.plo! && x.mock1! <= x.phi! ? 1 : 0))),
    coverShipped: mean(c.map((x) => (x.mock1! >= x.ulo! && x.mock1! <= x.uhi! ? 1 : 0))),
    missed: grp(rp.filter((p) => p.tracked)), onlyRight: grp(rp.filter((p) => !p.tracked)),
  };
}
export interface ImportArm {
  arm: 'i' | 'x' | 'none';
  learners: number;
  /** at the app's first opening: E − true E, MAE, coverage of one mock by the predictive range and by the band */
  preBias: number;
  preMae: number;
  preCover: number;
  preCoverBand: number;
  /** the same at days 1, 2 and 5 (early) and 10, 20 (late) */
  early: { bias: number; mae: number; cover: number };
  late: { bias: number; mae: number; cover: number };
  brierPass: number;
}
export function summarizeImport(outs: NonNullable<JobOut['imp']>[]): ImportArm[] {
  const arms = ['none', 'i', 'x'] as const;
  const agg = (c: Checkpoint[]) => ({ bias: mean(c.map((x) => x.E - x.trueE)), mae: mean(c.map((x) => Math.abs(x.E - x.trueE))), cover: mean(c.map((x) => (x.mock1! >= x.plo! && x.mock1! <= x.phi! ? 1 : 0))) });
  return arms.filter((a) => outs.some((o) => o.arm === a)).map((arm) => {
    const os = outs.filter((o) => o.arm === arm),
      pre = os.map((o) => o.pre),
      all = os.flatMap((o) => [o.pre, ...o.cps]);
    return {
      arm, learners: os.length, preBias: mean(pre.map((x) => x.E - x.trueE)), preMae: mean(pre.map((x) => Math.abs(x.E - x.trueE))),
      preCover: mean(pre.map((x) => (x.mock1! >= x.plo! && x.mock1! <= x.phi! ? 1 : 0))), preCoverBand: mean(pre.map((x) => (x.mock1! >= x.lo && x.mock1! <= x.hi ? 1 : 0))),
      early: agg(os.flatMap((o) => o.cps.filter((c) => c.day <= 5))), late: agg(os.flatMap((o) => o.cps.filter((c) => c.day >= 10))),
      brierPass: mean(all.map((x) => (x.pass! - (x.mock1! <= 3 ? 1 : 0)) ** 2)),
    };
  });
}
export function formatImport(a: ImportArm[]): string {
  const name = { none: 'paper history ignored (shipped)', i: "imported as mode 'i' (V1)", x: "naive: imported as mock answers 'x'" };
  const L = ['| Imported history (V1, report only) | learners | at first opening: E − true E / MAE / one mock in predictive range (in E band) | days 1-5: bias / MAE / cover | days 10-20: bias / MAE / cover | Brier pass |', '|---|---|---|---|---|---|'];
  for (const x of a)
    L.push(`| ${name[x.arm]} | ${x.learners} | ${sgn(x.preBias)} / ${f(x.preMae)} / ${f(x.preCover * 100, 0)}% (${f(x.preCoverBand * 100, 0)}%) | ${sgn(x.early.bias)} / ${f(x.early.mae)} / ${f(x.early.cover * 100, 0)}% | ${sgn(x.late.bias)} / ${f(x.late.mae)} / ${f(x.late.cover * 100, 0)}% | ${f(x.brierPass, 4)} |`);
  return L.join('\n');
}
export function formatUnc(label: string, u: UncStats): string {
  return `${label} (report only): repeat answers ${u.repeats}, calibration slope ${f(u.slopeRepeat)}, mean P(correct) ${f(u.meanPRepeat)} vs right ${f(u.rightRepeat)}, ECE ${f(u.eceRepeat, 4)}; pass chance over ${u.cps} checkpoints (day 5 on): Brier against one mock ${f(u.brierPass, 4)} (at the mean ${f(u.brierPassMid, 4)}), mean ${f(u.meanPass)} (at the mean ${f(u.meanPassMid)}) vs true ${f(u.meanTruePass)} and one-mock pass rate ${f(u.passRate)}; one mock inside the E band ${f(u.coverBand * 100, 1)}%, inside the range at the mean (shipped Result) ${f(u.coverShipped * 100, 1)}%, inside the predictive 10–90% range ${f(u.coverPred * 100, 1)}%; repeats of items missed before ${u.missed.n}: P ${f(u.missed.meanP)} vs right ${f(u.missed.right)}, slope ${f(u.missed.slope)}; of items only right before ${u.onlyRight.n}: P ${f(u.onlyRight.meanP)} vs right ${f(u.onlyRight.right)}, slope ${f(u.onlyRight.slope)}.`;
}
export interface GateReport extends SetStats {
  perPersona: PersonaRow[];
  engineE: number;
  legacyE: number;
  winShare: number;
  personasBetter: number;
  goal: { cases: number; trulyUnreachable: number; shownReachableButUnreachable: number; flagged: number; recall: number; precision: number };
  targets: { min: number; max: number; overall: number };
  guess?: SetStats & { perPersona: PersonaRow[] };
  stress?: SetStats & { perPersona: PersonaRow[] };
  lapse?: SetStats & { perPersona: PersonaRow[] };
  imported?: ImportArm[];
  bar?: PersonaRow[];
  goalSet?: GoalReport;
  /** ms per engine view on the 20,000-answer history, measured alone */
  stressMs?: Record<string, number>;
  /** reliability plot of P(correct) on the gate personas (from answer 61, as the ECE) */
  reliability: ReliabilityBin[];
  book?: BookStats;
  /** the same per booking rule (ruling #9, report only), with the false-ready share: shown with a true pass chance
   *  below LIMITS.bookPass */
  bookBy?: Record<BookVariant, BookStats & { falseReady: number }>;
}
export interface BookStats {
  learners: number;
  shown: number;
  truePass: number;
  mockPass: number;
  days: number;
}
const ci = (xs: number[]): [number, number, number] => {
  const m = mean(xs),
    sd = Math.sqrt(xs.reduce((a, x) => a + (x - m) * (x - m), 0) / Math.max(1, xs.length - 1));
  const h = (1.96 * sd) / Math.sqrt(Math.max(1, xs.length));
  return [m, m - h, m + h];
};
function personaRow(pid: PersonaId, rs: CohortRow[]): PersonaRow {
  const withLg = rs.filter((r) => r.lg),
    [diff, diffLo, diffHi] = withLg.length ? ci(withLg.map((r) => r.en.trueE - r.lg!.trueE)) : [NaN, NaN, NaN],
    late = rs.flatMap((r) => r.en.checkpoints.filter((c) => !EARLY_DAYS.has(c.day))),
    res = rs.map((r) => r.en.result).filter((x): x is NonNullable<RunResult['result']> => !!x),
    tg = rs.map((r) => r.en.targets).filter((x): x is NonNullable<RunResult['targets']> => !!x);
  return {
    pid, n: rs.length, engineE: mean(rs.map((r) => r.en.trueE)), legacyE: withLg.length ? mean(withLg.map((r) => r.lg!.trueE)) : NaN, diff, diffLo, diffHi,
    wins: withLg.length ? withLg.filter((r) => r.en.trueE < r.lg!.trueE).length / withLg.length : NaN, ece: ece(rs.flatMap((r) => r.en.preds)),
    engineMin: mean(rs.map((r) => r.en.minutes)), legacyMin: withLg.length ? mean(withLg.map((r) => r.lg!.minutes)) : NaN,
    maeTruth: mean(late.map((c) => Math.abs(c.E - c.trueE))), resultMae: mean(res.map((x) => Math.abs(x.E - x.trueE))), resultBias: mean(res.map((x) => x.E - x.trueE)),
    targets: tg.reduce((a, x) => a + x.met, 0) / Math.max(1, tg.reduce((a, x) => a + x.days, 0)),
    fresh: mean(rs.flatMap((r) => r.en.fresh ?? [])),
  };
}
function setStats(rows: CohortRow[]): SetStats {
  const preds = rows.flatMap((r) => r.en.preds),
    cps = rows.flatMap((r) => r.en.checkpoints),
    late = cps.filter((c) => !EARLY_DAYS.has(c.day)),
    early = cps.filter((c) => EARLY_DAYS.has(c.day)),
    res = rows.map((r) => r.en.result).filter((x): x is NonNullable<RunResult['result']> => !!x);
  return {
    learners: rows.length,
    ece: ece(preds),
    eceTracked: ece(preds.filter((p) => p.tracked)),
    logLoss: logLoss(preds),
    logLossRunning: logLoss(preds.map((p) => ({ ...p, p: p.base ?? 0.5 }))),
    logLossLegacy: logLoss(preds.map((p) => ({ ...p, p: p.leg ?? 0.5 }))),
    maeMock: mean(late.map((c) => Math.abs(c.E - c.mock))),
    maeTruth: mean(late.map((c) => Math.abs(c.E - c.trueE))),
    maeEarly: mean(early.map((c) => Math.abs(c.E - c.trueE))),
    resultMae: mean(res.map((x) => Math.abs(x.E - x.trueE))),
    resultBias: mean(res.map((x) => x.E - x.trueE)),
    resultCover: res.filter((x) => x.trueE >= x.lo && x.trueE <= x.hi).length / Math.max(1, res.length),
    aucWithin: aucWithin(rows.map((r) => r.en.preds)),
    aucRunning: aucWithin(rows.map((r) => r.en.preds), (x) => x.base ?? 0.5),
    slope: calSlope(preds),
    eceFirst: ece(preds.filter((p) => p.first)),
    bias: Object.fromEntries([10, 20, 30].map((d) => [d, mean(cps.filter((c) => c.day === d).map((c) => c.E - c.trueE))])),
    unc: uncStats(preds, cps),
  };
}
export function summarize(rows: CohortRow[], extra: { goal?: GoalCase[]; book?: (RunResult['book'] | null)[]; bookBy?: RunResult['bookBy'][] } = {}): GateReport {
  const gate = rows.filter((r) => GATE_PERSONAS.includes(r.pid)),
    of = (ps: PersonaId[]) => rows.filter((r) => ps.includes(r.pid)),
    per = GATE_PERSONAS.filter((pid) => gate.some((r) => r.pid === pid)).map((pid) => personaRow(pid, gate.filter((r) => r.pid === pid)));
  const goals = gate.map((r) => r.en.goal).filter((g): g is NonNullable<RunResult['goal']> => !!g);
  const truly = goals.filter((g) => g.trueEAtExam > 1.8),
    flagged = goals.filter((g) => g.status.kind === 'unreachable'),
    tp = truly.filter((g) => g.status.kind === 'unreachable').length;
  const withLg = gate.filter((r) => r.lg);
  const rep: GateReport = {
    ...setStats(gate),
    perPersona: per,
    engineE: mean(withLg.map((r) => r.en.trueE)),
    legacyE: mean(withLg.map((r) => r.lg!.trueE)),
    winShare: withLg.filter((r) => r.en.trueE < r.lg!.trueE).length / Math.max(1, withLg.length),
    personasBetter: per.filter((p) => p.engineE < p.legacyE).length,
    goal: {
      cases: goals.length, trulyUnreachable: truly.length,
      shownReachableButUnreachable: truly.filter((g) => g.status.kind === 'onTrack').length,
      flagged: flagged.length, recall: truly.length ? tp / truly.length : 1, precision: flagged.length ? tp / flagged.length : 1,
    },
    targets: { min: Math.min(...per.map((p) => p.targets)), max: Math.max(...per.map((p) => p.targets)), overall: mean(per.map((p) => p.targets)) },
    reliability: reliability(gate.flatMap((r) => r.en.preds)),
  };
  const sub = (ps: PersonaId[]) => {
    const rs = of(ps);
    return rs.length ? { ...setStats(rs), perPersona: ps.filter((pid) => rs.some((r) => r.pid === pid)).map((pid) => personaRow(pid, rs.filter((r) => r.pid === pid))) } : undefined;
  };
  rep.guess = sub(GUESS_PERSONAS);
  rep.stress = sub(STRESS_PERSONAS);
  rep.lapse = sub(LAPSE_PERSONAS);
  const bar = of(BAR_PERSONAS);
  if (bar.length) rep.bar = BAR_PERSONAS.filter((pid) => bar.some((r) => r.pid === pid)).map((pid) => personaRow(pid, bar.filter((r) => r.pid === pid)));
  if (extra.goal && extra.goal.length) rep.goalSet = summarizeGoals(extra.goal);
  if (extra.book && extra.book.length) {
    const shown = extra.book.filter((b): b is NonNullable<RunResult['book']> => !!b);
    rep.book = {
      learners: extra.book.length, shown: shown.length, truePass: mean(shown.map((b) => b.truePass)),
      mockPass: shown.filter((b) => b.mockErrors <= 3).length / Math.max(1, shown.length), days: mean(shown.map((b) => b.day)),
    };
  }
  if (extra.bookBy && extra.bookBy.length) {
    const all = extra.bookBy;
    rep.bookBy = Object.fromEntries(
      (Object.keys(BOOK_VARIANTS) as BookVariant[]).map((v) => {
        const shown = all.map((x) => x?.[v]).filter((b): b is BookShown => !!b);
        return [
          v,
          {
            learners: all.length, shown: shown.length, truePass: mean(shown.map((b) => b.truePass)),
            mockPass: shown.filter((b) => b.mockErrors <= 3).length / Math.max(1, shown.length), days: mean(shown.map((b) => b.day)),
            falseReady: shown.filter((b) => b.truePass < LIMITS.bookPass).length / Math.max(1, shown.length),
          },
        ];
      }),
    ) as GateReport['bookBy'];
  }
  return rep;
}

/** Gate limits (TEST-PLAN section 5, D-07, DEF-07/08/10/14). */
export const LIMITS = {
  ece: 0.05, ecePersona: 0.08, eceTracked: 0.08, eceGuess: 0.08, eceStress: 0.1, maeMock: 1.5, maeTruth: 1.0, resultMae: 1.5,
  targetsLo: 0.75, targetsHi: 0.9, bookPass: 0.85, goalRecall: 0.95, goalPrecision: 0.7,
  // D-49: precision and its recall count the "not reachable" state only; goalRecall counts every date not on track
  goalRecallNotReachable: 0.7, goalClearNotReachable: 0.75, goalClearFiniteNotReachable: 0.95, goalTightShare: 0.45,
} as const;

const f = (x: number, d = 3) => (Number.isFinite(x) ? x.toFixed(d) : 'n/a');
const sgn = (x: number, d = 2) => (Number.isFinite(x) ? (x >= 0 ? '+' : '') + x.toFixed(d) : 'n/a');
/** Learners per persona of a full gate run (tools/simulate.mjs default). */
export const FULL_RUN_N = 50;
/** The gate table. A reduced run (fewer than FULL_RUN_N learners per gate persona, unless `reduced` says otherwise) marks
 *  its rows "reported (reduced run)", never pass or FAIL: only a full run is a gate result (m-02). */
export function formatReport(r: GateReport, opts: { reduced?: boolean } = {}): string {
  const L: string[] = [],
    reduced = opts.reduced ?? r.perPersona.some((p) => p.n < FULL_RUN_N);
  L.push(`Gate learners: ${r.learners} (${r.perPersona.map((p) => p.pid + ' ' + p.n).join(', ')})`);
  L.push('');
  L.push('| Persona | engine true E | port true E | engine − port (95%) | engine wins | ECE | minutes engine / port | E MAE d10-30 | Result E − true | daily targets met |');
  L.push('|---|---|---|---|---|---|---|---|---|---|');
  const prow = (p: PersonaRow) =>
    L.push(
      `| ${p.pid} | ${f(p.engineE)} | ${f(p.legacyE)} | ${sgn(p.diff)} (${sgn(p.diffLo)} to ${sgn(p.diffHi)}) | ${f(p.wins * 100, 0)}% | ${f(p.ece, 4)} | ${f(p.engineMin, 0)} / ${f(p.legacyMin, 0)} | ${f(p.maeTruth, 2)} | ${sgn(p.resultBias)} | ${f(p.targets * 100, 0)}% |`,
    );
  r.perPersona.forEach(prow);
  (r.bar || []).forEach(prow);
  (r.guess?.perPersona || []).forEach(prow);
  (r.stress?.perPersona || []).forEach(prow);
  L.push('');
  L.push('| Gate | Value | Limit | Result |');
  L.push('|---|---|---|---|');
  const row = (n: string, v: string, lim: string, ok: boolean) => L.push(`| ${n} | ${v} | ${lim} | ${reduced ? 'reported (reduced run)' : ok ? 'pass' : 'FAIL'} |`);
  row('Engine gain: mean true E (engine vs port)', `${f(r.engineE)} vs ${f(r.legacyE)}`, 'lower', r.engineE < r.legacyE);
  row('Engine gain: gate personas better', `${r.personasBetter} of ${r.perPersona.length}`, 'all but one at most', r.personasBetter >= r.perPersona.length - 1);
  if (r.bar) for (const b of r.bar) row(`Engine ≥ port near the bar: ${b.pid}`, `${sgn(b.diff)} (${sgn(b.diffLo)} to ${sgn(b.diffHi)})`, '≤ 0', b.diff <= 0);
  const every = [...r.perPersona, ...(r.bar || []), ...(r.guess?.perPersona || []), ...(r.stress?.perPersona || [])].filter((p) => Number.isFinite(p.diff));
  if (every.length) {
    const worst = every.reduce((a, b) => (b.diff > a.diff ? b : a));
    row('Engine ≥ port, every persona run (worst one)', `${worst.pid} ${sgn(worst.diff)} (${every.filter((p) => p.diff <= 0).length} of ${every.length})`, 'all ≤ 0', worst.diff <= 0);
  }
  row('Calibration ECE (from answer 61)', f(r.ece, 4), '≤ 0.05', r.ece <= LIMITS.ece);
  row('ECE per persona (max)', f(Math.max(...r.perPersona.map((p) => p.ece)), 4), '≤ 0.08', r.perPersona.every((p) => p.ece <= LIMITS.ecePersona));
  row('ECE on tracked items', f(r.eceTracked, 4), '≤ 0.08', r.eceTracked <= LIMITS.eceTracked);
  row('Log-loss vs running accuracy', `${f(r.logLoss, 4)} vs ${f(r.logLossRunning, 4)}`, 'below', r.logLoss < r.logLossRunning);
  row('Log-loss vs legacy chapterRates', `${f(r.logLoss, 4)} vs ${f(r.logLossLegacy, 4)}`, 'below', r.logLoss < r.logLossLegacy);
  row('E vs mean of 20 mocks, MAE (days 10-30)', f(r.maeMock), '≤ 1.5', r.maeMock <= LIMITS.maeMock);
  row('E vs true E, MAE (days 10-30)', f(r.maeTruth), '≤ 1.0', r.maeTruth <= LIMITS.maeTruth);
  row('E vs true E, MAE (days 1, 2, 5)', f(r.maeEarly), 'reported', true);
  row('Result E after the check vs true E, MAE', `${f(r.resultMae)} (bias ${sgn(r.resultBias)}, range holds truth ${f(r.resultCover * 100, 0)}%)`, '≤ 1.5', r.resultMae <= LIMITS.resultMae);
  row('Daily targets met, per persona', `${f(r.targets.min * 100, 0)}% to ${f(r.targets.max * 100, 0)}%`, '75–90%', r.targets.min >= LIMITS.targetsLo && r.targets.max <= LIMITS.targetsHi);
  row('Cohort goal cases: unreachable shown reachable', `${r.goal.shownReachableButUnreachable} of ${r.goal.trulyUnreachable}`, '0', r.goal.shownReachableButUnreachable === 0);
  if (r.guess) {
    const g = r.guess;
    row('Guessing set: ECE per persona (max)', f(Math.max(...g.perPersona.map((p) => p.ece)), 4), '≤ 0.08', g.perPersona.every((p) => p.ece <= LIMITS.eceGuess));
    row('Guessing set: E vs mocks / vs truth, MAE', `${f(g.maeMock)} / ${f(g.maeTruth)}`, '≤ 1.5 / ≤ 1.0', g.maeMock <= LIMITS.maeMock && g.maeTruth <= LIMITS.maeTruth);
    row('Guessing set: Result E vs true E, MAE', `${f(g.resultMae)} (bias ${sgn(g.resultBias)}; ${g.perPersona.map((p) => p.pid + ' ' + sgn(p.resultBias)).join(', ')})`, '≤ 1.5', g.resultMae <= LIMITS.resultMae);
    row('Guessing set: E vs true E, MAE (days 1, 2, 5)', f(g.maeEarly), 'reported', true);
  }
  if (r.stress) row('Stress set: ECE per persona (max)', f(Math.max(...r.stress.perPersona.map((p) => p.ece)), 4), '≤ 0.10 (reported)', r.stress.perPersona.every((p) => p.ece <= LIMITS.eceStress));
  if (r.goalSet) {
    const g = r.goalSet;
    row('Goal set: unreachable dates shown on track', `${g.missed} of ${g.unreachable}`, '0', g.missed === 0);
    const nb = g.nearBar;
    if (nb) row(`Goal set: near-bar unreachable dates (true E over 1.8 to ${NEAR_BAR_E}) by state`, `${nb.cases}: on track ${nb.onTrack}, tight ${nb.tight}, not reachable ${nb.notReachable}`, 'reported', true);
    row('Goal set: clear cases (need > 1.5 × hours, or never ready) not shown on track', `${g.clearFlagged} of ${g.clear}`, 'all', g.clearFlagged === g.clear);
    row('Goal set: recall of "not on track" (tight or not reachable)', f(g.recall, 4), '≥ 0.95', g.recall >= LIMITS.goalRecall);
    row('Goal set: precision of "not reachable"', `${f(g.precision, 4)} (${g.hitNotReachable} of ${g.shownNotReachable})`, '≥ 0.7', g.precision >= LIMITS.goalPrecision);
    row('Goal set: recall of "not reachable"', `${f(g.recallNotReachable, 4)} (${g.hitNotReachable} of ${g.unreachable})`, '≥ 0.7', g.recallNotReachable >= LIMITS.goalRecallNotReachable);
    row('Goal set: clear cases shown "not reachable"', `${g.clearNotReachable} of ${g.clear} = ${f(ratio(g.clearNotReachable, g.clear), 4)}`, '≥ 0.75', ratio(g.clearNotReachable, g.clear) >= LIMITS.goalClearNotReachable);
    row('Goal set: clear cases with finite hours shown "not reachable"', `${g.clearFiniteNotReachable} of ${g.clearFinite} = ${f(ratio(g.clearFiniteNotReachable, g.clearFinite), 4)}`, '≥ 0.95', ratio(g.clearFiniteNotReachable, g.clearFinite) >= LIMITS.goalClearFiniteNotReachable);
    row('Goal set: "tight" share of all goal reads', f(g.tightShare, 4), '≤ 0.45', g.tightShare <= LIMITS.goalTightShare);
    row('Goal set: reachable dates shown "not reachable"', `${g.falseAlarms} of ${g.reachable}`, 'reported', true);
  }
  if (r.book) row('"Book the exam": true pass chance when shown', `${f(r.book.truePass)} (one mock passed: ${f(r.book.mockPass * 100, 0)}%; shown to ${r.book.shown} of ${r.book.learners}, day ${f(r.book.days, 1)})`, '≥ 0.85', r.book.shown > 0 && r.book.truePass >= LIMITS.bookPass);
  if (r.bookBy) {
    const b = r.bookBy,
      one = (x: BookStats & { falseReady: number }) => `shown to ${x.shown} of ${x.learners}, day ${f(x.days, 1)}, true pass ${f(x.truePass)}, false ready ${f(x.falseReady * 100, 1)}%`;
    row('"Book the exam" by rule (report only): D-05 before ruling #9', one(b.d05), 'reported', true);
    row('"Book the exam" by rule (report only): ruling #9 (shipped)', one(b.now), 'reported', true);
    row('"Book the exam" by rule (report only): ruling #9 with condition (c), no rule missed in 2 of the last 5', one(b.repeat), 'reported', true);
  }
  if (r.stressMs) row(`${STRESS_N} answers: ms per call, measured alone`, Object.entries(r.stressMs).map(([k, v]) => `${k} ${f(v, 0)}`).join(', '), `< ${STRESS_LIMIT_MS}`, Object.values(r.stressMs).every((v) => v < STRESS_LIMIT_MS));
  L.push('');
  L.push(`Engine wins per learner: ${f(r.winShare * 100, 0)}%. Cohort goal cases ${r.goal.cases}, truly unreachable ${r.goal.trulyUnreachable}, flagged ${r.goal.flagged}.`);
  L.push(
    `Ranking and calibration (D-57, report only): within-learner AUC ${f(r.aucWithin)} (running accuracy ${f(r.aucRunning)}), calibration slope ${f(r.slope)}, ECE on first answers ${f(r.eceFirst, 4)}, E − true E at days 10 / 20 / 30 ${[10, 20, 30].map((d) => sgn(r.bias[d] ?? NaN)).join(' / ')}.`,
  );
  if (r.unc) L.push(formatUnc('Repeats and uncertainty, gate personas (V2-V4)', r.unc));
  if (r.lapse?.unc) L.push(formatUnc(`Low recall after a lapse, confuser (V2; ECE ${f(r.lapse.ece, 4)}, ECE tracked ${f(r.lapse.eceTracked, 4)}, E MAE d10-30 ${f(r.lapse.maeTruth)}, E − true E d10/20/30 ${[10, 20, 30].map((d) => sgn(r.lapse!.bias[d] ?? NaN)).join(' / ')})`, r.lapse.unc));
  if (r.imported?.length) {
    L.push('');
    L.push(formatImport(r.imported));
    L.push('');
  }
  {
    const ps = [...r.perPersona, ...(r.bar || []), ...(r.guess?.perPersona || []), ...(r.stress?.perPersona || [])];
    L.push(`Mock freshness (mean share of a mock's 30 statements not answered in the 14 days before it, D-56, report only): ${ps.map((p) => `${p.pid} ${f(p.fresh, 2)}`).join(', ')}.`);
  }
  if (r.goalSet) {
    const g = r.goalSet;
    L.push(
      `Goal set: ${g.learners} learners (${g.learnersReady} reach the bar by day ${GOAL_DAYS}), ${g.cases} cases, ${g.unreachable} unreachable, ${g.reachable} reachable. Near the boundary (0.85 to 1.15 of the ready day): ${g.nearBoundary.cases} cases, ${g.nearBoundary.missed} missed, ${g.nearBoundary.falseAlarms} false alarms.`,
    );
    const st = (x: StateCounts) => `on track ${x.onTrack}, tight ${x.tight}, not reachable ${x.notReachable}, of ${x.cases}`,
      gs = (x: GoalStats) => `"not reachable" precision ${f(x.precision)}, recall ${f(x.recallNotReachable)}; tight ${f(x.tightShare * 100, 0)}% of reads, ${f(x.tightUnreachable * 100, 0)}% of tight truly unreachable`;
    L.push(`Goal set by the day the goal is read: ${g.perProbe.map((p) => `day ${p.day}: ${p.cases} reads, ${p.missed} of ${p.unreachable} unreachable on track, recall of "not on track" ${f(p.recall)}, ${gs(p)}`).join('; ')}.`);
    L.push(`Goal set per persona: ${g.perPersona.map((p) => `${p.pid}: ${p.cases} reads, ${p.unreachable} unreachable, ${p.missed} on track, ${gs(p)}`).join('; ')}.`);
    L.push(`Goal set, tight: ${f(g.tightUnreachable * 100, 0)}% of tight dates truly unreachable; clear cases shown tight ${g.clearTight} of ${g.clear}; never-ready learners' dates shown tight ${g.neverReadyTight} of ${g.neverReady}.`);
    L.push(`Goal set, reachable dates: ${st(g.reachableStates)}; at 1.4 × the ready day or later: ${st(g.reachableFarStates)}.`);
    L.push(`Goal set by exam date over the true ready day: ${g.byPosition.map((b) => `${b.band}: ${st(b)}`).join('; ')}.`);
    L.push(`Goal set, the same date read the next day (days ${GOAL_PROBE_DAYS.map((d) => `${d} → ${d + 1}`).join(', ')}): ${g.flips.changed} of ${g.flips.pairs} change state (${f(ratio(g.flips.changed, g.flips.pairs, 0) * 100, 1)}%); tight ↔ not reachable ${g.flips.tightNotReachable}; on track → not on track ${g.flips.fromOnTrack}; not on track → on track ${g.flips.toOnTrack}.`);
  }
  return L.join('\n');
}
