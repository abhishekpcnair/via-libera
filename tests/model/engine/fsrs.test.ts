import { describe, expect, it } from 'vitest';
import {
  FSRS5_DEFAULT, forgetting, grade, intervalFor, recallLoss, refit, retrievability, RETENTION, review, seededRng, type ReviewLog,
} from '../../../src/model/engine';

const DAY = 864e5,
  T = Date.UTC(2027, 0, 4);

describe('fsrs: FSRS-5 formulas', () => {
  it('recall at the interval equals the target retention', () => {
    for (const s of [0.5, 3, 20, 200]) expect(forgetting(intervalFor(s), s)).toBeCloseTo(RETENTION, 9);
  });
  it('a first review starts at the default stabilities w0..w2', () => {
    expect(review(null, 1, { now: T }).s).toBeCloseTo(FSRS5_DEFAULT[0]!, 9);
    expect(review(null, 2, { now: T }).s).toBeCloseTo(FSRS5_DEFAULT[1]!, 9);
    expect(review(null, 3, { now: T }).s).toBeCloseTo(FSRS5_DEFAULT[2]!, 9);
  });
  it('Good after the due date grows stability; Again shrinks it and counts a lapse', () => {
    const m = review(null, 3, { now: T }),
      good = review(m, 3, { now: m.due }),
      again = review(m, 1, { now: m.due });
    expect(good.s).toBeGreaterThan(m.s);
    expect(again.s).toBeLessThan(m.s);
    expect(again.lapses).toBe(1);
    expect(good.due).toBeGreaterThan(m.due);
  });
  it('difficulty stays in [1, 10] under any grade sequence', () => {
    const r = seededRng(3);
    let m = review(null, 3, { now: T }),
      t = T;
    for (let k = 0; k < 200; k++) {
      t += Math.floor(r() * 10 * DAY);
      m = review(m, (1 + Math.floor(r() * 3)) as 1 | 2 | 3, { now: t });
      expect(m.d).toBeGreaterThanOrEqual(1);
      expect(m.d).toBeLessThanOrEqual(10);
      expect(m.due).toBeGreaterThan(t);
    }
  });
  it('retrievability falls with time and a negative clock gap counts as 0', () => {
    const m = review(null, 3, { now: T });
    expect(retrievability(m, { now: T - DAY })).toBe(1);
    expect(retrievability(m, { now: T + 10 * DAY })).toBeLessThan(retrievability(m, { now: T + DAY }));
  });
});

describe('fsrs: grade', () => {
  it('wrong or "Non lo so" is Again, changed is Hard, slow is Hard only once a pace exists', () => {
    expect(grade({ ok: 0, changed: 0, ms: 1 }, { msPerChar: null })).toBe(1);
    expect(grade({ ok: 1, changed: 0, ms: 1, dk: 1 }, { msPerChar: null })).toBe(1);
    expect(grade({ ok: 1, changed: 1, ms: 1 }, { msPerChar: null })).toBe(2);
    expect(grade({ ok: 1, changed: 0, ms: 99999 }, { msPerChar: null }, 100)).toBe(3);
    expect(grade({ ok: 1, changed: 0, ms: 99999 }, { msPerChar: 100 }, 100)).toBe(2);
    expect(grade({ ok: 1, changed: 0, ms: 9000 }, { msPerChar: 100 }, 100)).toBe(3);
  });
});

/** Reviews from a learner who forgets faster than the defaults expect. */
function fastForgetLog(seed: number, items: number): ReviewLog[] {
  const r = seededRng(seed),
    out: ReviewLog[] = [];
  for (let q = 0; q < items; q++) {
    let t = T,
      s = 0.6;
    for (let k = 0; k < 6; k++) {
      const p = Math.pow(1 + (19 / 81) * ((t - T) / DAY) / s, -0.5);
      const ok = k === 0 || r() < p;
      out.push({ qid: 'q' + q, ts: t, g: ok ? 3 : 1 });
      s = ok ? s * 1.8 : Math.max(0.3, s * 0.5);
      t += Math.ceil(1 + r() * 6) * DAY;
    }
  }
  return out;
}

describe('fsrs: on-device refit', () => {
  it('returns the defaults with fewer than 300 predicted reviews', () => {
    expect(refit(fastForgetLog(1, 20))).toEqual(FSRS5_DEFAULT);
  });
  it('does not raise the log-loss and keeps each weight within ±50% of its default', () => {
    const log = fastForgetLog(2, 120),
      w = refit(log);
    expect(recallLoss(log, w).n).toBeGreaterThanOrEqual(300);
    expect(recallLoss(log, w).loss).toBeLessThanOrEqual(recallLoss(log, FSRS5_DEFAULT).loss);
    w.forEach((x, i) => {
      const d = FSRS5_DEFAULT[i]!;
      expect(x).toBeGreaterThanOrEqual(Math.min(d * 0.5, d * 1.5) - 1e-12);
      expect(x).toBeLessThanOrEqual(Math.max(d * 0.5, d * 1.5) + 1e-12);
    });
  });
});
