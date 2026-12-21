// Expected exam errors and pass chance (TECH-DESIGN-BE 4.4).
// E = Σ_c quota_c · mean P(wrong) over ALL bank items of chapter c. The 30 draws follow the quota exactly
// (DOUBLE chapters twice). At the exam the learner must answer, so P(correct) is floored at 0.5 here (D-06).
import { joinRecall, pCorrect, sampleTheta, type Ability, type EngineState, type ItemState } from './ability';
import type { EngineBank } from './priors';
import { clampP, quantile, sigmoid, type Clock, type Qid, type Rng } from './types';

export const EXAM_MAX_ERRORS = 3;
export const GUESS_FLOOR = 0.5;

/** Mean P(wrong) per chapter at the posterior mean (floored guess). */
export function chapterPWrong(eb: EngineBank, a: Ability, items: Map<Qid, ItemState>, clock: Pick<Clock, 'now'>, st?: Pick<EngineState, 'opts'>): number[] {
  const sum = new Array(eb.chapters).fill(0);
  for (let i = 0; i < eb.n; i++) {
    const p = Math.max(GUESS_FLOOR, pCorrect(a, eb, i, items.get(eb.qid[i]!), clock, st && st.opts));
    sum[eb.ch[i]!] += 1 - p;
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

/** E at one joint draw of the skill (point values; item memory joined as at the mean). */
function sampledE(eb: EngineBank, s: Ability, st: EngineState, clock: Pick<Clock, 'now'>): number {
  const sum = new Array(eb.chapters).fill(0);
  for (let i = 0; i < eb.n; i++) {
    const it = st.items.get(eb.qid[i]!),
      d = st.opts.itemDelta && it ? it.delta.mu : 0,
      t = st.opts.readSkill ? eb.trap[i]! : 0;
    let p = clampP(sigmoid(s.g.mu + s.ch[eb.ch[i]!]!.mu + s.sub[eb.key[i]!]!.mu - eb.b0[i]! - d + t * s.read.mu));
    p = joinRecall(p, it, clock.now, st.opts);
    sum[eb.ch[i]!] += 1 - Math.max(GUESS_FLOOR, p);
  }
  return expectedErrors(
    sum.map((x, c) => x / Math.max(1, eb.byCh[c]!.length)),
    eb.quota,
  );
}

export interface ERange {
  mid: number;
  lo: number;
  hi: number;
  pass: number;
  pw: number[];
}
/** E with its 10th–90th percentile over n sampled skills. Computed for Result, Today and Progress only. */
export function expected(eb: EngineBank, st: EngineState, clock: Pick<Clock, 'now'>, rng: Rng, n = 200): ERange {
  const pw = chapterPWrong(eb, st.a, st.items, clock, st),
    mid = expectedErrors(pw, eb.quota);
  const es: number[] = [];
  for (let k = 0; k < n; k++) es.push(sampledE(eb, sampleTheta(st.a, eb, rng), st, clock));
  es.sort((a, b) => a - b);
  return { mid, lo: Math.min(mid, quantile(es, 0.1)), hi: Math.max(mid, quantile(es, 0.9)), pass: passChance(pw, eb.quota), pw };
}

/** E at the posterior mean only (cheap; used for the learning-curve series and the planner). */
export function expectedMid(eb: EngineBank, st: EngineState, now: number): number {
  return expectedErrors(chapterPWrong(eb, st.a, st.items, { now }, st), eb.quota);
}
