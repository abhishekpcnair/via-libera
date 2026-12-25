import { describe, expect, it } from 'vitest';
import {
  BOOK_RULE, BOOK_RULE_D05, bookFacts, bookingMocks, bookMocksOk, bookTheExam, type BookingMock, repeatedRules,
  ADD_CAP, addDay, addMonths, dailyTarget, EARLY, effectiveMinutes, farMargin, hoursNeeded, learningCurve, margin, MAX_MINUTES, MIN_MOVE_DAYS, minutesToAdd, N0_DEFAULT, nextWeekday, NOT_REACHABLE_K, paceLow, planGoal, seededRng, THEORY_WINDOW_MONTHS, type HoursRange,
} from '../../../src/model/engine';

const H = (lo: number, mid: number, hi: number, firstGuess = false): HoursRange => ({ lo, mid, hi, firstGuess });

describe('goals: learning curve and hours', () => {
  it('uses the simulator default before 5 study days', () => {
    expect(learningCurve([[100, 5]], 4)).toEqual({ floor: 0.5, n0: N0_DEFAULT, n0Recent: N0_DEFAULT, firstGuess: true, early: true });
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
      if (g.kind !== 'unreachable' || g.moveTo === undefined) continue;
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
    expect(g).toEqual({ kind: 'noDate', lo: '2027-01-20', hi: '2027-05-10', reason: 'margin' });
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
    expect(g.moveTo! > g.date).toBe(true);
  });
  it('unreachable over 120 minutes: only the date option, never zero options inside the theory-exam window', () => {
    const g = planGoal({ today: '2027-01-10', examDate: '2027-01-12', minutes: 30, effective: 30, hours: H(10, 12, 20) });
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
          if (g.moveTo !== undefined) expect(g.moveTo > date).toBe(true);
        }
      } else expect(g.kind).toBe('onTrack');
    }
  });
});

