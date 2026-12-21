/* eslint-disable @typescript-eslint/no-explicit-any */
// Simulated learners (TECH-DESIGN-BE section 8) for the v0.2 engine gates. The truth is hidden from the engine and
// is deliberately not the engine's own model: a 0.5 guessing floor on true/false, item b* = b0 + N(0, 0.5),
// power-law forgetting of item knowledge (not the FSRS curve), slow decay of subtopic skill, reading slips on trap
// words, lognormal answer times, skipped days. The check counts toward day one.
import {
  applyEvent, createEngine, drawExam, expected, expectedMid, nextCheckItem, normal, pCorrect, seededRng,
  dayOf, DAY_MS, type Engine, type EngineOpts, type EngineState, type Ev, type GoalStatus, type Priors, type Rng,
  DEFAULT_OPTS,
} from '../../src/model/engine';
import { buildModel } from '../../src/model/model';
import { examDraw } from '../../src/model/draw';
import { todayPlan } from '../../src/model/plan';

export type PersonaId = 'novice' | 'weakReader' | 'weakSigns' | 'fastForgetter';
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
}
export const PERSONAS: Record<PersonaId, Persona> = {
  novice: { id: 'novice', g: -0.5, slip: 0.06, dk: 0.4, learn: 1, tau: 3, d: 0.5, subDecay: 0.004, signs: 0, minutes: 30, skip: 0.15, secs: 22 },
  weakReader: { id: 'weakReader', g: -0.3, slip: 0.25, dk: 0.3, learn: 0.9, tau: 3, d: 0.5, subDecay: 0.004, signs: 0, minutes: 30, skip: 0.15, secs: 30 },
  weakSigns: { id: 'weakSigns', g: 0.0, slip: 0.06, dk: 0.3, learn: 1, tau: 3, d: 0.5, subDecay: 0.004, signs: -1.2, minutes: 30, skip: 0.15, secs: 22 },
  fastForgetter: { id: 'fastForgetter', g: -0.4, slip: 0.08, dk: 0.4, learn: 1, tau: 1, d: 0.9, subDecay: 0.015, signs: 0, minutes: 30, skip: 0.2, secs: 22 },
};
export const PERSONA_IDS = Object.keys(PERSONAS) as PersonaId[];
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
      ch = Array.from({ length: eb.chapters }, (_, c) => 0.5 * normal(rng) + (SIGN.has(c) ? p.signs : 0)),
      sub = new Map<string, number>();
    for (const k of eb.bySub.keys()) sub.set(k, 0.4 * normal(rng));
    this.th = new Float64Array(eb.n);
    this.bStar = new Float64Array(eb.n);
    for (let i = 0; i < eb.n; i++) {
      this.th[i] = g + ch[eb.ch[i]!]! + sub.get(eb.key[i]!)!;
      this.bStar[i] = eb.b0[i]! + 0.5 * normal(rng);
    }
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
    this.boost.set(i, { a: this.boostAt(i, t) + l * (ok ? 0.5 : 1.4), t });
    this.L.set(k, (this.L.get(k) || 0) + l * 0.25 * (0.5 + gap));
    // a little transfer to the rest of the chapter
    for (const k2 of eb.subsOf[eb.ch[i]!]!) if (k2 !== k) this.L.set(k2, (this.L.get(k2) || 0) + l * 0.01);
  }
  endDay(): void {
    for (const [k, v] of this.L) this.L.set(k, v * (1 - this.p.subDecay));
  }
  trueE(t: number): number {
    const eb = this.w.engine.eb,
      s = new Array(eb.chapters).fill(0);
    for (let i = 0; i < eb.n; i++) s[eb.ch[i]!] += 1 - this.pCorrect(i, t);
    return s.reduce((a, x, c) => a + (eb.quota[c]! * x) / eb.byCh[c]!.length, 0);
  }
  /** Mean errors over n simulated mocks at time t (no learning). */
  mockErrors(t: number, rng: Rng, n = 20): number {
    const eb = this.w.engine.eb;
    let e = 0;
    for (let k = 0; k < n; k++) for (const q of drawExam(eb, rng)) e += rng() < this.pCorrect(eb.idx.get(q)!, t) ? 0 : 1;
    return e / n;
  }
}

