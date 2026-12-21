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
  | { kind: 'unreachable'; date: string; planned: number; effective: number; addMinutes?: number; moveTo: string }
  | { kind: 'past'; date: string };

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
const isIsoDay = (d: string): boolean => /^\d{4}-\d{2}-\d{2}$/.test(d) && Number.isFinite(Date.parse(d + 'T00:00:00Z'));
/** Reachability is judged on the top of the hours range and the effective minutes. One or two options, never zero. */
export function planGoal(g: GoalInput): GoalStatus {
  const eff = Number.isFinite(g.effective) ? Math.max(1, g.effective) : 1,
    daysFor = (h: number) => Math.ceil((h * 60) / eff);
  // a date that cannot be read is no date: the status must never throw into the screen
  if (!g.examDate || !isIsoDay(g.examDate)) return { kind: 'noDate', lo: addDay(g.today, daysFor(g.hours.lo)), hi: addDay(g.today, daysFor(g.hours.hi)) };
  if (g.examDate < g.today) return { kind: 'past', date: g.examDate };
  const left = daysFrom(g.today, g.examDate);
  if (g.hours.hi * 60 <= left * eff) return { kind: 'onTrack', date: g.examDate };
  const st: GoalStatus = {
    kind: 'unreachable', date: g.examDate, planned: g.minutes, effective: Math.round(eff), moveTo: addDay(g.today, Math.max(left + 1, daysFor(g.hours.hi))),
  };
  if (left > 0) {
    const add = Math.ceil(((g.hours.hi * 60) / left - eff) / 5) * 5;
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
