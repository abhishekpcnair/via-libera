// Goals that can be reached (TECH-DESIGN-BE 4.6, D-05, D-09).
// Learning curve E(n) = floor + (E0 − floor) · exp(−n / N0): N0 is a simulator default until 5 study days exist,
// then fitted with Theil-Sen on log(E − floor). The bar (targetE) never moves.
import type { DayStat } from './ability';
import { addDay, clamp, daysFrom, quantile, theilSenSlope } from './types';

export const TARGET_E = 1.8;
export const FLOOR_E = 0.5;
/** Answers per e-fold of (E − floor) for a typical learner, from the simulator (novice persona). */
export const N0_DEFAULT = 1400;
export const MIN_STUDY_DAYS = 5;
export const MAX_MINUTES = 120;
export const STUDY_DAY_MS = 60000;
/** Calendar days of the effective-minutes mean (D-09). */
export const EFFECTIVE_WINDOW = 14;

export interface Curve {
  floor: number;
  n0: number;
  /** N0 from the recent study days only: learning slows down (and fast forgetters plateau), so the top of the
   *  hours range uses the slower of the two rates */
  n0Recent: number;
  firstGuess: boolean;
}
/** Study days used for the recent rate. */
export const RECENT_DAYS = 5;
export interface HoursRange {
  lo: number;
  mid: number;
  hi: number;
  firstGuess: boolean;
}
export type GoalStatus =
  | { kind: 'noDate'; lo: string; hi: string }
  | { kind: 'onTrack'; date: string }
  /** Not on track (D-49): `state` says how far off. Both states carry the same options, worked out from the top of the
   *  hours range (D-09). Neither is ever shown or counted as on track. */
  | { kind: 'unreachable'; state: GoalState; date: string; planned: number; effective: number; addMinutes?: number; moveTo: string }
  | { kind: 'past'; date: string };

/** D-49: a date that is not on track is "tight" or "not reachable". */
export type GoalState = 'tight' | 'notReachable';

export function studyDays(days: Record<string, DayStat>): string[] {
  return Object.keys(days)
    .filter((d) => days[d]!.ms >= STUDY_DAY_MS)
    .sort();
}

/** Fit N0 from [answers, E] points (one per study day). Default until 5 study days or a flat/rising series. */
export function learningCurve(series: [number, number][], nStudyDays: number, floor = FLOOR_E): Curve {
  if (nStudyDays < MIN_STUDY_DAYS) return { floor, n0: N0_DEFAULT, n0Recent: N0_DEFAULT, firstGuess: true };
  const pts = series.filter(([, e]) => e > floor + 0.05).map(([n, e]) => [n, Math.log(e - floor)] as [number, number]);
  const fit = (p: [number, number][]): number => {
    const slope = p.length >= 3 ? theilSenSlope(p) : null;
    return slope === null || slope >= -1e-5 ? N0_DEFAULT * 4 : clamp(-1 / slope, N0_DEFAULT / 3, N0_DEFAULT * 4);
  };
  const all = pts.length >= 3 ? fit(pts) : N0_DEFAULT * 1.5,
    recent = pts.length >= 3 ? fit(pts.slice(-RECENT_DAYS)) : all;
  return { floor, n0: all, n0Recent: Math.max(all, recent), firstGuess: false };
}

/** The learner's learning-rate scale for the selection gain: >1 learns faster than the default. */
export const rateScale = (c: Curve): number => clamp(N0_DEFAULT / c.n0, 0.5, 2);

const answersTo = (e: number, target: number, c: Curve, n0: number): number =>
  e <= target ? 0 : n0 * Math.log((e - c.floor) / Math.max(0.05, target - c.floor));

/** Hours of study to bring E down to target. Wide before 5 study days (firstGuess). */
export function hoursNeeded(E: { mid: number; lo: number; hi: number }, curve: Curve, secs: number, targetE = TARGET_E): HoursRange {
  const wLo = curve.firstGuess ? 0.6 : 0.8,
    wHi = curve.firstGuess ? 2.0 : 1.5,
    h = (n: number) => (n * secs) / 3600;
  return {
    lo: h(answersTo(E.lo, targetE, curve, curve.n0 * wLo)),
    mid: h(answersTo(E.mid, targetE, curve, curve.n0)),
    hi: h(answersTo(Math.max(E.hi, E.mid), targetE, curve, Math.max(curve.n0 * wHi, curve.n0Recent))),
    firstGuess: curve.firstGuess,
  };
}

