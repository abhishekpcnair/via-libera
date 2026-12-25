// The Stats view (D-72, docs/stories/stats-and-back.md section 5): what getStats() gives the Stats screen.
// Every number is already rounded for the screen: integers, "out of 10" where the spec says so, lo <= mid <= hi.
import type { ReasonCode, TodayStep } from './api';

/** M-07: the mistakes today's plan reviews: the statements of its review steps, done or not. Stats and Mistakes both
 *  read it, so the two say the same number as Today. */
export function plannedReviews(steps: readonly { kind: string; size: number }[]): number {
  return steps.filter((s) => s.kind === 'due').reduce((a, s) => a + s.size, 0);
}

export type HowSure = 'fair' | 'unsure' | 'few';

export interface StatsRange {
  mid: number;
  lo: number;
  hi: number;
}

export interface StatsRule {
  key: string;
  /** the subtopic label (Italian, render with lang="it"); null: the bank has none */
  name: string | null;
  answers: number;
  /** likely right out of 10 in the exam, with its range */
  of10: StatsRange;
  sure: HowSure;
}

export interface StatsChapter {
  chapter: number;
  name: string;
  /** questions in the exam */
  weight: number;
  answers: number;
  of10: StatsRange;
  sure: HowSure;
  /** rules with 3 answers or more, chance wrong first */
  rules: StatsRule[];
  /** rules with fewer than 3 answers, folded into one line */
  fewRules: number;
}

export interface StatsDay {
  day: string;
  /** every answer that day, the check included */
  answers: number;
  minutes: number;
  /** answers outside the check, and how many of them were right */
  answered: number;
  right: number;
}

export interface StatsWeek {
  start: string;
  answered: number;
  right: number;
}

export interface StatsPoint {
  day: string;
  /** expected errors at the end of that study day (today: the value of the day) */
  mid: number;
  /** the range from the daily snapshot; null before the first snapshot */
  lo: number | null;
  hi: number | null;
  /** handed-in mocks of that day */
  mockErrors: number[];
}

export interface StatsPlanRow {
  step: TodayStep;
  reason: ReasonCode;
  /** questions in the exam, for the share reasons */
  weight: number | null;
  /** wrong out of 10 here, for the share reasons */
  miss: number | null;
  /** answers in the step's topic, for explore */
  answersHere: number | null;
  /** mistakes due today, for due */
  dueCount: number | null;
  /** days since the last handed-in mock, for mock; null: no mock yet */
  daysSinceMock: number | null;
  /** the most of the last 5 mocks a repeated rule was missed in, for repeat */
  repeatK: number | null;
}

export interface StatsCalibrationBin {
  /** the group: 4 means "under 5 in 10", else 5 to 9 */
  group: number;
  n: number;
  /** the mean guess and the share right, out of 10, rounded */
  expected: number;
  actual: number;
  /** the same two, unrounded, for the dot's place on the chart only */
  x: number;
  y: number;
}

export interface StatsView {
  /** too few check answers: the page shows one card */
  ready: boolean;
  /** check answers so far (for the "starts after 25" card) */
  checkAnswers: number;
  /** answers that are not in the check and not "Non lo so": the calibration gate counts these */
  answers: number;
  firstEstimate: boolean;
  /** answers the first estimate rests on */
  firstAnswers: number;
  today: { mid: number; lo: number; hi: number; pass: number; passLo: number; passHi: number; passTop: boolean; passBottom: boolean };
  series: StatsPoint[];
  bandSince: string | null;
  days: StatsDay[];
  studyDays28: number;
  medianMinutes: number;
  weeks: StatsWeek[];
  chapters: StatsChapter[];
  /** planned: the mistakes today's plan reviews (M-07); the rest due today is optional extra review */
  mistakes: { open: number; closed: number; dueToday: number; planned: number; days: string[]; dueNext7: number[]; week: number; openSeries: { day: string; open: number }[] };
  mocks: { id: string; day: string; errors: number; expected: number | null }[];
  mocksPassed5: number;
  mocksLast5: number;
  plan: StatsPlanRow[];
  planDone: boolean;
  minutes: number;
  calibration: { bins: StatsCalibrationBin[]; gap: number | null; verdict: 'match' | 'hopeful' | 'careful' | null } | null;
  /** the number of answers the calibration card needs */
  calibrationGate: number;
}
