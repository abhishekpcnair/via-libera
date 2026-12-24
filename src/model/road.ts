/* eslint-disable @typescript-eslint/no-explicit-any */
// LEGACY (ruling #24): the ported road of the parent app, kept for the golden tests and the simulator's port only. The
// app's milestone checks are api.ts milestones() `checks`, shown on Progress; nothing in the app reads this file.
// The road to the exam: milestone labels, what each takes with your numbers, and the stops the road draws.
// mileChecks and the helpers are ported as-is; roadStops is the data the app's ExamRoad drew, without the elements.
import { EXAM_SECS, type Bank } from './bank';
import { currentMile, type Milestone } from './milestones';
import { fmtDate, pct, scoredTests } from './util';

export const MILE_SHORT: Record<string, string> = {
  M0: 'Baseline', M1: 'Reading', M2: 'Coverage', M3: 'Mistakes cleared', M4: 'Mock form', M5: 'Book the exam',
};
export const MILE_MEANS: Record<string, string> = {
  M0: 'The plan needs your own answers from every chapter before it can find your weak spots.',
  M1: 'Trap words (non, sempre, solo, mai…) should not cost you more than plain sentences, and in a mock you keep your right answers.',
  M2: 'Every chapter has enough answers to trust its error rate, and few errors.',
  M3: 'Your list of open mistakes is short and your expected exam errors are low.',
  M4: 'Your timed mocks pass, on average and with time to spare.',
  M5: 'The exam rule: three passing mocks in a row, with margin. Then book it.',
};
export const mileNow = (x: Milestone): string => (x.id === 'M1' ? pct(x.progress) + ' of the way' : String(x.detail).split(' · ')[0] as string);
export function mileToGo(x: Milestone, m: any): string {
  if (x.id === 'M0') return Math.max(0, 120 - m.R.raw) + ' answers to go';
  const n = /^(\d+) of (\d+)/.exec(x.detail);
  if (x.id === 'M2' && n) return +(n[2] as string) - +(n[1] as string) + ' chapters to go';
  if (x.id === 'M3') return m.open.length > 10 ? m.open.length - 10 + ' open mistakes to clear' : 'expected errors down to 2.5 (now ' + m.E.toFixed(1) + ')';
  return mileNow(x);
}

export interface MileCheck {
  t: string;
  v: string;
  ok: boolean;
}
/** The conditions of each milestone with your numbers, from the model as it is (the same rules as milestones()). */
export function mileChecks(B: Bank, m: any, id: string): MileCheck[] {
  const R = m.R,
    rd = m.reading,
    C = B.chapters.length;
  const ex = scoredTests(m.tests)
      .slice()
      .sort((a, b) => (a.date || '').localeCompare(b.date || '') || (a.order || 0) - (b.order || 0)),
    l5 = ex.slice(-5),
    l3 = ex.slice(-3);
  const c = (t: string, v: string, ok: any): MileCheck => ({ t, v, ok: !!ok });
  if (id === 'M0') return [c('120 answers of your own (SIDA imports do not count)', R.raw + ' of 120', R.raw >= 120)];
  if (id === 'M1') {
    const pr = rd.plainRate,
      tr = rd.trapRate;
    return [
      c('60 answers on sentences with a trap word', rd.tn + ' of 60', rd.tn >= 60),
      c('Trap sentences wrong no more than 1.3× plain ones', tr === null ? 'none yet' : pct(tr) + ' vs ' + pct(pr || 0) + ' on plain ones',
        rd.tn >= 60 && pr !== null && tr <= 1.3 * Math.max(pr, 0.03)),
      c('Measured over 2 mocks (60 mock answers)', rd.examN + ' of 60', rd.examN >= 60),
      c('At most 1 right answer changed to wrong per mock', rd.examN >= 30 ? rd.hurtPer30.toFixed(1) + ' per mock' : 'take 2 mocks to measure it',
        rd.examN >= 60 && rd.hurtPer30 <= 1),
    ];
  }
  if (id === 'M2') {
    const ok = B.chapters.filter((_: any, i: number) => R.rawC[i] >= 20 && R.pc[i] <= (B.quota[i] >= 1.4 ? 0.07 : 0.1)).length,
      few = B.chapters.filter((_: any, i: number) => R.rawC[i] < 20).length;
    return [
      c('Every chapter: 20 answers and at most 10% wrong (7% for the two biggest sign chapters)', ok + ' of ' + C + ' chapters', ok === C),
      c('Chapters with fewer than 20 answers', few ? few + ' left' : 'none', !few),
    ];
  }
  if (id === 'M3')
    return [c('10 or fewer open mistakes', m.open.length + ' open', m.open.length <= 10), c('2.5 or fewer errors expected', m.E.toFixed(1) + ' now', m.E <= 2.5)];
  const g5 = l5.filter((t) => t.errors <= 3).length,
    mean5 = l5.length ? l5.reduce((a, t) => a + t.errors, 0) / l5.length : null;
  if (id === 'M4')
    return [
      c('5 scored mocks (without English)', l5.length + ' of 5', l5.length === 5),
      c('4 of the last 5 with 3 errors or fewer', g5 + ' of ' + l5.length, l5.length === 5 && g5 >= 4),
      c('2.0 errors or fewer on average', mean5 === null ? 'no mocks yet' : mean5.toFixed(1), mean5 !== null && mean5 <= 2 && l5.length === 5),
      c('Each finished with 3 minutes to spare', l5.every((t) => t.secs === undefined || t.secs <= EXAM_SECS - 180) ? 'yes' : 'not yet',
        l5.length === 5 && l5.every((t) => t.secs === undefined || t.secs <= EXAM_SECS - 180)),
    ];
  const g3 = l3.filter((t) => t.errors <= 2).length,
    days = new Set(l3.map((t) => t.date)).size;
  return [
    c('M4 Mock form reached', m.miles[4].done ? 'yes' : 'not yet', m.miles[4].done),
    c('Last 3 mocks at 2 errors or fewer, on 3 different days', g3 + ' of 3' + (l3.length === 3 && days < 3 ? ' · ' + days + ' days' : ''),
      l3.length === 3 && g3 === 3 && days === 3),
    c('2.0 or fewer errors expected', m.E.toFixed(1) + ' now', m.E <= 2),
    c('400 answers of your own', R.raw + ' of 400', R.raw >= 400),
  ];
}

