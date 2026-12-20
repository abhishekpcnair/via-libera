/* eslint-disable @typescript-eslint/no-explicit-any */
// Time left, ready range, tentative exam date, and the booked-date check.
import { TARGET_E, type Bank } from './bank';
import { addDays, daysBetween, scoredTests } from './util';

export function nextWeekday(iso: string): string {
  let d = iso;
  while ([0, 6].indexOf(new Date(d + 'T12:00:00').getDay()) > -1) d = addDays(d, 1);
  return d;
}

export function timeLeft(B: Bank, m: any): any {
  const R = m.R,
    pr = m.prefs,
    C = B.chapters.length;
  if (m.miles.every((x: any) => x.done)) return { H: 0, ready: true };
  let A = 0;
  for (let c = 0; c < C; c++) A += Math.max(0, 20 - R.rawC[c]);
  const weak = Object.keys(R.sub).filter((k) => R.sub[k].raw >= 3 && R.sub[k].p >= 0.15).length;
  A += 10 * weak + 3 * m.open.length + m.checks.length + Math.max(0, 120 - R.raw);
  const ex = scoredTests(m.tests)
      .slice()
      .sort((a, b) => (a.date || '').localeCompare(b.date || '')),
    last5 = ex.slice(-5);
  const good = last5.filter((t) => t.errors <= 2).length;
  const mocksNeeded = Math.max(3 - good, m.miles[4].done ? 0 : 5 - last5.filter((t) => t.errors <= 3).length, 1);
  const gapH = Math.max(0, R.E - TARGET_E) * 2; // about 2 hours of weak-spot work per expected error above 1.8
  const H_model = (A * m.secs) / 3600 + mocksNeeded * 0.4 + gapH;
  let H = H_model,
    note = '';
  if (m.trend === 'improving' && m.H_emp !== null) H = Math.min(3 * H_model, Math.max(H_model, m.H_emp));
  if (m.trend === 'flat') {
    H = H_model * 1.5;
    note = 'your expected errors are not falling yet, so this is stretched by half';
  }
  H = Math.max(1, H);
  // own pace only from 3 study days in the last 2 weeks (old imports do not count)
  const planned = m.studyDays.filter((d: string) => d >= addDays(m.today, -13)).length < 3;
  const pace = planned ? +pr.budget || 25 : Math.max(5, m.pace7);
  const dateAt = (hours: number, mins: number) => addDays(m.today, Math.ceil((hours * 60) / mins));
  const lo = dateAt(0.8 * H, pace),
    hi = dateAt(1.5 * H, pace);
  const buffer = +pr.buffer >= 0 ? +pr.buffer : 7;
  const exam = nextWeekday(addDays(hi, buffer));
  const whatIf = [20, 40, 60].map((mins) => ({ mins, exam: nextWeekday(addDays(dateAt(1.5 * H, mins), buffer)) }));
  let booked: any = null;
  if (pr.examDate) {
    const left = daysBetween(m.today, pr.examDate);
    booked =
      left <= 0
        ? { date: pr.examDate, daysLeft: left, past: true }
        : { date: pr.examDate, daysLeft: left, need: (H * 60) / left, ahead: (pace * left) / 60 - H, onTrack: (pace * left) / 60 >= H };
  }
  return { A, weak, gapH, mocksNeeded, H_model, H_emp: m.H_emp, H, lo, hi, exam, whatIf, pace, planned, booked, buffer, note, ready: false };
}