describe('goals: three states, tight and not reachable (D-49, DEF-07)', () => {
  const at = (left: number) => new Date(Date.UTC(2027, 0, 10 + left)).toISOString().slice(0, 10);
  const plan = (left: number, eff: number, h: HoursRange) => planGoal({ today: '2027-01-10', examDate: at(left), minutes: eff, effective: eff, hours: h });
  it('k is frozen at 1.2 (D-68)', () => expect(NOT_REACHABLE_K).toBe(1.2));
  it('a date needing more than 1.5 × the available hours is not reachable', () => {
    // 20 days at 30 minutes = 10 hours available; the middle estimate needs 16 (1.6 ×), the top 20
    const g = plan(20, 30, H(12, 16, 20));
    expect(g.kind).toBe('unreachable');
    if (g.kind === 'unreachable') expect(g.state).toBe('notReachable');
  });
  it('a never-ready learner (far more hours than any date in the window holds) is never on track', () => {
    // 1,200 hours at 30 minutes a day: no date within 400 days fits, and every one is not reachable; the first date
    // that fits is years away, past the theory-exam window, so no date is suggested (B-03)
    for (const left of [0, 1, 7, 30, 90, 200, 400]) {
      const g = plan(left, 30, H(500, 800, 1200));
      expect(g.kind).toBe('unreachable');
      if (g.kind === 'unreachable') {
        expect(g.state).toBe('notReachable');
        expect(g.moveTo).toBeUndefined();
      }
    }
  });
  it('the middle estimate above 1.2 × the time left is not reachable; at it or just below it is tight', () => {
    // 10 days at 30 minutes = 300 minutes; 1.2 × = 360 minutes = 6 hours; the top of the range never fits
    const over = plan(10, 30, H(5, 6 + 1 / 60, 12)),
      exact = plan(10, 30, H(5, (NOT_REACHABLE_K * 10 * 30) / 60, 12)),
      under = plan(10, 30, H(5, 6 - 1 / 60, 12)),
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
    expect(Date.parse(g.moveTo!) - Date.parse(g.date)).toBeGreaterThanOrEqual(MIN_MOVE_DAYS * 86400000);
    expect(planGoal({ today: '2027-01-10', examDate: g.moveTo, minutes: 60, effective: 60, hours: H(20, 30, 37.2) }).kind).toBe('onTrack');
  });
  it('property: the move date is at least a week later and passes the on-track test', () => {
    const r = seededRng(51);
    for (let k = 0; k < 2000; k++) {
      const left = Math.floor(r() * 120),
        eff = 1 + Math.floor(r() * 120),
        hi = r() * 100,
        g = plan(left, eff, H(hi / 3, hi / 2, hi));
      if (g.kind !== 'unreachable' || g.moveTo === undefined) continue;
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
    expect(tight.moveTo! > tight.date).toBe(true);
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
  it('property: on track exactly as before; otherwise not reachable iff mid × 60 > k × days left × minutes', () => {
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

describe('goals: DEF-07 early-read margin (D-80, D-81)', () => {
  const today = '2027-02-01';
  const at = (left: number) => addDay(today, left);
  // an exponential series of n study days, so the curve is fitted from 5 days on
  const series = (n: number): [number, number][] => Array.from({ length: n }, (_, k) => [k * 150, 0.5 + 6 * Math.exp((-k * 150) / 1400)]);
  const E = { mid: 4, lo: 3.5, hi: 4.6 };
  it('EARLY is frozen at 20 study days and 1.5', () => expect(EARLY).toEqual({ days: 20, m: 1.5 }));
  it('19 study days: early; 20 study days: not early; first guess: early but no margin', () => {
    expect(learningCurve(series(19), 19).early).toBe(true);
    expect(learningCurve(series(19), 19).firstGuess).toBe(false);
    expect(learningCurve(series(20), 20).early).toBe(false);
    const fg = learningCurve(series(4), 4);
    expect(fg.firstGuess && fg.early).toBe(true);
    expect(hoursNeeded(E, learningCurve(series(19), 19), 25).early).toBe(true);
    expect(hoursNeeded(E, learningCurve(series(20), 20), 25).early).toBe(false);
    // the first guess has its own wide range: the early margin is not added on top
    expect(hoursNeeded(E, fg, 25).early).toBe(false);
  });
  it('the shown hours range does not widen: hours are the same with and without the early flag', () => {
    const c19 = learningCurve(series(19), 19),
      h19 = hoursNeeded(E, c19, 25),
      hLate = hoursNeeded(E, { ...c19, early: false }, 25);
    expect([h19.lo, h19.mid, h19.hi]).toEqual([hLate.lo, hLate.mid, hLate.hi]);
  });
  it('margin(L, early) is the far margin, times EARLY.m on an early read', () => {
    expect(margin(20, false)).toBe(1);
    expect(margin(20, true)).toBe(1.5);
    expect(margin(75, true)).toBeCloseTo(farMargin(75) * 1.5, 12);
    expect(margin(75)).toBe(farMargin(75));
  });
  it('a date on track at 20 study days is not on track at 19 (fits needs the top × 1.5), and the options pass the same test', () => {
    // 30 days at 30 minutes = 15 h; the top of the range 12 h fits plain, not with × 1.5 (18 h)
    const late: HoursRange = { lo: 5, mid: 8, hi: 12, firstGuess: false, early: false },
      early: HoursRange = { ...late, early: true };
    expect(planGoal({ today, examDate: at(30), minutes: 30, effective: 30, hours: late }).kind).toBe('onTrack');
    const g = planGoal({ today, examDate: at(30), minutes: 30, effective: 30, hours: early });
    expect(g.kind).toBe('unreachable');
    if (g.kind !== 'unreachable') return;
    // the middle estimate fits easily: tight (the state reads mid, with no margin)
    expect(g.state).toBe('tight');
    // fits without the early margin: the reason is the few study days, not "the date is far"
    expect(g.reason).toBe('studyDays');
    // 18 h in 30 days is 36 minutes: the option is 40
    expect(g.effective + g.addMinutes!).toBe(40);
    expect(minutesToAdd({ today, minutes: 30, effective: 30, hours: early }, 30)).toBe(10);
    expect(planGoal({ today, examDate: at(30), minutes: 40, effective: 40, hours: early }).kind).toBe('onTrack');
    expect(planGoal({ today, examDate: g.moveTo, minutes: 30, effective: 30, hours: early }).kind).toBe('onTrack');
  });
  it('property: with the early flag, on track iff hi × 60 × margin(left, true) fits; the no-date window end is on track', () => {
    const r = seededRng(807);
    for (let k = 0; k < 2000; k++) {
      const left = 1 + Math.floor(r() * 150),
        eff = 5 + Math.floor(r() * 115),
        hi = r() * 60,
        h: HoursRange = { lo: hi / 3, mid: hi / 2, hi, firstGuess: false, early: true },
        g = planGoal({ today, examDate: at(left), minutes: eff, effective: eff, hours: h });
      expect(g.kind).toBe(hi * 60 * margin(left, true) <= left * eff ? 'onTrack' : 'unreachable');
      const w = planGoal({ today, minutes: eff, effective: eff, hours: h });
      if (w.kind === 'noDate') expect(planGoal({ today, examDate: w.hi, minutes: eff, effective: eff, hours: h }).kind).toBe('onTrack');
    }
  });
  it('a hold from an older version has no early flag: no early margin', () => {
    const h = { lo: 5, mid: 8, hi: 12, firstGuess: false } as HoursRange;
    expect(planGoal({ today, examDate: at(30), minutes: 30, effective: 30, hours: h }).kind).toBe('onTrack');
  });
});

describe('goals: no options from a first guess, no date past the theory-exam window (B-03, D-80)', () => {
  const today = '2027-02-01';
  const at = (left: number) => addDay(today, left);
  it('a first guess that is not on track has no moveTo and no addMinutes, and keeps its state and reason', () => {
    const g = planGoal({ today, examDate: at(20), minutes: 30, effective: 30, hours: { lo: 5, mid: 8, hi: 20, firstGuess: true } });
    expect(g.kind).toBe('unreachable');
    if (g.kind !== 'unreachable') return;
    expect(g.moveTo).toBeUndefined();
    expect(g.addMinutes).toBeUndefined();
    expect(g.state).toBe('tight');
    expect(g.reason).toBe('studyDays');
  });
  it('the same hours once fitted get the options back', () => {
    const g = planGoal({ today, examDate: at(20), minutes: 30, effective: 30, hours: { lo: 5, mid: 8, hi: 20, firstGuess: false } });
    expect(g.kind === 'unreachable' && !!g.moveTo && g.addMinutes !== undefined).toBe(true);
  });
  it('moveTo is never past today + THEORY_WINDOW_MONTHS; past it no date is given', () => {
    expect(THEORY_WINDOW_MONTHS).toBe(6);
    const cap = addMonths(today, THEORY_WINDOW_MONTHS);
    expect(cap).toBe('2027-08-01');
    // 60 h at 20 minutes: 180 plain days, far margin 3 → no fitting date inside 6 months
    const far = planGoal({ today, examDate: at(30), minutes: 20, effective: 20, hours: { lo: 30, mid: 40, hi: 60, firstGuess: false } });
    expect(far.kind === 'unreachable' && far.moveTo === undefined).toBe(true);
    const r = seededRng(303);
    for (let k = 0; k < 2000; k++) {
      const left = 1 + Math.floor(r() * 120),
        eff = 5 + Math.floor(r() * 115),
        hi = r() * 100,
        g = planGoal({ today, examDate: at(left), minutes: eff, effective: eff, hours: { lo: hi / 3, mid: hi / 2, hi, firstGuess: false } });
      if (g.kind === 'unreachable' && g.moveTo !== undefined) expect(g.moveTo <= cap).toBe(true);
    }
  });
  it('addMonths keeps the day, or the last day of a shorter month', () => {
    expect(addMonths('2027-01-31', 1)).toBe('2027-02-28');
    expect(addMonths('2027-08-31', 6)).toBe('2028-02-29');
    expect(addMonths('2027-12-15', 6)).toBe('2028-06-15');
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

describe('booking additions (ruling #9, amends D-05)', () => {
  const E = { mid: 1.2, hi: 2.5 };
  const m = (day: string, errors: number, extra: Partial<BookingMock> = {}): BookingMock => ({ day, n: 30, errors, ...extra });
  it('the last 3 counted mocks must be fresh; a row without the field counts as fresh', () => {
    const ok = [m('2027-03-01', 1), m('2027-03-02', 2), m('2027-03-03', 0)];
    expect(bookTheExam(E, ok)).toBe(true);
    expect(bookTheExam(E, [m('2027-03-01', 1), m('2027-03-02', 2, { fresh: false }), m('2027-03-03', 0)])).toBe(false);
    expect(bookTheExam(E, [m('2027-03-01', 1, { fresh: true }), m('2027-03-02', 2, { fresh: true }), m('2027-03-03', 0, { fresh: true })])).toBe(true);
    // a stale mock before the last 3 does not matter
    expect(bookTheExam(E, [m('2027-02-27', 1, { fresh: false }), ...ok])).toBe(true);
    // the D-05 rule before ruling #9 ignores freshness
    expect(bookTheExam(E, [m('2027-03-01', 1), m('2027-03-02', 2, { fresh: false }), m('2027-03-03', 0)], undefined, BOOK_RULE_D05)).toBe(true);
  });
  it('none of the last 5 full mocks above 5 errors', () => {
    const tail = [m('2027-03-03', 1), m('2027-03-04', 2), m('2027-03-05', 0)];
    expect(bookTheExam(E, [m('2027-03-01', 5), m('2027-03-02', 4), ...tail])).toBe(true);
    expect(bookTheExam(E, [m('2027-03-01', 6), m('2027-03-02', 4), ...tail])).toBe(false);
    // the sixth mock back is out of the window
    expect(bookTheExam(E, [m('2027-02-28', 12), m('2027-03-01', 5), m('2027-03-02', 4), ...tail])).toBe(true);
    expect(bookTheExam(E, [m('2027-03-01', 6), m('2027-03-02', 4), ...tail], undefined, BOOK_RULE_D05)).toBe(true);
    expect(bookFacts([m('2027-03-01', 6), m('2027-03-02', 4), ...tail]).worst5).toBe(6);
  });
  it('a rule missed in 2 of the last 5 is advice only: bookTheExam ignores it unless the rule says so', () => {
    expect(BOOK_RULE.repeat).toBe(false);
    const mocks = [m('2027-03-01', 1, { missedSubs: ['3:1'] }), m('2027-03-02', 2, { missedSubs: ['3:1', '4:0'] }), m('2027-03-03', 0, { missedSubs: [] })];
    expect(bookFacts(mocks).repeated).toEqual(['3:1']);
    expect(bookTheExam(E, mocks)).toBe(true);
    expect(bookTheExam(E, mocks, undefined, { ...BOOK_RULE, repeat: true })).toBe(false);
  });
  it('repeatedRules: 2 of the last 5 that store the field, most often first, each once', () => {
    expect(repeatedRules([['a'], ['a', 'b'], undefined, ['b', 'b'], ['c']])).toEqual(['b', 'a']);
    expect(repeatedRules([['a'], ['x'], ['x'], ['y'], ['z'], ['w']])).toEqual(['x']);
    expect(repeatedRules([['a'], ['b'], ['c'], ['d'], ['e'], ['a']])).toEqual([]);
    expect(repeatedRules([])).toEqual([]);
  });
  it('bookingMocks keeps fresh and missedSubs and drops a third mock on one day', () => {
    const l = bookingMocks([m('2027-03-01', 1, { fresh: false, missedSubs: ['1:0'] }), m('2027-03-01', 2), m('2027-03-01', 0), { ...m('2027-03-02', 9), abandoned: true }]);
    expect(l).toEqual([m('2027-03-01', 1, { fresh: false, missedSubs: ['1:0'] }), m('2027-03-01', 2)]);
  });
  it('power curve: the chance to pass the mock condition falls with the per-statement error rate, and the new rule is never looser than D-05', () => {
    const r = seededRng(9),
      rates = [0.01, 0.02, 0.033, 0.05, 0.067, 0.1, 0.15],
      curve: { p: number; d05: number; now: number }[] = [];
    for (const p of rates) {
      let a = 0,
        b = 0;
      const N = 3000;
      for (let k = 0; k < N; k++) {
        // 5 mocks on 5 days; one in 20 not fresh
        const mocks = Array.from({ length: 5 }, (_, d) => {
          let e = 0;
          for (let j = 0; j < 30; j++) if (r() < p) e++;
          return m(`2027-03-0${d + 1}`, e, { fresh: r() >= 0.05 });
        });
        const f = bookFacts(mocks),
          old = bookMocksOk(f, BOOK_RULE_D05),
          now = bookMocksOk(f, BOOK_RULE);
        if (now) expect(old).toBe(true);
        a += old ? 1 : 0;
        b += now ? 1 : 0;
      }
      curve.push({ p, d05: a / N, now: b / N });
    }
    console.log('booking power curve (P(wrong) per statement: D-05, ruling #9):', curve.map((c) => `${c.p} ${c.d05.toFixed(3)} ${c.now.toFixed(3)}`).join(' | '));
    for (let k = 1; k < curve.length; k++) {
      expect(curve[k]!.d05).toBeLessThanOrEqual(curve[k - 1]!.d05 + 0.02);
      expect(curve[k]!.now).toBeLessThanOrEqual(curve[k - 1]!.now + 0.02);
    }
    // a learner at the bar (1 error a mock on average) still gets through most of the time; a weak one almost never
    expect(curve[2]!.now).toBeGreaterThan(0.5);
    expect(curve[curve.length - 1]!.now).toBeLessThan(0.02);
  });
});

describe('goals: the on-track test reads a lower bound of the pace (D-68, DEF-07)', () => {
  const today = '2027-02-01';
  const daysOf = (mins: number[]) => {
    const d: Record<string, { ms: number; n: number }> = {};
    mins.forEach((m, k) => {
      d[addDay(today, -(mins.length - k))] = { ms: m * 60000, n: m ? 10 : 0 };
    });
    return d;
  };
  it('steady days lose little, uneven days with the same mean lose more; never above the mean, at least 1', () => {
    const steady = daysOf(Array.from({ length: 14 }, (_, k) => (k % 2 ? 28 : 32))),
      uneven = daysOf(Array.from({ length: 14 }, (_, k) => (k % 2 ? 0 : 60)));
    const eS = effectiveMinutes(steady, today, 60),
      eU = effectiveMinutes(uneven, today, 60);
    expect(eS).toBeCloseTo(30, 5);
    expect(eU).toBeCloseTo(30, 5);
    expect(paceLow(steady, today, 60)).toBeGreaterThan(0.95 * eS);
    expect(paceLow(uneven, today, 60)).toBeLessThan(0.8 * eU);
    expect(paceLow(uneven, today, 60)).toBeGreaterThanOrEqual(1);
    // before 5 study days: the setting, as effectiveMinutes
    expect(paceLow(daysOf([30, 30, 30]), today, 45)).toBe(45);
  });
  it('a date on track at the mean pace but not at the lower bound is not on track, with reason "gaps"', () => {
    // 30 days, top of the range 15 h: fits at 30 minutes, not at 25
    const at = (left: number) => addDay(today, left);
    const g = planGoal({ today, examDate: at(30), minutes: 30, effective: 30, paceLow: 25, hours: H(5, 10, 15) });
    expect(g.kind).toBe('unreachable');
    if (g.kind === 'unreachable') expect(g.reason).toBe('gaps');
    expect(planGoal({ today, examDate: at(30), minutes: 30, effective: 30, paceLow: 30, hours: H(5, 10, 15) }).kind).toBe('onTrack');
    // paceLow above the mean is read as the mean
    expect(planGoal({ today, examDate: at(30), minutes: 30, effective: 30, paceLow: 60, hours: H(5, 10, 16) }).kind).toBe('unreachable');
  });
  it('"Study N minutes a day" only up to the learner\'s own minutes + 30 (D-68), and N passes the test', () => {
    const at = (left: number) => addDay(today, left);
    // 20 days, top 15 h: needs 45 minutes a day; at 30 minutes the option is 45 (within +30)
    const g = planGoal({ today, examDate: at(20), minutes: 30, effective: 30, hours: H(5, 10, 15) });
    expect(g.kind === 'unreachable' && g.effective + g.addMinutes! === 45).toBe(true);
    expect(planGoal({ today, examDate: at(20), minutes: 45, effective: 45, hours: H(5, 10, 15) }).kind).toBe('onTrack');
    // 20 days, top 25 h: needs 75 minutes a day, more than 30 + 30: only the date option
    const big = planGoal({ today, examDate: at(20), minutes: 30, effective: 30, hours: H(5, 10, 25) });
    expect(big.kind === 'unreachable' && big.addMinutes === undefined && !!big.moveTo).toBe(true);
    expect(ADD_CAP).toBe(30);
  });
  it('reason: "margin" for a far date the plain hours would fit; "studyDays" before 5 study days (U-04)', () => {
    const at = (left: number) => addDay(today, left);
    // 92 days at 30 minutes = 46 h; the top of the range is 40 h: fits without the far margin (2.4), not with it
    const g = planGoal({ today, examDate: at(92), minutes: 30, effective: 30, hours: H(20, 30, 40) });
    expect(g.kind === 'unreachable' && g.reason === 'margin').toBe(true);
    const w = planGoal({ today, minutes: 30, effective: 30, hours: H(20, 30, 46) });
    expect(w.kind === 'noDate' && w.reason === 'margin').toBe(true);
    const fg = planGoal({ today, examDate: at(10), minutes: 30, effective: 30, hours: { lo: 5, mid: 10, hi: 20, firstGuess: true } });
    expect(fg.kind === 'unreachable' && fg.reason === 'studyDays').toBe(true);
  });
});

