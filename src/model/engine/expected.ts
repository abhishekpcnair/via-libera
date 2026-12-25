// Expected exam errors and pass chance (TECH-DESIGN-BE 4.4).
// E = Σ_c quota_c · mean P(wrong) over ALL bank items of chapter c. The 30 draws follow the quota exactly
// (DOUBLE chapters twice). At the exam the learner must answer, so P(correct) is floored at 0.5 here (D-06).
import { DEFAULT_OPTS, guessOn, itemsByIndex, joinRecall, PRIOR, recallScale, sampleTheta, type Ability, type EngineState, type ItemState } from './ability';
import { retrievability } from './fsrs';
import type { EngineBank } from './priors';
import { clampP, pFromKnow, quantile, sigmoid, sigmoidMean, type Clock, type Qid, type Rng } from './types';

export const EXAM_MAX_ERRORS = 3;
export const GUESS_FLOOR = 0.5;

/** Mean P(wrong) per chapter at the posterior mean (floored guess). */
export function chapterPWrong(eb: EngineBank, a: Ability, items: Map<Qid, ItemState>, clock: Pick<Clock, 'now'>, st?: Pick<EngineState, 'opts'>): number[] {
  // pCorrect inlined (no objects per item): replay calls this once per study day, and the stress set has 365 of them
  const sum = new Array(eb.chapters).fill(0),
    opts = (st && st.opts) || DEFAULT_OPTS,
    gm = guessOn(opts),
    rd = opts.readSkill ? a.read : null;
  const at = itemsByIndex(eb, items);
  // by subtopic: every item of a subtopic shares its skill mean and variance, so those are read once
  for (const [key, list] of eb.bySub) {
    const c = eb.ch[list[0]!]!,
      chg = a.ch[c]!,
      sb = a.sub[key],
      m0 = a.g.mu + chg.mu + (sb ? sb.mu : 0),
      v0 = a.g.v + chg.v + (sb ? sb.v : PRIOR.sub);
    let w = 0;
    for (const i of list) {
      const it = at[i],
        t = rd ? eb.trap[i]! : 0;
      let m = m0 - eb.b0[i]! + (rd ? t * rd.mu : 0),
        v = v0 + (rd ? t * rd.v : 0);
      if (opts.itemDelta && it) {
        m -= it.delta.mu;
        v += it.delta.v;
      }
      const k = sigmoidMean(m, v);
      let p = gm ? pFromKnow(k) : clampP(k);
      if (it && it.mem) p = joinRecall(p, it, clock.now, opts, a.rs);
      w += 1 - Math.max(GUESS_FLOOR, p);
    }
    sum[c] += w;
  }
  return sum.map((s, c) => s / Math.max(1, eb.byCh[c]!.length));
}

export function expectedErrors(pw: number[], quota: number[]): number {
  return pw.reduce((a, p, c) => a + (quota[c] || 0) * p, 0);
}

/** Exact Poisson-binomial distribution of errors over the 30 draws (quota_c draws at rate pw_c). */
export function errorDist(pw: number[], quota: number[]): number[] {
  let d: number[] = [1];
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
  return d;
}

export function passChance(pw: number[], quota: number[], max = EXAM_MAX_ERRORS): number {
  return errorDist(pw, quota)
    .slice(0, max + 1)
    .reduce((a, b) => a + b, 0);
}

/** The parts of each item's P(correct) that do not depend on the skill draw: −b0 − δ, the trap flag, and the recall R
 *  of its memory (−1 when it has none). Computed once per expected() call. */
interface Fixed {
  base: Float64Array;
  trap: Float64Array;
  R: Float64Array;
}
function fixedParts(eb: EngineBank, st: EngineState, clock: Pick<Clock, 'now'>): Fixed {
  const f: Fixed = { base: new Float64Array(eb.n), trap: new Float64Array(eb.n), R: new Float64Array(eb.n) };
  for (let i = 0; i < eb.n; i++) {
    const it = st.items.get(eb.qid[i]!);
    f.base[i] = -eb.b0[i]! - (st.opts.itemDelta && it ? it.delta.mu : 0);
    f.trap[i] = st.opts.readSkill ? eb.trap[i]! : 0;
    f.R[i] = it && it.mem && st.opts.recall !== 'none' ? retrievability(it.mem, clock) * recallScale(st.a.rs, it, st.opts) : -1;
  }
  return f;
}
/** Mean P(wrong) per chapter at one joint draw of the skill (point values; item memory joined as at the mean). Same as
 *  linkP and joinRecall per item, written out over the fixed parts. */
function sampledPw(eb: EngineBank, s: Ability, st: EngineState, f: Fixed): number[] {
  const sum = new Array(eb.chapters).fill(0),
    gm = guessOn(st.opts),
    mix = st.opts.recall === 'mix';
  for (let i = 0; i < eb.n; i++) {
    const c = eb.ch[i]!,
      k = sigmoid(s.g.mu + s.ch[c]!.mu + s.sub[eb.key[i]!]!.mu + f.base[i]! + f.trap[i]! * s.read.mu);
    let p = gm ? pFromKnow(k) : clampP(k);
    const R = f.R[i]!;
    if (R >= 0) p = clampP(mix ? R + (1 - R) * p : Math.max(p, 0.5 + 0.5 * R));
    sum[c] += 1 - Math.max(GUESS_FLOOR, p);
  }
  return sum.map((x, c) => x / Math.max(1, eb.byCh[c]!.length));
}