/** D-09: once 5 study days exist, the lower of the setting and the mean over the last 14 calendar days (skipped days 0).
 *  Days before the learner's first answer are not skipped days: the window starts at the first day with an answer,
 *  so a learner who studied 30 minutes on each of their first 5 days is not told they study 11. */
export function effectiveMinutes(days: Record<string, DayStat>, today: string, setting: number): number {
  if (studyDays(days).length < MIN_STUDY_DAYS) return setting;
  const first = Object.keys(days).sort()[0]!,
    span = clamp(daysFrom(first, today), 1, EFFECTIVE_WINDOW);
  let ms = 0;
  for (let k = 1; k <= span; k++) ms += days[addDay(today, -k)]?.ms || 0;
  return Math.max(1, Math.min(setting, ms / span / 60000));
}

export interface GoalInput {
  today: string;
  examDate?: string | null;
  minutes: number;
  effective: number;
  hours: HoursRange;
}
/** Far dates (DEF-07). Past FAR.start days the hours needed get a growing margin, up to FAR.max: a forecast from a
 *  few weeks of answers cannot see a learner who stops improving (fast forgetters, very irregular study), and on the
 *  balanced goal set nearly every date shown on track but missed was a far one. Set on the simulator (tuning seeds
 *  1000 and 5000, goal read on days 14 and 35) for no missed date, also with the hours 8% lower. The price is many
 *  reachable dates shown as unreachable: at that point the answers do not yet tell the two kinds of learner apart. */
export const FAR = { start: 35, per: 40, max: 3 };
export const farMargin = (daysLeft: number): number => Math.min(FAR.max, 1 + Math.max(0, daysLeft - FAR.start) / FAR.per);
/** D-49 (DEF-07): a date that is not on track is "not reachable" when the middle estimate of the hours needs more than
 *  NOT_REACHABLE_K × the time left at the effective minutes (no far margin); every other such date is "tight".
 *  Frozen: chosen on the tuning seeds (bases 1000 and 5000). Any change is tuned there and judged on a new held-out base
 *  named in a DECISIONS entry before the run. */
export const NOT_REACHABLE_K = 1.3;
/** Suggested dates fall on a weekday (ruling #25): the theory exam is held Monday to Friday, so a Saturday or Sunday
 *  moves on to the Monday. UTC calendar days, the same days as addDay. The SME confirms Saturday sessions; until then
 *  Saturday counts as weekend. Only ever moves a date later, so a date that fits still fits. */
export const WEEKEND_DAYS: readonly number[] = [0, 6];
export function nextWeekday(iso: string): string {
  let d = iso;
  for (let k = 0; k < 7 && WEEKEND_DAYS.includes(new Date(d + 'T00:00:00Z').getUTCDay()); k++) d = addDay(d, 1);
  return d;
}
const isIsoDay = (d: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d + 'T00:00:00Z'));
/** A move of the exam date shorter than this is not worth a call to the driving school (w4-r1 SME review, D-50). */
export const MIN_MOVE_DAYS = 7;
/** Reachability is judged on the top of the hours range (with the far-date margin) and the effective minutes.
 *  A date that is not on track is "not reachable" or "tight" (D-49); the on-track test itself is unchanged.
 *  With no date the window ends on the first day that passes that same test, so a date on or after the end of the
 *  window is always shown on track (D-50). One or two options, never zero. The suggested dates (the no-date window
 *  and moveTo) are moved on to a weekday (ruling #25). */
