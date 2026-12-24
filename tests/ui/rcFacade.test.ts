// @vitest-environment happy-dom
// v0.9 RC facade fixes (G1): the mock debrief's weakest topic (U-05), the mock in progress (U-07), the first-run hint
// index (U-08), the end summaries (U-09) and "Welcome back" after a real date jump (U-10).
import { afterEach, describe, expect, it } from 'vitest';
import { choiceFor, endHarness, freshApi, setNow, type ApiModule } from './apiHarness';

afterEach(endHarness);

const DAY = 864e5;
const T0 = Date.UTC(2027, 2, 1, 9, 0, 0);

let now = T0;
/** Move the clock on (the answers of a session take real time, so the day counts as a study day). */
function tick(ms: number): void {
  now += ms;
  setNow(now);
}
function at(ts: number): void {
  now = ts;
  setNow(ts);
}

/** The whole check, every `wrongEvery`-th statement wrong (0: none); 9 s an answer. */
async function doCheck(m: ApiModule, wrongEvery = 3): Promise<void> {
  const s = await m.api.startSession({ kind: 'check' });
  for (let i = 0; i < 60; i++) {
    const v = m.getSessionView(s.id)!;
    tick(9000);
    await m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(v.items[i]!.qid, !wrongEvery || i % wrongEvery !== 0), ms: 9000 }).saved;
  }
  await m.api.finishSession(s.id, 'done');
}

/** One practice block of today's plan; `right(i)` says which answers are right. */
async function doPractice(m: ApiModule, right: (i: number) => boolean) {
  const today = await m.api.getToday();
  const step = today.steps.find((x) => x.kind === 'practice' || x.kind === 'due')!;
  const s = await m.api.startSession({ kind: 'step', stepId: step.id });
  for (let i = 0; i < s.items.length; i++) {
    tick(20000);
    await m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(s.items[i]!.qid, right(i)), ms: 20000 }).saved;
  }
  return m.api.finishSession(s.id, 'done');
}

describe('mock debrief: weakest topic only when one stands out (U-05)', () => {
  it('weakestOf: 2 or more errors and strictly more than any other topic, else spread', async () => {
    now = T0;
    const m = await freshApi(T0, 'en');
    expect(m.weakestOf(new Map())).toEqual({ weakest: null, spread: false });
    expect(m.weakestOf(new Map([[4, 1]]))).toEqual({ weakest: null, spread: true });
    expect(m.weakestOf(new Map([[4, 2], [5, 2]]))).toEqual({ weakest: null, spread: true });
    expect(m.weakestOf(new Map([[4, 1], [5, 1], [6, 1]]))).toEqual({ weakest: null, spread: true });
    const w = m.weakestOf(new Map([[4, 3], [5, 2]]));
    expect(w.spread).toBe(false);
    expect(w.weakest).toMatchObject({ chapter: 4, errors: 3 });
    expect(m.weakestOf(new Map([[4, 2]])).weakest).toMatchObject({ chapter: 4, errors: 2 });
  });

  it('a handed-in mock with errors spread one per topic names no topic; early is true before "Mock-ready"', async () => {
    now = T0;
    const m = await freshApi(T0, 'en');
    const s = await m.api.startSession({ kind: 'mock' });
    // one wrong answer in each of the first chapters met, the rest right
    const seen = new Set<number>();
    for (let i = 0; i < s.items.length; i++) {
      const it = s.items[i]!;
      const wrong = !seen.has(it.chapter) && seen.size < 3;
      if (wrong) seen.add(it.chapter);
      await m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(it.qid, !wrong), ms: 20000 }).saved;
    }
    const sum = await m.api.finishSession(s.id, 'handIn');
    const d = (await m.getMockDebrief(s.id))!;
    expect(d.errors).toBe(3);
    expect(d.weakest).toBeNull();
    expect(d.spread).toBe(true);
    expect(d.early).toBe(true);
    expect(d.mistakesSaved).toBe(3);
    expect(sum.mistakesSaved).toBe(3);
  }, 60_000);
});

describe('practice end summary (U-09)', () => {
  it('mistakesSaved counts the statements of the block now open in Mistakes', async () => {
    now = T0;
    const m = await freshApi(T0, 'en');
    await doCheck(m);
    at(T0 + DAY);
    const sum = await doPractice(m, (i) => i % 2 === 0);
    const wrong = sum.wrong.length;
    expect(wrong).toBeGreaterThan(0);
    expect(sum.mistakesSaved).toBe(wrong);
  }, 60_000);
});