/** Uncertainty switches (V3 of the replay review). passAvg: pass chance averaged over the skill draws instead of read
 *  at the posterior mean. Off (default): the shipped pass. Kept off: in the simulator it moved the mean pass chance
 *  further above the truth and did not lower the Brier score against one mock. */
export const EXPECTED_TUNE = { passAvg: false };

export interface ERange {
  mid: number;
  /** 10th and 90th percentile of E (the mean errors) over the skill draws: the band of the estimate, used by the
   *  booking gate (E.hi) and the hours estimate */
  lo: number;
  hi: number;
  /** P(3 errors or fewer in one exam): averaged over the skill draws (EXPECTED_TUNE.passAvg), else at the mean */
  pass: number;
  /** pass chance at the posterior mean (the value before V3), for comparison */
  passMid: number;
  /** 10th and 90th percentile of the errors of ONE exam: the exam's own spread (Poisson-binomial over the 30 draws)
   *  mixed over the skill draws (V4). Report only (simulator): the Result keeps the range at the mean, which already
   *  covers one mock at about the nominal rate once imported history is in. */
  plo: number;
  phi: number;
  pw: number[];
  /** Stats (D-72): per chapter, the 10th and 90th percentile of P(wrong) over the same samples as lo and hi. */
  pwLo?: number[];
  pwHi?: number[];
  /** Stats (D-72): the 10th and 90th percentile of the pass chance over the same samples. */
  passLo?: number;
  passHi?: number;
}
/** Smallest k with P(errors <= k) >= q in a distribution over 0..30. */
function distQuantile(d: number[], q: number): number {
  let c = 0;
  for (let k = 0; k < d.length; k++) {
    c += d[k]!;
    if (c >= q - 1e-12) return k;
  }
  return d.length - 1;
}
/** E with its 10th–90th percentile over n sampled skills. Computed for Result, Today and Progress only. The per-chapter
 *  and pass-chance ranges (Stats, D-72) read the same draws: no extra sampling, and E, lo and hi are unchanged. The
 *  predictive range of one exam (plo, phi) and the averaged pass chance (V3, V4 of the replay) are simulator
 *  diagnostics only: the shipped pass is read at the mean. */
export function expected(eb: EngineBank, st: EngineState, clock: Pick<Clock, 'now'>, rng: Rng, n = 200): ERange {
  const pw = chapterPWrong(eb, st.a, st.items, clock, st),
    mid = expectedErrors(pw, eb.quota),
    pass = passChance(pw, eb.quota);
  const es: number[] = [],
    ps: number[] = [],
    byCh: number[][] = Array.from({ length: eb.chapters }, () => []),
    f = fixedParts(eb, st, clock),
    mixDist = new Array(eb.quota.reduce((a, b) => a + (b || 0), 0) + 1).fill(0);
  for (let k = 0; k < n; k++) {
    const sp = sampledPw(eb, sampleTheta(st.a, eb, rng), st, f),
      d = errorDist(sp, eb.quota);
    es.push(expectedErrors(sp, eb.quota));
    let pk = 0;
    for (let j = 0; j < d.length; j++) {
      mixDist[j] += d[j]! / n;
      if (j <= EXAM_MAX_ERRORS) pk += d[j]!;
    }
    ps.push(pk);
    sp.forEach((x, c) => byCh[c]!.push(x));
  }
  es.sort((a, b) => a - b);
  ps.sort((a, b) => a - b);
  const q = (xs: number[], at: number, fallback: number) => (xs.length ? quantile(xs.sort((a, b) => a - b), at) : fallback),
    passAvg = mixDist.slice(0, EXAM_MAX_ERRORS + 1).reduce((a, b) => a + b, 0);
  return {
    mid, lo: Math.min(mid, quantile(es, 0.1)), hi: Math.max(mid, quantile(es, 0.9)),
    pass: EXPECTED_TUNE.passAvg ? passAvg : pass, passMid: pass,
    plo: Math.min(Math.round(mid), distQuantile(mixDist, 0.1)), phi: Math.max(Math.round(mid), distQuantile(mixDist, 0.9)), pw,
    pwLo: pw.map((p, c) => Math.min(p, q(byCh[c]!, 0.1, p))),
    pwHi: pw.map((p, c) => Math.max(p, q(byCh[c]!, 0.9, p))),
    passLo: Math.min(pass, ps.length ? quantile(ps, 0.1) : pass),
    passHi: Math.max(pass, ps.length ? quantile(ps, 0.9) : pass),
  };
}

/** E at the posterior mean only (cheap; used for the learning-curve series and the planner). */
export function expectedMid(eb: EngineBank, st: EngineState, now: number): number {
  return expectedErrors(chapterPWrong(eb, st.a, st.items, { now }, st), eb.quota);
}
