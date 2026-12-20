/* eslint-disable @typescript-eslint/no-explicit-any */
// Milestones M0–M5 (Baseline → Book the exam), with the same thresholds as the app.
import { EXAM_SECS, subKey, type Bank } from './bank';
import { pct, scoredTests } from './util';

export interface Milestone {
  id: string;
  name: string;
  goal: string;
  done: boolean;
  progress: number;
  detail: string;
}

export function milestones(B: Bank, m: any): Milestone[] {
  const R = m.R,
    C = B.chapters.length,
    rd = m.reading;
  const exams = scoredTests(m.tests)
    .slice()
    .sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.order || 0) - (b.order || 0));
  const last5 = exams.slice(-5),
    last3 = exams.slice(-3);
  const subsOpen = new Set(m.open.filter((it: any) => it.ch >= 0).map((it: any) => subKey(it.ch, it.sub)));
  const chOk = (c: number) => R.rawC[c] >= 20 && R.pc[c] <= (B.quota[c] >= 1.4 ? 0.07 : 0.1);
  const out: Milestone[] = [];
  const add = (id: string, name: string, goal: string, done: boolean, progress: number, detail: string) =>
    out.push({ id, name, goal, done, progress: Math.max(0, Math.min(1, progress)), detail });
  add('M0', 'Baseline', '120 answers spread over the whole programme, so the plan knows where you stand',
    R.raw >= 120, R.raw / 120, R.raw + ' of 120 answers');
  const rOk = rd.tn >= 60 && rd.plainRate !== null && rd.trapRate <= 1.3 * Math.max(rd.plainRate, 0.03);
  const dOk = rd.examN >= 60 && rd.hurtPer30 <= 1; // measured over at least 2 mocks
  add('M1', 'Reading', 'Trap sentences (non, sempre, solo, mai…) cost you no more than plain ones, and in mocks you keep your right answers',
    rOk && dOk, Math.min(1, rd.tn / 60) * (rOk ? 1 : 0.8) * (dOk ? 1 : 0.8),
    (rd.tn
      ? pct(rd.trapRate) + ' wrong on trap sentences vs ' + pct(rd.plainRate || 0) + ' on plain ones · ' + rd.tn + ' of 60 answers'
      : 'no trap sentences answered yet') +
      (rd.examN >= 30
        ? ' · ' + rd.hurtPer30.toFixed(1) + ' right answers changed to wrong per mock'
        : ' · answer changes: take 2 mocks to measure them'));
  const okC = B.chapters.filter((_: any, c: number) => chOk(c)).length;
  add('M2', 'Coverage', 'Every chapter has 20 answers and at most 10% wrong (7% for the two biggest sign chapters)',
    okC === C, okC / C, okC + ' of ' + C + ' chapters there');
  const m3 = m.open.length <= 10 && R.E <= 2.5;
  add('M3', 'Mistakes cleared', '10 or fewer open mistakes, and 2.5 or fewer errors expected',
    m3, 0.5 * Math.min(1, 10 / Math.max(10, m.open.length)) + 0.5 * Math.min(1, Math.max(0, (6 - R.E) / (6 - 2.5))),
    m.open.length + ' open mistakes in ' + subsOpen.size + ' subtopics · ' + R.E.toFixed(1) + ' errors expected');
  const good5 = last5.filter((t) => t.errors <= 3).length,
    mean5 = last5.length ? last5.reduce((a, t) => a + t.errors, 0) / last5.length : null;
  const timeOk = last5.every((t) => t.secs === undefined || t.secs <= EXAM_SECS - 180);
  const m4 = last5.length === 5 && good5 >= 4 && (mean5 as number) <= 2 && timeOk;
  add('M4', 'Mock form', '4 of your last 5 mocks with 3 errors or fewer, 2.0 on average, each finished with 3 minutes to spare',
    m4, last5.length ? (good5 / 4) * 0.6 + (mean5 !== null ? Math.min(1, 2 / Math.max(2, mean5)) * 0.4 : 0) : 0,
    last5.length ? good5 + ' of last ' + last5.length + ' passed · average ' + (mean5 as number).toFixed(1) : 'no mocks yet');
  const three = last3.length === 3 && last3.every((t) => t.errors <= 2) && new Set(last3.map((t) => t.date)).size === 3;
  const m5 = m4 && three && R.E <= 2.0 && R.raw >= 400;
  add('M5', 'Book the exam', '3 mocks in a row with 2 errors or fewer on 3 different days, 2.0 errors expected, 400 answers',
    m5, (three ? 0.4 : (0.4 * last3.filter((t) => t.errors <= 2).length) / 3) + 0.3 * Math.min(1, R.raw / 400) + 0.3 * (R.E <= 2 ? 1 : Math.max(0, (6 - R.E) / 4)),
    last3.filter((t) => t.errors <= 2).length + ' of last 3 mocks at 2 or fewer · ' + R.raw + ' answers');
  return out;
}

export const currentMile = (miles: Milestone[]): Milestone | null => miles.find((x) => !x.done) || null;