export interface Pred {
  p: number;
  y: number;
  tracked: boolean;
  /** the learner's running accuracy before this answer (baseline) */
  base?: number;
  first?: boolean;
  mode?: string;
}
export interface RunResult {
  seed: number;
  persona: PersonaId;
  policy: 'engine' | 'legacy';
  minutes: number;
  answers: number;
  trueE: number;
  preds: Pred[];
  checkpoints: { day: number; E: number; lo: number; hi: number; mock: number; trueE: number }[];
  goal?: { status: GoalStatus; examDay: number; trueEAtExam: number; hoursHi: number; availH: number };
  modes?: Record<string, number>;
  chapters?: number[];
  debug?: { st: EngineState; truth: Truth };
}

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
  checkpoints?: number[];
  noChecks?: boolean;
  debug?: boolean;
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
    cps = new Set(ro.checkpoints ?? [10, 20, 30]),
    horizon = ro.days ?? 30;
  const st: EngineState = eng.replay([], CLOCK_TZ);
  const hook = (s: EngineState, now: number) => expectedMid(eb, s, now);
  const res: RunResult = { seed, persona, policy: 'engine', minutes: 0, answers: 0, trueE: 0, preds: [], checkpoints: [] };
  let seq = 0,
    usedMs = 0,
    curDay = 0,
    nOk = 0,
    nAll = 0;
  const ask = (q: string, mode: string, t: number, sid: string): number => {
    const i = eb.idx.get(q)!;
    const it = st.items.get(q);
    const pr = pCorrect(st.a, eb, i, it, { now: t }, st.opts);
    const a = truth.answer(i, t, mode, rng);
    if (st.n >= 60) res.preds.push({ p: pr, y: a.ok, tracked: !!(it && it.tracked), base: (nOk + 1) / (nAll + 2), first: !it, mode });
    nOk += a.ok;
    nAll++;
    const ev: Ev = { sid, seq: seq++, qid: q, ok: a.ok, ms: a.ms, changed: a.changed, mode, ts: t, dk: a.dk };
    applyEvent(st, eb, ev, CLOCK_TZ, hook);
    res.modes = res.modes || {};
    res.modes[mode] = (res.modes[mode] || 0) + 1;
    (res.chapters = res.chapters || new Array(eb.chapters).fill(0))[eb.ch[i]!]++;
    if (curDay < horizon) res.answers++; // minutes and answers compare the policies over the same days
    usedMs += a.ms;
    return a.ms + 2000;
  };
  for (let d = 0; d < days; d++) {
    const dayStart = T0 + d * DAY_MS;
    const budgetMs = sched[d]! * 60000;
    let t = dayStart;
    const sid = 's' + d;
    usedMs = 0;
    curDay = d;
    if (d === 0) {
      const asked: string[] = [];
      for (let k = 0; k < 60; k++) {
        const q = nextCheckItem(eb, st.a, asked, rng);
        if (!q) break;
        asked.push(q);
        t += ask(q, 'c', t, 'check');
      }
    }
    let guard = 0;
    while (usedMs < budgetMs && guard++ < 6) {
      const lastE = st.series.length ? st.series[st.series.length - 1]![1] : 6;
      // the plan comes from the facade (engine.plan), the same call the store makes, so the gates test the shipped path
      const plan = eng.plan(st, { minutes: Math.max(10, (budgetMs - usedMs) / 60000), checkState: 'done', mockGap: lastE > 4 ? 7 : lastE > 2.5 ? 3 : 2 }, { now: t, tzOffsetMin: 0 });
      let any = false;
      for (const b of plan.blocks) {
        if (usedMs >= budgetMs) break;
        if (b.exam && budgetMs - usedMs < 20 * 60000) continue;
        for (const q of b.items) {
          if (!b.exam && usedMs >= budgetMs) break;
          t += ask(q, b.mode, t, b.exam ? 'mock' + d : sid);
          any = true;
        }
      }
      if (!any) break;
    }
    if (d < horizon) res.minutes += usedMs / 60000;
    truth.endDay();
    const end = dayStart + DAY_MS - 3600000;
    if (cps.has(d + 1) && !ro.noChecks) {
      const E = expected(eb, st, { now: end }, seededRng(seed + d));
      res.checkpoints.push({ day: d + 1, E: E.mid, lo: E.lo, hi: E.hi, mock: truth.mockErrors(end, seededRng(seed * 13 + d)), trueE: truth.trueE(end) });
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
export function logLoss(preds: Pred[]): number {
  return preds.reduce((a, x) => a - Math.log(x.y ? Math.max(1e-6, x.p) : Math.max(1e-6, 1 - x.p)), 0) / Math.max(1, preds.length);
}
export const mean = (xs: number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

export function makeWorld(bank: any, priors: Priors, indexBank: (b: any, n: any) => any, opts: EngineOpts = DEFAULT_OPTS): World {
  return { bank, priors, engine: createEngine(bank, priors, opts), legacyB: indexBank(bank, { words: [] }) };
}

/** Learner seeds: persona p, learner k. Held-out seeds (the Tester's) start at 1e6. */
export const learnerSeed = (pi: number, k: number, base = 1000): number => base + pi * 10007 + k * 101;

// ---------- cohorts and the gate report ----------
export interface CohortRow {
  pid: PersonaId;
  seed: number;
  en: RunResult;
  lg: RunResult;
}
export function runCohort(w: World, o: { n: number; days?: number; base?: number; personas?: PersonaId[]; progress?: (pid: string) => void }): CohortRow[] {
  const rows: CohortRow[] = [];
  (o.personas ?? PERSONA_IDS).forEach((pid) => {
    const pi = PERSONA_IDS.indexOf(pid);
    for (let k = 0; k < o.n; k++) {
      const seed = learnerSeed(pi, k, o.base ?? 1000),
        examIn = 7 + (seed % 39);
      const en = runEngine(w, seed, pid, { days: o.days ?? 30, goal: { goalDay: 14, examIn } });
      const lg = runLegacy(w, seed, pid, { days: o.days ?? 30 });
      rows.push({ pid, seed, en, lg });
    }
    if (o.progress) o.progress(pid);
  });
  return rows;
}

export interface GateReport {
  learners: number;
  perPersona: { pid: PersonaId; n: number; engineE: number; legacyE: number; wins: number; ece: number; engineMin: number; legacyMin: number }[];
  engineE: number;
  legacyE: number;
  winShare: number;
  personasBetter: number;
  ece: number;
  eceTracked: number;
  logLoss: number;
  logLossRunning: number;
  maeMock: number;
  maeTruth: number;
  goal: { cases: number; trulyUnreachable: number; shownReachableButUnreachable: number; flagged: number; recall: number; precision: number };
}
export function summarize(rows: CohortRow[]): GateReport {
  const preds = rows.flatMap((r) => r.en.preds);
  const per = PERSONA_IDS.filter((pid) => rows.some((r) => r.pid === pid)).map((pid) => {
    const rs = rows.filter((r) => r.pid === pid);
    return {
      pid, n: rs.length, engineE: mean(rs.map((r) => r.en.trueE)), legacyE: mean(rs.map((r) => r.lg.trueE)),
      wins: rs.filter((r) => r.en.trueE < r.lg.trueE).length / rs.length, ece: ece(rs.flatMap((r) => r.en.preds)),
      engineMin: mean(rs.map((r) => r.en.minutes)), legacyMin: mean(rs.map((r) => r.lg.minutes)),
    };
  });
  const cps = rows.flatMap((r) => r.en.checkpoints);
  const goals = rows.map((r) => r.en.goal).filter((g): g is NonNullable<RunResult['goal']> => !!g);
  const truly = goals.filter((g) => g.trueEAtExam > 1.8),
    flagged = goals.filter((g) => g.status.kind === 'unreachable'),
    tp = truly.filter((g) => g.status.kind === 'unreachable').length;
  return {
    learners: rows.length,
    perPersona: per,
    engineE: mean(rows.map((r) => r.en.trueE)),
    legacyE: mean(rows.map((r) => r.lg.trueE)),
    winShare: rows.filter((r) => r.en.trueE < r.lg.trueE).length / Math.max(1, rows.length),
    personasBetter: per.filter((p) => p.engineE < p.legacyE).length,
    ece: ece(preds),
    eceTracked: ece(preds.filter((p) => p.tracked)),
    logLoss: logLoss(preds),
    logLossRunning: logLoss(preds.map((p) => ({ ...p, p: p.base ?? 0.5 }))),
    maeMock: mean(cps.map((c) => Math.abs(c.E - c.mock))),
    maeTruth: mean(cps.map((c) => Math.abs(c.E - c.trueE))),
    goal: {
      cases: goals.length, trulyUnreachable: truly.length,
      shownReachableButUnreachable: truly.filter((g) => g.status.kind === 'onTrack').length,
      flagged: flagged.length, recall: truly.length ? tp / truly.length : 1, precision: flagged.length ? tp / flagged.length : 1,
    },
  };
}
const f = (x: number, d = 3) => (Number.isFinite(x) ? x.toFixed(d) : 'n/a');
export function formatReport(r: GateReport): string {
  const L: string[] = [];
  L.push(`Learners: ${r.learners} (${r.perPersona.map((p) => p.pid + ' ' + p.n).join(', ')})`);
  L.push('');
  L.push('| Persona | engine true E | legacy true E | engine wins | ECE | minutes engine / legacy |');
  L.push('|---|---|---|---|---|---|');
  for (const p of r.perPersona) L.push(`| ${p.pid} | ${f(p.engineE)} | ${f(p.legacyE)} | ${f(p.wins * 100, 0)}% | ${f(p.ece, 4)} | ${f(p.engineMin, 0)} / ${f(p.legacyMin, 0)} |`);
  L.push('');
  L.push('| Gate | Value | Limit | Result |');
  L.push('|---|---|---|---|');
  const row = (n: string, v: string, lim: string, ok: boolean) => L.push(`| ${n} | ${v} | ${lim} | ${ok ? 'pass' : 'FAIL'} |`);
  row('Engine gain: mean true E (engine vs legacy)', `${f(r.engineE)} vs ${f(r.legacyE)}`, 'lower', r.engineE < r.legacyE);
  row('Engine gain: personas better', `${r.personasBetter} of ${r.perPersona.length}`, 'all but one at most', r.personasBetter >= r.perPersona.length - 1);
  row('Calibration ECE (from answer 61)', f(r.ece, 4), '≤ 0.05', r.ece <= 0.05);
  row('ECE per persona (max)', f(Math.max(...r.perPersona.map((p) => p.ece)), 4), '≤ 0.08', r.perPersona.every((p) => p.ece <= 0.08));
  row('ECE on tracked items', f(r.eceTracked, 4), '≤ 0.08', r.eceTracked <= 0.08);
  row('Log-loss vs running accuracy', `${f(r.logLoss, 4)} vs ${f(r.logLossRunning, 4)}`, 'below', r.logLoss < r.logLossRunning);
  row('E vs mean of 20 mocks, MAE', f(r.maeMock), '≤ 1.5', r.maeMock <= 1.5);
  row('E vs true E, MAE', f(r.maeTruth), '≤ 1.0', r.maeTruth <= 1.0);
  row('Unreachable dates shown reachable', `${r.goal.shownReachableButUnreachable} of ${r.goal.trulyUnreachable}`, '0', r.goal.shownReachableButUnreachable === 0);
  row('Unreachable recall / precision', `${f(r.goal.recall)} / ${f(r.goal.precision)}`, '≥ 0.95 / ≥ 0.7', r.goal.recall >= 0.95 && r.goal.precision >= 0.7);
  L.push(`Engine wins per learner: ${f(r.winShare * 100, 0)}%. Goal cases ${r.goal.cases}, truly unreachable ${r.goal.trulyUnreachable}, flagged ${r.goal.flagged}.`);
  return L.join('\n');
}
