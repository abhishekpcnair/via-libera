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
  /** fewer than EARLY.days study days (also true for a first guess): the on-track test adds EARLY.m once the curve is
   *  fitted (DEF-07, D-80) */
  early: boolean;
}
/** DEF-07 early-read margin (D-80, D-81): from 5 study days (a fitted curve) and below EARLY.days study days, the
 *  on-track test (planGoal's fits and minutesToAdd) reads the top of the hours range times EARLY.m. A forecast from
 *  two or three weeks of answers cannot see a learner who slows down or starts skipping days: every date shown on
 *  track but missed on held-out bases 3,000,000 and 11,000,000 was a day-14 read. The shown hours range (Result) and
 *  the hours themselves do not change: the margin is on the test, as the far margin is (D-80, M-14). */
export const EARLY = { days: 20, m: 1.5 };
/** Study days used for the recent rate. */
export const RECENT_DAYS = 5;
export interface HoursRange {
  lo: number;
  mid: number;
  hi: number;
  firstGuess: boolean;
  /** a fitted curve below EARLY.days study days: planGoal adds the early margin (D-80). Missing on a goal held from an
   *  older version: no early margin. */
  early?: boolean;
}
export type GoalStatus =
  | { kind: 'noDate'; lo: string; hi: string; reason?: GoalReason }
  | { kind: 'onTrack'; date: string }
  /** Not on track (D-49): `state` says how far off. Both states carry the same options, worked out from the top of the
   *  hours range (D-09). Neither is ever shown or counted as on track. */
  | { kind: 'unreachable'; state: GoalState; date: string; planned: number; effective: number; addMinutes?: number; moveTo?: string; reason?: GoalReason }
  | { kind: 'past'; date: string };
/** U-04 (D-68): the main reason a date is not on track, or a no-date window ends late, for a one-line explanation.
 *  studyDays: fewer than 5 study days, so the range is a first guess and wide; gaps: skipped days or uneven days
 *  bring the pace down (the on-track test reads paceLow); margin: the date is far, and a forecast that far ahead gets
 *  a safety margin (FAR) that the plain hours would not need. Missing: the hours needed are more than the time left. */
export type GoalReason = 'studyDays' | 'gaps' | 'margin';

/** D-49: a date that is not on track is "tight" or "not reachable". */
export type GoalState = 'tight' | 'notReachable';

export function studyDays(days: Record<string, DayStat>): string[] {
  return Object.keys(days)
    .filter((d) => days[d]!.ms >= STUDY_DAY_MS)
    .sort();
}

