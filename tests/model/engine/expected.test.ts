import { describe, expect, it } from 'vitest';
import { errorDist, expected, expectedErrors, initState, passChance, quotaTable, replay, seededRng } from '../../../src/model/engine';
import { DAY, eb, ev, T0, TZ } from './fixture';

const quota = quotaTable(25);

/** Brute force over a small exam: every outcome of the draws. */
function bruteDist(ps: number[]): number[] {
  const d = new Array(ps.length + 1).fill(0);
  for (let m = 0; m < 1 << ps.length; m++) {
    let pr = 1,
      k = 0;
    ps.forEach((p, j) => {
      if (m & (1 << j)) {
        pr *= p;
        k++;
      } else pr *= 1 - p;
    });
    d[k] += pr;
  }
  return d;
}

describe('expected: E and the Poisson-binomial', () => {
  it('the distribution has 31 entries, sums to 1, and its mean is E (DOUBLE chapters twice)', () => {
    const r = seededRng(4),
      pw = quota.map(() => r() * 0.4),
      d = errorDist(pw, quota);
    expect(d.length).toBe(31);
    expect(d.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 12);
    expect(d.reduce((a, p, k) => a + p * k, 0)).toBeCloseTo(expectedErrors(pw, quota), 10);
  });
  it('matches brute force on a small exam with a double chapter', () => {
    const pw = [0.1, 0.3, 0.25],
      q = [1, 2, 1],
      d = errorDist(pw, q),
      b = bruteDist([0.1, 0.3, 0.3, 0.25]);
    d.forEach((x, k) => expect(x).toBeCloseTo(b[k]!, 12));
    expect(passChance(pw, q, 1)).toBeCloseTo(b[0]! + b[1]!, 12);
  });
  it('pass chance is 1 with no errors possible and falls as P(wrong) rises', () => {
    expect(passChance(quota.map(() => 0), quota)).toBe(1);
    expect(passChance(quota.map(() => 0.2), quota)).toBeLessThan(passChance(quota.map(() => 0.1), quota));
  });
});

describe('expected: range on the engine state', () => {
  it('a new learner: lo ≤ mid ≤ hi, E near 30 × NEW_LEARNER_PWRONG (0.3) floored at the guess', () => {
    const E = eb(),
      st = initState(E),
      r = expected(E, st, { now: T0 }, seededRng(1), 60);
    expect(r.lo).toBeLessThanOrEqual(r.mid);
    expect(r.hi).toBeGreaterThanOrEqual(r.mid);
    expect(r.mid).toBeGreaterThan(3);
    expect(r.mid).toBeLessThan(9);
    expect(r.pw.length).toBe(25);
  });
  it('right answers on every chapter bring E down', () => {
    const E = eb(),
      evs = [];
    let t = T0;
    for (let c = 0; c < 25; c++) for (const i of E.byCh[c]!.slice(0, 6)) evs.push(ev(E.qid[i]!, 1, (t += 30000), 'c'));
    const st0 = initState(E),
      st = replay(E, evs, TZ);
    const e0 = expected(E, st0, { now: t + DAY }, seededRng(2), 20).mid,
      e1 = expected(E, st, { now: t + DAY }, seededRng(2), 20).mid;
    expect(e1).toBeLessThan(e0);
  });
});
