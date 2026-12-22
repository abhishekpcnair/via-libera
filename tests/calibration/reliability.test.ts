// Reliability plot bins of P(correct) (TEST-PLAN section 5, DEF-22).
import { describe, expect, it } from 'vitest';
import { reliability, type Pred } from './sim';

const P = (p: number, y: number): Pred => ({ p, y, tracked: false });

describe('reliability bins', () => {
  it('ten equal-width bins; each prediction lands in its bin, p = 1 in the last', () => {
    const b = reliability([P(0, 0), P(0.05, 1), P(0.55, 1), P(0.55, 0), P(0.999, 1), P(1, 1)]);
    expect(b).toHaveLength(10);
    expect(b.map((x) => x.n)).toEqual([2, 0, 0, 0, 0, 2, 0, 0, 0, 2]);
    expect(b[0]!.lo).toBe(0);
    expect(b[9]!.hi).toBe(1);
    expect(b[5]!.meanP).toBeCloseTo(0.55, 12);
    expect(b[5]!.observed).toBe(0.5);
    expect(b[9]!.observed).toBe(1);
  });
  it('an empty bin has no mean (NaN), not 0', () => {
    const b = reliability([P(0.9, 1)], 5);
    expect(b).toHaveLength(5);
    expect(Number.isNaN(b[0]!.meanP)).toBe(true);
    expect(Number.isNaN(b[0]!.observed)).toBe(true);
    expect(b[4]!.n).toBe(1);
  });
  it('a calibrated source gives observed close to predicted in every filled bin', () => {
    let s = 7;
    const r = () => ((s = (s * 1103515245 + 12345) % 2147483648) / 2147483648);
    const preds = Array.from({ length: 40000 }, () => {
      const p = r();
      return P(p, r() < p ? 1 : 0);
    });
    for (const x of reliability(preds)) expect(Math.abs(x.observed - x.meanP)).toBeLessThan(0.03);
  });
});