/** Fit N0 from [answers, E] points (one per study day). Default until 5 study days or a flat/rising series. */
export function learningCurve(series: [number, number][], nStudyDays: number, floor = FLOOR_E): Curve {
  if (nStudyDays < MIN_STUDY_DAYS) return { floor, n0: N0_DEFAULT, n0Recent: N0_DEFAULT, firstGuess: true, early: true };
  const pts = series.filter(([, e]) => e > floor + 0.05).map(([n, e]) => [n, Math.log(e - floor)] as [number, number]);
  const fit = (p: [number, number][]): number => {
    const slope = p.length >= 3 ? theilSenSlope(p) : null;
    return slope === null || slope >= -1e-5 ? N0_DEFAULT * 4 : clamp(-1 / slope, N0_DEFAULT / 3, N0_DEFAULT * 4);
  };
  const all = pts.length >= 3 ? fit(pts) : N0_DEFAULT * 1.5,
    recent = pts.length >= 3 ? fit(pts.slice(-RECENT_DAYS)) : all;
  return { floor, n0: all, n0Recent: Math.max(all, recent), firstGuess: false, early: nStudyDays < EARLY.days };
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
    early: !curve.firstGuess && curve.early,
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

/** DEF-07 re-tune (D-68): the on-track test reads a lower bound of the pace, not its mean. Over the same window as
 *  effectiveMinutes, the mean minus PACE_Z standard errors of the daily minutes (skipped days 0), never above the mean
 *  and at least 1. A learner who studies on some days and not on others has a noisy 14-day mean; read two weeks in, a
 *  run of good days can make a date look on track that the long-run pace does not reach. Steady learners lose little
 *  (about 10%), irregular ones more. Before 5 study days it is the setting, as effectiveMinutes. */
export const PACE_Z = 1;
export function paceLow(days: Record<string, DayStat>, today: string, setting: number): number {
  const eff = effectiveMinutes(days, today, setting);
  if (studyDays(days).length < MIN_STUDY_DAYS) return eff;
  const first = Object.keys(days).sort()[0]!,
    span = clamp(daysFrom(first, today), 1, EFFECTIVE_WINDOW);
  if (span < 2) return eff;
  const m: number[] = [];
  for (let k = 1; k <= span; k++) m.push((days[addDay(today, -k)]?.ms || 0) / 60000);
  const mu = m.reduce((a, x) => a + x, 0) / span;
  if (!(mu > 0)) return eff;
  const sd = Math.sqrt(m.reduce((a, x) => a + (x - mu) ** 2, 0) / (span - 1));
  // the relative error of the mean, applied to the effective minutes (which may be capped by the setting)
  return Math.max(1, eff * Math.max(0, 1 - (PACE_Z * sd) / Math.sqrt(span) / mu));
}

export interface GoalInput {
  today: string;
  examDate?: string | null;
  minutes: number;
  effective: number;
  /** The pace for the on-track test (paceLow); the effective minutes when missing. */
  paceLow?: number;
  hours: HoursRange;
}
/** Far dates (DEF-07). Past FAR.start days the hours needed get a growing margin, up to FAR.max: a forecast from a
 *  few weeks of answers cannot see a learner who stops improving (fast forgetters, very irregular study), and on the
 *  balanced goal set nearly every date shown on track but missed was a far one. Set on the simulator (tuning seeds
 *  1000 and 5000, goal read on days 14 and 35) for no missed date, also with the hours 8% lower. The price is many
 *  reachable dates shown as unreachable: at that point the answers do not yet tell the two kinds of learner apart. */
export const FAR = { start: 35, per: 40, max: 3 };
export const farMargin = (daysLeft: number): number => Math.min(FAR.max, 1 + Math.max(0, daysLeft - FAR.start) / FAR.per);
/** The factor on the top of the hours range in the on-track test (D-80): the far margin, times EARLY.m on an early read. */
export const margin = (daysLeft: number, early?: boolean): number => farMargin(daysLeft) * (early ? EARLY.m : 1);
/** D-49 (DEF-07): a date that is not on track is "not reachable" when the middle estimate of the hours needs more than
 *  NOT_REACHABLE_K × the time left at the effective minutes (no far margin); every other such date is "tight".
 *  Frozen: re-tuned by D-68 from 1.3 to 1.2 on the tuning seeds (bases 1000 and 5000) and judged on held-out base
 *  11,000,000, named in D-68 before its run. Any change is tuned there and judged on a new held-out base named in a
 *  DECISIONS entry before the run. */
export const NOT_REACHABLE_K = 1.2;
/** Suggested dates fall on a weekday (ruling #25): the theory exam is held Monday to Friday, so a Saturday or Sunday
 *  moves on to the Monday. UTC calendar days, the same days as addDay. The SME confirms Saturday sessions; until then
 *  Saturday counts as weekend. Only ever moves a date later, so a date that fits still fits. */
export const WEEKEND_DAYS: readonly number[] = [0, 6];
export function nextWeekday(iso: string): string {
  let d = iso;
  for (let k = 0; k < 7 && WEEKEND_DAYS.includes(new Date(d + 'T00:00:00Z').getUTCDay()); k++) d = addDay(d, 1);
  return d;
}
/** B-03 (D-80, D-81): a suggested exam date is never later than this many months from today. The theory exam must be
 *  passed within 6 months of the licence application, and the application is on or before today, so a date past
 *  today + 6 months is surely outside the learner's window; with no date that fits by then, no date is suggested. The
 *  SME confirms the length in D-81. */
export const THEORY_WINDOW_MONTHS = 6;
/** The same day `months` calendar months later (UTC), on the month's last day when it is shorter. */
export function addMonths(iso: string, months: number): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  const t = new Date(Date.UTC(y, m - 1 + months, 1)),
    last = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate();
  t.setUTCDate(Math.min(d, last));
  return t.toISOString().slice(0, 10);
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
    low = g.paceLow !== undefined && Number.isFinite(g.paceLow) ? Math.max(1, Math.min(eff, g.paceLow)) : eff,
    daysFor = (h: number) => Math.ceil((h * 60) / eff),
    daysLow = (h: number) => Math.ceil((h * 60) / low),
    early = !g.hours.firstGuess && g.hours.early === true,
    fits = (L: number) => g.hours.hi * 60 * margin(L, early) <= L * low,
    // the test only gets easier with more days (the margin grows slower than the days and is capped), so the first
    // day that fits is found by walking forward; the margin is capped at FAR.max × EARLY.m, so one exists by then
    cap = Math.max(FAR.start + FAR.per * (FAR.max - 1), Math.ceil(FAR.max * EARLY.m * daysLow(g.hours.hi))) + 1,
    firstFit = (from: number) => {
      let L = Math.max(0, from);
      while (!fits(L) && L < cap) L++;
      return L;
    };
  // a date that cannot be read is no date: the status must never throw into the screen
  if (!g.examDate || !isIsoDay(g.examDate)) {
    const lo = daysFor(g.hours.lo),
      end = Math.max(lo, firstFit(daysLow(g.hours.hi))),
      plain = daysLow(g.hours.hi),
      // U-04: the window ends late because of the far margin, not the hours (46 h at 30 minutes is about 3 months);
      // on an early read the early margin is part of the plain days, and a window late only because of it is the
      // study-days reason (D-81)
      plainEarly = early ? daysLow(g.hours.hi * EARLY.m) : plain,
      reason: GoalReason | undefined = g.hours.firstGuess
        ? 'studyDays'
        : end > 1.25 * Math.max(lo, plainEarly)
          ? 'margin'
          : early && end > 1.25 * Math.max(lo, plain)
            ? 'studyDays'
            : low < eff * 0.9 || eff < g.minutes
              ? 'gaps'
              : undefined;
    return { kind: 'noDate', lo: nextWeekday(addDay(g.today, lo)), hi: nextWeekday(addDay(g.today, end)), ...(reason ? { reason } : {}) };
  }
  if (g.examDate < g.today) return { kind: 'past', date: g.examDate };
  const left = daysFrom(g.today, g.examDate);
  if (fits(left)) return { kind: 'onTrack', date: g.examDate };
  const reason = goalReason(g, left, eff, low);
  // exactly NOT_REACHABLE_K × the time left is tight
  const state: GoalState = g.hours.mid * 60 > NOT_REACHABLE_K * left * eff ? 'notReachable' : 'tight';
  const st: GoalStatus = { kind: 'unreachable', state, date: g.examDate, planned: g.minutes, effective: Math.round(eff), ...(reason ? { reason } : {}) };
  // B-03 (D-80): a first guess (fewer than 5 study days) gives no options: no date to ask for, no minutes
  if (g.hours.firstGuess) return st;
  // the first later date that fits, and at least a week later; none past the theory-exam window (B-03)
  const move = Math.max(left + MIN_MOVE_DAYS, firstFit(Math.max(left + 1, daysLow(g.hours.hi)))),
    moveTo = nextWeekday(addDay(g.today, move));
  if (moveTo <= addMonths(g.today, THEORY_WINDOW_MONTHS)) st.moveTo = moveTo;
  const add = minutesToAdd(g, left);
  // D-09: "Study N minutes a day" only up to MAX_MINUTES; D-71 (PO): and at most the learner's own minutes + ADD_CAP
  if (add !== null && eff + add <= Math.min(MAX_MINUTES, Math.max(eff, g.minutes) + ADD_CAP)) st.addMinutes = Math.max(5, add);
  return st;
}