export function planGoal(g: GoalInput): GoalStatus {
  const eff = Number.isFinite(g.effective) ? Math.max(1, g.effective) : 1,
    daysFor = (h: number) => Math.ceil((h * 60) / eff),
    fits = (L: number) => g.hours.hi * 60 * farMargin(L) <= L * eff,
    // the test only gets easier with more days (the margin grows slower than the days and is capped), so the first
    // day that fits is found by walking forward; the margin is capped at FAR.max, so one exists by then
    cap = Math.max(FAR.start + FAR.per * (FAR.max - 1), FAR.max * daysFor(g.hours.hi)) + 1,
    firstFit = (from: number) => {
      let L = Math.max(0, from);
      while (!fits(L) && L < cap) L++;
      return L;
    };
  // a date that cannot be read is no date: the status must never throw into the screen
  if (!g.examDate || !isIsoDay(g.examDate)) {
    const lo = daysFor(g.hours.lo);
    return { kind: 'noDate', lo: nextWeekday(addDay(g.today, lo)), hi: nextWeekday(addDay(g.today, Math.max(lo, firstFit(daysFor(g.hours.hi))))) };
  }
  if (g.examDate < g.today) return { kind: 'past', date: g.examDate };
  const left = daysFrom(g.today, g.examDate);
  if (fits(left)) return { kind: 'onTrack', date: g.examDate };
  // the first later date that fits, and at least a week later
  const move = Math.max(left + MIN_MOVE_DAYS, firstFit(Math.max(left + 1, daysFor(g.hours.hi))));
  // exactly NOT_REACHABLE_K × the time left is tight
  const state: GoalState = g.hours.mid * 60 > NOT_REACHABLE_K * left * eff ? 'notReachable' : 'tight';
  const st: GoalStatus = { kind: 'unreachable', state, date: g.examDate, planned: g.minutes, effective: Math.round(eff), moveTo: nextWeekday(addDay(g.today, move)) };
  if (left > 0) {
    const add = Math.ceil(((g.hours.hi * 60 * farMargin(left)) / left - eff) / 5) * 5;
    if (eff + add <= MAX_MINUTES) st.addMinutes = Math.max(5, add);
  }
  return st;
}

/** Daily target: the 20th percentile of the last 14 active days, never above the budget (0.8 × budget before 5 days),
 *  so about 80% of days are fully achievable. */
export function dailyTarget(dayMinutes: number[], budget: number, secs: number): { answers: number; minutes: number } {
  if (!Number.isFinite(budget) || budget < 0) budget = 0;
  const act = dayMinutes.filter((m) => m >= 1).slice(-14);
  const minutes =
    act.length < MIN_STUDY_DAYS ? 0.8 * budget : Math.min(budget, quantile(act.slice().sort((a, b) => a - b), 0.2));
  const m = Math.max(5, Math.round(minutes));
  return { minutes: m, answers: Math.max(5, Math.round((m * 60) / Math.max(5, secs))) };
}

/** D-05 "Book the exam": E at most 1.8, the top of its range at most 3.0, and the last 3 full mocks, on 3 different
 *  days, each with 2 errors or fewer. mocks: in the order they were taken. */
export const BOOK_MOCK_ERRORS = 2;
export const BOOK_E_HI = 3.0;
export interface BookingMock {
  day: string;
  /** statements drawn: 30 for every mock handed in or timed out; blanks count as errors (D-34) */
  n: number;
  errors: number;
}
/** The mocks that count toward "Book the exam" (D-34, D-55), in the order they were taken: abandoned mocks are left
 *  out, and so is a third mock on one day (ruling #10). The app's M5 and the simulator both call bookTheExam on this list, so the gates test the shipped rule. */
export function bookingMocks(rows: (BookingMock & { abandoned?: boolean })[]): BookingMock[] {
  return countedPerDay(
    rows
      .map((r, k) => ({ r, k }))
      .filter(({ r }) => !r.abandoned)
      .sort((a, b) => (a.r.day < b.r.day ? -1 : a.r.day > b.r.day ? 1 : a.k - b.k))
      .map(({ r }) => r),
  ).map((r) => ({ day: r.day, n: r.n, errors: r.errors }));
}
/** At most this many mocks a day count toward M4 and M5 (ruling #10): a third one that day is scored and debriefed,
 *  but a learner who sits mock after mock until one passes does not book on it. */
export const MOCKS_PER_DAY = 2;
/** The mocks that count, from a list in the order taken: the first MOCKS_PER_DAY of each day. */
export function countedPerDay<T extends { day: string }>(rows: T[]): T[] {
  const per = new Map<string, number>();
  return rows.filter((r) => {
    const n = per.get(r.day) ?? 0;
    per.set(r.day, n + 1);
    return n < MOCKS_PER_DAY;
  });
}
export function bookTheExam(E: { mid: number; hi: number }, mocks: { day: string; n: number; errors: number }[], targetE = TARGET_E): boolean {
  const last3 = mocks.filter((m) => m.n >= 30).slice(-3);
  return (
    last3.length === 3 && last3.every((m) => m.errors <= BOOK_MOCK_ERRORS) && new Set(last3.map((m) => m.day)).size === 3 && E.mid <= targetE && E.hi <= BOOK_E_HI
  );
}
