import { describe, expect, it } from 'vitest';
import {
  dailyTarget, effectiveMinutes, farMargin, hoursNeeded, learningCurve, MAX_MINUTES, N0_DEFAULT, planGoal, seededRng, type HoursRange,
} from '../../../src/model/engine';

const H = (lo: number, mid: number, hi: number, firstGuess = false): HoursRange => ({ lo, mid, hi, firstGuess });

describe('goals: learning curve and hours', () => {
  it('uses the simulator default before 5 study days', () => {
    expect(learningCurve([[100, 5]], 4)).toEqual({ floor: 0.5, n0: N0_DEFAULT, n0Recent: N0_DEFAULT, firstGuess: true });
  });
  it('fits N0 from an exponential series after 5 study days', () => {
    const n0 = 900,
      s: [number, number][] = [0, 200, 400, 600, 800, 1000].map((n) => [n, 0.5 + 6 * Math.exp(-n / n0)]);
    expect(learningCurve(s, 6).n0).toBeCloseTo(n0, 0);
  });
  it('a plateau after a fast start: the top of the hours range uses the slower recent rate', () => {
    const s: [number, number][] = [
      [60, 10], [160, 8.6], [250, 8.1], [350, 7.6], [450, 7.3], [550, 7], [630, 6.4], [710, 6], [780, 5], [870, 4.9], [940, 4.85],
      [1010, 4.75], [1090, 4.7], [1160, 4.66],
    ];
    const c = learningCurve(s, 14),
      fast = { ...c, n0Recent: c.n0 };
    expect(c.n0Recent).toBeGreaterThan(2 * c.n0);
    const E = { mid: 4.6, lo: 4.2, hi: 5 };
    expect(hoursNeeded(E, c, 25).hi).toBeGreaterThan(hoursNeeded(E, fast, 25).hi);
    expect(hoursNeeded(E, c, 25).mid).toBe(hoursNeeded(E, fast, 25).mid);
  });
  it('hours: 0 at target, more for a higher E, wider before 5 days', () => {
    const c = learningCurve([], 0);
    expect(hoursNeeded({ mid: 1.5, lo: 1.2, hi: 1.7 }, c, 25).mid).toBe(0);
    const a = hoursNeeded({ mid: 4, lo: 3, hi: 5 }, c, 25),
      b = hoursNeeded({ mid: 6, lo: 5, hi: 7 }, c, 25);
    expect(b.mid).toBeGreaterThan(a.mid);
    expect(a.lo).toBeLessThanOrEqual(a.mid);
    expect(a.hi).toBeGreaterThanOrEqual(a.mid);
    expect(a.firstGuess).toBe(true);
  });
});

describe('goals: plan status', () => {
  it('no date: a ready range', () => {
    const g = planGoal({ today: '2027-01-10', minutes: 30, effective: 30, hours: H(5, 10, 20) });
    expect(g).toEqual({ kind: 'noDate', lo: '2027-01-20', hi: '2027-02-19' });
  });
  it('a past date', () => {
    expect(planGoal({ today: '2027-01-10', examDate: '2027-01-01', minutes: 30, effective: 30, hours: H(1, 2, 3) }).kind).toBe('past');
  });
  it('on track when the top of the range fits', () => {
    expect(planGoal({ today: '2027-01-10', examDate: '2027-02-09', minutes: 30, effective: 30, hours: H(5, 10, 15) }).kind).toBe('onTrack');
  });
  it('unreachable: two options, add minutes rounded up to 5, or move the date', () => {
    const g = planGoal({ today: '2027-01-10', examDate: '2027-01-30', minutes: 30, effective: 30, hours: H(5, 10, 20) });
    expect(g.kind).toBe('unreachable');
    if (g.kind !== 'unreachable') return;
    expect(g.addMinutes! % 5).toBe(0);
    expect(((30 + g.addMinutes!) * 20) / 60).toBeGreaterThanOrEqual(20); // the new minutes really fit
    expect(g.moveTo > g.date).toBe(true);
  });
  it('unreachable over 120 minutes: only the date option, never zero options', () => {
    const g = planGoal({ today: '2027-01-10', examDate: '2027-01-12', minutes: 30, effective: 30, hours: H(30, 40, 60) });
    expect(g.kind).toBe('unreachable');
    if (g.kind !== 'unreachable') return;
    expect(g.addMinutes).toBeUndefined();
    expect(g.moveTo).toBeTruthy();
  });
  it('property: a date is never shown reachable when the top of the hours range does not fit', () => {
    const r = seededRng(8);
    for (let k = 0; k < 2000; k++) {
      const left = 1 + Math.floor(r() * 90),
        eff = 5 + Math.floor(r() * 115),
        hi = r() * 80,
        date = new Date(Date.UTC(2027, 0, 10 + left)).toISOString().slice(0, 10);
      const g = planGoal({ today: '2027-01-10', examDate: date, minutes: eff, effective: eff, hours: H(hi / 3, hi / 2, hi) });
      if (hi * 60 * farMargin(left) > left * eff) {
        expect(g.kind).toBe('unreachable');
        if (g.kind === 'unreachable') {
          if (g.addMinutes !== undefined) {
            expect(eff + g.addMinutes).toBeLessThanOrEqual(MAX_MINUTES);
            expect((eff + g.addMinutes) * left).toBeGreaterThanOrEqual(hi * 60 * farMargin(left) - 1e-9);
          }
          expect(g.moveTo > date).toBe(true);
        }
      } else expect(g.kind).toBe('onTrack');
    }
  });
});

describe('goals: effective minutes and daily target', () => {
  it('effective minutes is the setting before 5 study days, then the lower of setting and the 14-day mean', () => {
    const days: Record<string, { ms: number; n: number }> = {};
    expect(effectiveMinutes(days, '2027-01-20', 30)).toBe(30);
    for (let d = 1; d <= 14; d += 2) days[`2027-01-${String(20 - d).padStart(2, '0')}`] = { ms: 20 * 60000, n: 50 };
    // the first answer was 13 days before today, so the mean runs over those 13 days (days before it are not skipped days)
    expect(effectiveMinutes(days, '2027-01-20', 30)).toBeCloseTo((7 * 20) / 13, 6);
    expect(effectiveMinutes(days, '2027-01-20', 5)).toBe(5);
    days['2027-01-02'] = { ms: 30000, n: 2 };
    expect(effectiveMinutes(days, '2027-01-20', 30)).toBeCloseTo((7 * 20) / 14, 6);
  });
  it('daily target is 0.8 × budget before 5 days and never above the budget', () => {
    expect(dailyTarget([], 30, 25).minutes).toBe(24);
    expect(dailyTarget([40, 50, 60, 45, 55, 70], 30, 25).minutes).toBe(30);
  });
  it('property: about 80% of past active days met the target', () => {
    const r = seededRng(4);
    for (let k = 0; k < 200; k++) {
      const act = Array.from({ length: 14 }, () => 5 + r() * 50),
        t = dailyTarget(act, 200, 25).minutes;
      const met = act.filter((m) => m >= t - 0.5).length / act.length;
      expect(met).toBeGreaterThanOrEqual(0.7);
    }
  });
});