/** D-71 (PO, SME to accept): "Study N minutes a day" is offered only when N is at most the learner's own minutes + 30.
 *  A bigger jump is not a plan a learner keeps; "Ask to move your exam" is always there (D-09). */
export const ADD_CAP = 30;
/** Minutes a day to add to the effective minutes so a date `left` days away passes the on-track test, in steps of 5 (the
 *  one calculation behind the card's option and the "Keep my plan" gap, U-02): the top of the hours range with the far
 *  margin, at a pace whose lower bound keeps the learner's own spread (paceLow / effective). Null when no date is left. */
export function minutesToAdd(g: GoalInput, left: number): number | null {
  if (!(left > 0)) return null;
  const eff = Number.isFinite(g.effective) ? Math.max(1, g.effective) : 1,
    low = g.paceLow !== undefined && Number.isFinite(g.paceLow) ? Math.max(1, Math.min(eff, g.paceLow)) : eff;
  const need = ((g.hours.hi * 60 * margin(left, !g.hours.firstGuess && g.hours.early === true)) / left) * (eff / low);
  return Math.ceil((need - eff) / 5) * 5;
}

function goalReason(g: GoalInput, left: number, eff: number, low: number): GoalReason | undefined {
  if (g.hours.firstGuess) return 'studyDays';
  const hi = g.hours.hi * 60,
    early = g.hours.early === true;
  // on track at the mean pace or at the planned minutes: the gaps are what keep it off
  if (hi * margin(left, early) <= left * Math.max(eff, g.minutes)) return 'gaps';
  if (farMargin(left) > 1 && hi <= left * low) return 'margin';
  // on track without the early margin: few study days are what keep it off (D-81)
  if (early && hi * farMargin(left) <= left * low) return 'studyDays';
  return undefined;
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
 *  days, each with 2 errors or fewer. Amended by ruling #9 (SME, D-05 owner): those 3 mocks are fresh, and none of the
 *  last 5 full mocks has more than 5 errors. mocks: in the order they were taken. */
export const BOOK_MOCK_ERRORS = 2;
export const BOOK_E_HI = 3.0;
/** Ruling #9: none of the last BOOK_LAST full mocks has more than BOOK_MAX_ERRORS errors. */
export const BOOK_LAST = 5;
export const BOOK_MAX_ERRORS = 5;
export interface BookingMock {
  day: string;
  /** statements drawn: 30 for every mock handed in or timed out; blanks count as errors (D-34) */
  n: number;
  errors: number;
  /** D-56: at least 70% of its statements unseen in the 14 days before it; a row without it counts as fresh */
  fresh?: boolean;
  /** D-56: the `chapter:subtopic` keys it missed; a row without it says nothing about rules */
  missedSubs?: string[];
}
/** Which parts of the booking rule apply. `fresh` and `max5` are ruling #9 (on); `repeat` is its condition (c), "no
 *  rule missed in 2 of the last 5 mocks", which is advice on M5 until the simulator shows the 0.85 gate still holds
 *  with it (off). D05 is the rule before ruling #9, kept for the simulator's comparison. */
export interface BookRule {
  fresh: boolean;
  max5: boolean;
  repeat: boolean;
}
export const BOOK_RULE: BookRule = { fresh: true, max5: true, repeat: false };
export const BOOK_RULE_D05: BookRule = { fresh: false, max5: false, repeat: false };
/** The mocks that count toward "Book the exam" (D-34, D-55), in the order they were taken: abandoned mocks are left
 *  out, and so is a third mock on one day (ruling #10). The app's M5 and the simulator both call bookTheExam on this
 *  list, so the gates test the shipped rule. */
export function bookingMocks(rows: (BookingMock & { abandoned?: boolean })[]): BookingMock[] {
  return countedPerDay(
    rows
      .map((r, k) => ({ r, k }))
      .filter(({ r }) => !r.abandoned)
      .sort((a, b) => (a.r.day < b.r.day ? -1 : a.r.day > b.r.day ? 1 : a.k - b.k))
      .map(({ r }) => r),
  ).map((r) => ({
    day: r.day, n: r.n, errors: r.errors, ...(r.fresh !== undefined ? { fresh: r.fresh } : {}), ...(r.missedSubs ? { missedSubs: r.missedSubs } : {}),
  }));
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
/** Subtopics missed in at least 2 of the last 5 mocks (ruling #7, #9), from the mocks that store them, most often
 *  missed first, then the newest miss; each `chapter:subtopic` once. */
export function repeatedRules(missed: (string[] | undefined)[], last = 5, min = 2): string[] {
  const rows = missed.filter((m): m is string[] => Array.isArray(m)).slice(-last),
    n = new Map<string, { c: number; at: number }>();
  rows.forEach((m, at) => {
    for (const k of new Set(m)) n.set(k, { c: (n.get(k)?.c ?? 0) + 1, at });
  });
  return [...n.entries()]
    .filter(([, v]) => v.c >= min)
    .sort((a, b) => b[1].c - a[1].c || b[1].at - a[1].at || (a[0] < b[0] ? -1 : 1))
    .map(([k]) => k);
}
/** The parts of the booking rule's mock condition, each with its own numbers (ruling #24). */
export interface BookFacts {
  /** full mocks among the last 3 counted, on how many days, and how many of them have 2 errors or fewer */
  last3: number;
  days3: number;
  good3: number;
  /** of the last 3, how many are fresh */
  fresh3: number;
  /** the most errors in one of the last 5 full mocks (0 with none) */
  worst5: number;
  /** subtopics missed in 2 of the last 5 mocks */
  repeated: string[];
}
export function bookFacts(mocks: BookingMock[]): BookFacts {
  const full = mocks.filter((m) => m.n >= 30),
    last3 = full.slice(-3),
    last5 = full.slice(-BOOK_LAST);
  return {
    last3: last3.length,
    days3: new Set(last3.map((m) => m.day)).size,
    good3: last3.filter((m) => m.errors <= BOOK_MOCK_ERRORS).length,
    fresh3: last3.filter((m) => m.fresh !== false).length,
    worst5: last5.reduce((a, m) => Math.max(a, m.errors), 0),
    repeated: repeatedRules(full.map((m) => m.missedSubs)),
  };
}
/** The mock part of "Book the exam" under a rule. */
export function bookMocksOk(f: BookFacts, rule: BookRule = BOOK_RULE): boolean {
  return (
    f.last3 === 3 && f.good3 === 3 && f.days3 === 3 && (!rule.fresh || f.fresh3 === 3) && (!rule.max5 || f.worst5 <= BOOK_MAX_ERRORS) && (!rule.repeat || f.repeated.length === 0)
  );
}
export function bookTheExam(E: { mid: number; hi: number }, mocks: BookingMock[], targetE = TARGET_E, rule: BookRule = BOOK_RULE): boolean {
  return bookMocksOk(bookFacts(mocks), rule) && E.mid <= targetE && E.hi <= BOOK_E_HI;
}
