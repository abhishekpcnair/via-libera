import { describe, expect, it } from 'vitest';
import {
  dailyTarget, effectiveMinutes, farMargin, hoursNeeded, learningCurve, MAX_MINUTES, MIN_MOVE_DAYS, N0_DEFAULT, nextWeekday, NOT_REACHABLE_K, planGoal, seededRng, type HoursRange,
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

describe('goals: suggested dates on weekdays (ruling #25)', () => {
  it('nextWeekday moves Saturday and Sunday on to Monday and keeps a weekday', () => {
    expect(nextWeekday('2027-01-29')).toBe('2027-01-29'); // Friday
    expect(nextWeekday('2027-01-30')).toBe('2027-02-01'); // Saturday
    expect(nextWeekday('2027-01-31')).toBe('2027-02-01'); // Sunday
    expect(nextWeekday('2027-02-01')).toBe('2027-02-01'); // Monday
  });
  it('property: the no-date window and moveTo are weekdays, and moveTo is on track and at least a week later', () => {
    const r = seededRng(25);
    const dow = (d: string) => new Date(d + 'T00:00:00Z').getUTCDay();
    for (let k = 0; k < 2000; k++) {
      const today = new Date(Date.UTC(2027, 0, 1 + Math.floor(r() * 365))).toISOString().slice(0, 10),
        eff = 5 + Math.floor(r() * 115),
        hi = r() * 80,
        h = H(hi / 3, hi / 2, hi),
        w = planGoal({ today, minutes: eff, effective: eff, hours: h });
      if (w.kind !== 'noDate') throw new Error('no-date');
      expect([0, 6]).not.toContain(dow(w.lo));
      expect([0, 6]).not.toContain(dow(w.hi));
      const left = 1 + Math.floor(r() * 60),
        date = new Date(Date.parse(today) + left * 86400000).toISOString().slice(0, 10),
        g = planGoal({ today, examDate: date, minutes: eff, effective: eff, hours: h });
      if (g.kind !== 'unreachable') continue;
      expect([0, 6]).not.toContain(dow(g.moveTo));
      expect(Date.parse(g.moveTo) - Date.parse(date)).toBeGreaterThanOrEqual(MIN_MOVE_DAYS * 86400000);
      expect(planGoal({ today, examDate: g.moveTo, minutes: eff, effective: eff, hours: h }).kind).toBe('onTrack');
    }
  });
});

describe('goals: plan status', () => {
  it('no date: a ready range that ends on the first day the on-track test passes (D-50)', () => {
    // near: 10 hours at 30 minutes is 20 days, inside the plain zone of the margin
    expect(planGoal({ today: '2027-01-10', minutes: 30, effective: 30, hours: H(5, 8, 10) })).toEqual({ kind: 'noDate', lo: '2027-01-20', hi: '2027-02-01' });
    // far: 20 hours at 30 minutes is 40 plain days, but with the far margin the first date that fits is day 120
    const g = planGoal({ today: '2027-01-10', minutes: 30, effective: 30, hours: H(5, 10, 20) });
    expect(g).toEqual({ kind: 'noDate', lo: '2027-01-20', hi: '2027-05-10' });
    if (g.kind !== 'noDate') return;
    expect(planGoal({ today: '2027-01-10', examDate: g.hi, minutes: 30, effective: 30, hours: H(5, 10, 20) }).kind).toBe('onTrack');
    expect(planGoal({ today: '2027-01-10', examDate: '2027-05-09', minutes: 30, effective: 30, hours: H(5, 10, 20) }).kind).toBe('unreachable');
  });
  it('property: the end of the no-date window, entered as the exam date, is on track, and so is every later date (w4-r1 SME B2)', () => {
    const r = seededRng(50);
    const at = (left: number) => new Date(Date.UTC(2027, 0, 10 + left)).toISOString().slice(0, 10);
    for (let k = 0; k < 2000; k++) {
      const eff = 1 + Math.floor(r() * 120),
        hi = r() * 120,
        h = H(hi / 3, hi / 2, hi),
        w = planGoal({ today: '2027-01-10', minutes: eff, effective: eff, hours: h });
      expect(w.kind).toBe('noDate');
      if (w.kind !== 'noDate') continue;
      expect(w.lo <= w.hi).toBe(true);
      expect(planGoal({ today: '2027-01-10', examDate: w.hi, minutes: eff, effective: eff, hours: h }).kind).toBe('onTrack');
      const later = Math.round((Date.parse(w.hi) - Date.parse('2027-01-10')) / 86400000) + 1 + Math.floor(r() * 60);
      expect(planGoal({ today: '2027-01-10', examDate: at(later), minutes: eff, effective: eff, hours: h }).kind).toBe('onTrack');
    }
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

describe('goals: three states, tight and not reachable (D-49, DEF-07)', () => {
  const at = (left: number) => new Date(Date.UTC(2027, 0, 10 + left)).toISOString().slice(0, 10);
  const plan = (left: number, eff: number, h: HoursRange) => planGoal({ today: '2027-01-10', examDate: at(left), minutes: eff, effective: eff, hours: h });
  it('k is frozen at 1.3', () => expect(NOT_REACHABLE_K).toBe(1.3));
  it('a date needing more than 1.5 × the available hours is not reachable', () => {
    // 20 days at 30 minutes = 10 hours available; the middle estimate needs 16 (1.6 ×), the top 20
    const g = plan(20, 30, H(12, 16, 20));
    expect(g.kind).toBe('unreachable');
    if (g.kind === 'unreachable') expect(g.state).toBe('notReachable');
  });
  it('a never-ready learner (far more hours than any date in the window holds) is never on track', () => {
    // 1,200 hours at 30 minutes a day: no date within 400 days fits, and every one is not reachable
    for (const left of [0, 1, 7, 30, 90, 200, 400]) {
      const g = plan(left, 30, H(500, 800, 1200));
      expect(g.kind).toBe('unreachable');
      if (g.kind === 'unreachable') {
        expect(g.state).toBe('notReachable');
        expect(g.moveTo > g.date).toBe(true);
      }
    }
  });
  it('the middle estimate above 1.3 × the time left is not reachable; at it or just below it is tight', () => {
    // 10 days at 30 minutes = 300 minutes; 1.3 × = 390 minutes = 6.5 hours; the top of the range never fits
    const over = plan(10, 30, H(5, 6.5 + 1 / 60, 12)),
      exact = plan(10, 30, H(5, (NOT_REACHABLE_K * 10 * 30) / 60, 12)),
      under = plan(10, 30, H(5, 6.5 - 1 / 60, 12)),
      low = plan(10, 30, H(1, 2, 12));
    for (const [g, want] of [[over, 'notReachable'], [exact, 'tight'], [under, 'tight'], [low, 'tight']] as const) {
      expect(g.kind).toBe('unreachable');
      if (g.kind === 'unreachable') expect(g.state).toBe(want);
    }
  });
  it('tester case: 66 days at 60 minutes, tight, offers "Study 65 minutes a day" and a move of at least a week (w4-r1 B2)', () => {
    // 66 days, margin 1.775: 37.18 hours fit; the top of the range needs 37.2 (so day 67 fits), the middle 30 (tight)
    const g = plan(66, 60, H(20, 30, 37.2));
    expect(g.kind).toBe('unreachable');
    if (g.kind !== 'unreachable') return;
    expect(g.state).toBe('tight');
    expect(g.effective + g.addMinutes!).toBe(65);
    expect(g.effective + g.addMinutes!).toBeLessThanOrEqual(MAX_MINUTES);
    // the first date that fits is only a few days later; the advice is never a move of under a week
    expect(Date.parse(g.moveTo) - Date.parse(g.date)).toBeGreaterThanOrEqual(MIN_MOVE_DAYS * 86400000);
    expect(planGoal({ today: '2027-01-10', examDate: g.moveTo, minutes: 60, effective: 60, hours: H(20, 30, 37.2) }).kind).toBe('onTrack');
  });
  it('property: the move date is at least a week later and passes the on-track test', () => {
    const r = seededRng(51);
    for (let k = 0; k < 2000; k++) {
      const left = Math.floor(r() * 120),
        eff = 1 + Math.floor(r() * 120),
        hi = r() * 100,
        g = plan(left, eff, H(hi / 3, hi / 2, hi));
      if (g.kind !== 'unreachable') continue;
      expect(Date.parse(g.moveTo) - Date.parse(g.date)).toBeGreaterThanOrEqual(MIN_MOVE_DAYS * 86400000);
      expect(planGoal({ today: '2027-01-10', examDate: g.moveTo, minutes: eff, effective: eff, hours: H(hi / 3, hi / 2, hi) }).kind).toBe('onTrack');
    }
  });
  it('tight and not reachable carry the same options from the top of the hours range, never zero', () => {
    const tight = plan(20, 30, H(5, 8, 20)),
      not = plan(20, 30, H(5, 16, 20));
    expect(tight.kind === 'unreachable' && not.kind === 'unreachable').toBe(true);
    if (tight.kind !== 'unreachable' || not.kind !== 'unreachable') return;
    expect(tight.state).toBe('tight');
    expect(not.state).toBe('notReachable');
    expect(tight.addMinutes).toBe(not.addMinutes);
    expect(tight.moveTo).toBe(not.moveTo);
    expect(tight.moveTo > tight.date).toBe(true);
    // over 120 minutes: only the date option
    const far = plan(2, 30, H(10, 12, 20));
    expect(far.kind === 'unreachable' && far.addMinutes === undefined && !!far.moveTo).toBe(true);
  });
  it('the on-track boundary is unchanged: the top of the range with the far margin fits, or the date is not on track', () => {
    // near date: 30 days at 30 minutes = 15 hours, exactly the top of the range
    expect(plan(30, 30, H(5, 10, 15)).kind).toBe('onTrack');
    expect(plan(30, 30, H(5, 10, 15 + 1 / 60)).kind).toBe('unreachable');
    // far date: 75 days, margin 2; 75 × 30 minutes = 37.5 hours, so the top may be 18.75
    expect(farMargin(75)).toBe(2);
    expect(plan(75, 30, H(5, 10, 18.75)).kind).toBe('onTrack');
    const g = plan(75, 30, H(5, 10, 18.75 + 1 / 60));
    expect(g.kind).toBe('unreachable');
    // the middle estimate fits easily, so this far date is tight, never on track
    if (g.kind === 'unreachable') expect(g.state).toBe('tight');
  });
  it('property: on track exactly as before; otherwise not reachable iff mid × 60 > 1.3 × days left × minutes', () => {
    const r = seededRng(49);
    for (let k = 0; k < 3000; k++) {
      const left = Math.floor(r() * 120),
        eff = 1 + Math.floor(r() * 120),
        hi = r() * 100,
        mid = hi * r(),
        g = plan(left, eff, H(mid / 2, mid, hi));
      if (hi * 60 * farMargin(left) <= left * eff) expect(g.kind).toBe('onTrack');
      else {
        expect(g.kind).toBe('unreachable');
        if (g.kind === 'unreachable') expect(g.state).toBe(mid * 60 > NOT_REACHABLE_K * left * eff ? 'notReachable' : 'tight');
      }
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