export function mileAction(m: any, id: string): { kind: string; label: string } {
  if (id === 'M3') return { kind: 'mistakes', label: 'Review your mistakes' };
  if (id === 'M4' || id === 'M5' || (id === 'M1' && m.reading.examN < 60 && m.miles[0].done)) return { kind: 'mock', label: 'Take a timed mock' };
  return { kind: 'round', label: 'Start the next round' };
}

export function examLine(m: any): string {
  const t = m.time;
  if (!t) return '';
  if (t.booked && !t.booked.past) return 'Exam booked ' + fmtDate(t.booked.date);
  if (t.ready) return 'Ready to book the exam';
  return m.R.raw >= 30 ? 'Exam about ' + fmtDate(t.exam) : '';
}

export interface RoadStop {
  id: string;
  name: string;
  short: string;
  km: number;
  state: 'done' | 'now' | 'later';
  /** 0–1: full before the current stop, its progress on it, empty after. */
  fill: number;
  /** The fill as a CSS width, e.g. "27%". */
  width: string;
  /** "You are here · …" on the current stop, else null. */
  pin: string | null;
  ariaLabel: string;
  title: string;
  ariaCurrent: 'step' | undefined;
}
/** The stops of the road to the exam, one per milestone in m.miles, and the caption under it. */
export function roadStops(m: any): { stops: RoadStop[]; current: Milestone | null; currentIndex: number; next: Milestone | null; toGo: string | null; exam: string } {
  const miles: Milestone[] = m.miles,
    cur = currentMile(miles),
    ci = cur ? miles.indexOf(cur) : miles.length,
    nx = cur ? miles[ci + 1] || null : null,
    ex = examLine(m);
  const stops = miles.map((x, i): RoadStop => {
    const st = x.done ? 'done' : i === ci ? 'now' : 'later',
      fill = x.done ? 1 : i === ci ? x.progress : 0;
    const lab = x.id + ' ' + x.name + ': ' + (x.done ? 'reached' : st === 'now' ? 'you are here, ' + mileNow(x) : 'later') + '. Show what it takes';
    return {
      id: x.id, name: x.name, short: MILE_SHORT[x.id] as string, km: i, state: st, fill, width: Math.round(100 * fill) + '%',
      pin: st === 'now' ? 'You are here · ' + mileNow(x) : null, ariaLabel: lab, title: x.id + ' ' + x.name,
      ariaCurrent: st === 'now' ? 'step' : undefined,
    };
  });
  return { stops, current: cur, currentIndex: ci, next: nx, toGo: cur ? mileToGo(cur, m) : null, exam: ex };
}