describe('mock in progress (U-07)', () => {
  it('reports the time left from the deadline, also after the app was closed, and null once time is up', async () => {
    now = T0;
    const m = await freshApi(T0, 'en');
    expect(m.mockInProgress()).toBeNull();
    const s = await m.api.startSession({ kind: 'mock' });
    const a = m.mockInProgress()!;
    expect(a.id).toBe(s.id);
    expect(a.startedAt).toBe(s.startedAt);
    expect(a.remainingSec).toBe(20 * 60);
    // the clock runs on while the app is closed
    at(T0 + 5 * 60_000);
    expect(m.mockInProgress()!.remainingSec).toBe(15 * 60);
    at(T0 + 21 * 60_000);
    expect(m.mockInProgress()).toBeNull();
  }, 60_000);
});

describe('first-run hint index (U-08)', () => {
  it('is stored after each hint, read back after a restart, and the last one sets hintsSeen', async () => {
    now = T0;
    const m = await freshApi(T0, 'en');
    expect(m.api.prefs.get().hintStep).toBe(0);
    await m.saveHintStep(1);
    expect(m.api.prefs.get()).toMatchObject({ hintStep: 1, hintsSeen: false });
    // the same store after a reload: the backup keeps it too
    const text = (await m.api.backup.save()).text;
    const m2 = await freshApi(T0, 'en');
    await m2.api.backup.restore(text);
    expect(m2.api.prefs.get().hintStep).toBe(1);
    await m2.saveHintStep(3);
    expect(m2.api.prefs.get()).toMatchObject({ hintStep: 3, hintsSeen: true });
    await m2.saveHintStep(0);
    expect(m2.api.prefs.get()).toMatchObject({ hintStep: 0, hintsSeen: false });
  }, 60_000);
});

describe('"Welcome back" after a real date jump (U-10)', () => {
  it('is true on the first day after 7 or more idle days, with no mistakes due and no mock in the plan', async () => {
    now = T0;
    const m = await freshApi(T0, 'en');
    // day 1: the check, all right, so nothing is due later
    await doCheck(m, 0);
    at(T0 + DAY);
    await doPractice(m, () => true);
    expect((await m.getTodayExtras()).welcomeBack).toBe(false);
    // 8 days later, a real jump of the system clock
    at(T0 + 9 * DAY);
    const v = await m.api.getToday();
    expect(v.steps.some((s) => s.kind === 'due')).toBe(false);
    expect((await m.getTodayExtras()).welcomeBack).toBe(true);
    // still true after the first block of the day
    await doPractice(m, () => true);
    expect((await m.getTodayExtras()).welcomeBack).toBe(true);
    // and gone the next day
    at(T0 + 10 * DAY);
    expect((await m.getTodayExtras()).welcomeBack).toBe(false);
  }, 60_000);

  it('also when the days before were all short (a fast check, under a minute): they are not idle days', async () => {
    now = T0;
    const m = await freshApi(T0, 'en');
    const s = await m.api.startSession({ kind: 'check' });
    for (let i = 0; i < 30; i++) {
      tick(1000);
      await m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(m.getSessionView(s.id)!.items[i]!.qid, true), ms: 1000 }).saved;
    }
    await m.api.finishSession(s.id, 'done');
    at(T0 + 8 * DAY);
    expect((await m.getTodayExtras()).welcomeBack).toBe(true);
  }, 60_000);

  it('6 idle days is not a long break', async () => {
    now = T0;
    const m = await freshApi(T0, 'en');
    await doCheck(m, 0);
    at(T0 + DAY);
    await doPractice(m, () => true);
    at(T0 + 7 * DAY);
    expect((await m.getTodayExtras()).welcomeBack).toBe(false);
  }, 60_000);
});

describe('"Book the exam" rule text (U-12)', () => {
  it('BOOK_RULE_TEXT carries the numbers bookTheExam reads: a run at the limit books, one error more does not', async () => {
    const { BOOK_RULE_TEXT: R } = await import('../../src/app/booking');
    const { bookTheExam } = await import('../../src/model/engine');
    expect(R).toMatchObject({ mocks: 3, maxErrors: 2, days: 3, lastN: 5, worstMax: 5, eMax: 1.8, eHiMax: 3, perDay: 2, fresh: true, repeatAdvice: true });
    const E = { mid: R.eMax, hi: R.eHiMax };
    const run = (errors: number, worst = 0) => [
      { day: '2027-03-01', n: 30, errors: worst, fresh: true },
      ...[2, 3, 4].map((d) => ({ day: `2027-03-0${d}`, n: 30, errors, fresh: true })),
    ];
    expect(bookTheExam(E, run(R.maxErrors))).toBe(true);
    expect(bookTheExam(E, run(R.maxErrors + 1))).toBe(false);
    expect(bookTheExam(E, run(R.maxErrors, R.worstMax))).toBe(true);
    expect(bookTheExam(E, run(R.maxErrors, R.worstMax + 1))).toBe(false);
    expect(bookTheExam({ mid: R.eMax + 0.01, hi: R.eHiMax }, run(0))).toBe(false);
  });
});
