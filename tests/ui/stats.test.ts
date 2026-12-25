// @vitest-environment happy-dom
// Stats facade (D-72): getStats() over the real facade and store. The page numbers equal what Result, Today, Mistakes
// and Progress show the same day; the daily snapshot is written once a day and travels in "Save a copy".
import { afterEach, describe, expect, it } from 'vitest';
import { createEngine } from '../../src/model/engine';
import { bank, priors } from '../model/engine/fixture';
import { stressHistory } from '../calibration/sim';
import { choiceFor, endHarness, freshApi, setNow, type ApiModule } from './apiHarness';

afterEach(endHarness);

const DAY = 864e5;
const T0 = Date.UTC(2027, 2, 10, 9, 0, 0);
const ENG = createEngine(bank, priors);
const E = ENG.eb;
const day = (ts: number) => new Date(ts).toISOString().slice(0, 10);
const SCALE = Number(process.env.VL_TIMING_SCALE ?? 1) || 1;

type Row = [string, 0 | 1, number, number, string, number, number];

/** The check 6 days ago, practice on 4 days (a share wrong), and a mock 2 days ago with 5 errors. */
async function seeded(): Promise<ApiModule> {
  const m = await freshApi(T0, 'en');
  const file = JSON.parse((await m.api.backup.save()).text);
  const t1 = T0 - 6 * DAY;
  const check = E.qid.slice(0, 60);
  file.data.sessions.push({ id: 'chk', day: day(t1), start: t1, end: t1 + 1, activeMs: 0, kind: 'check', qids: check, events: check.map((q, i): Row => [q, i % 4 ? 1 : 0, 9000, 0, 'c', t1 + i * 1000, 0]) });
  for (const k of [5, 4, 3, 1]) {
    const ts = T0 - k * DAY;
    const qs = E.qid.slice(300 + k * 40, 340 + k * 40);
    file.data.sessions.push({ id: `p${k}`, day: day(ts), start: ts, end: ts + 1, activeMs: 0, kind: 'practice', qids: qs, events: qs.map((q, i): Row => [q, i % 3 ? 1 : 0, 15000, 0, 'p', ts + i * 1000, 0]) });
  }
  const tm = T0 - 2 * DAY;
  const mq = E.qid.slice(900, 930);
  file.data.sessions.push({ id: 'mk', day: day(tm), start: tm, end: tm + 1, activeMs: 0, kind: 'mock', timed: true, qids: mq, events: mq.map((q, i): Row => [q, i < 5 ? 0 : 1, 9000, 0, 'x', tm + i * 1000, 0]) });
  file.data.tests.push({ id: 'mk', date: day(tm), errors: 5, fresh: true, missedSubs: [] });
  await m.api.backup.restore(JSON.stringify(file));
  await m.api.prefs.set({ checkState: 'done', minutes: 30 });
  return m;
}

const loadStats = async () => (await import('../../src/app/stats')).getStats;

describe('Stats facade (D-72)', () => {
  it('a fresh profile: one card, "starts after 25 answers in the check"', async () => {
    await freshApi(T0, 'en');
    const v = await (await loadStats())();
    expect(v.ready).toBe(false);
    expect(v.checkAnswers).toBe(0);
    expect(v.calibration).toBeNull();
  });

  it('after a seeded history: the same numbers as Result, Mistakes, Progress and Today', async () => {
    const m = await seeded();
    const getStats = await loadStats();
    const [result, mistakes, progress, today] = await Promise.all([m.getCheckResult(), m.api.getMistakes(), m.api.getProgress(), m.api.getToday()]);
    const v = await getStats();
    expect(v.ready).toBe(true);
    expect(v.firstEstimate).toBe(false);
    // S2: the Result's errors and range
    expect([v.today.mid, v.today.lo, v.today.hi]).toEqual([result.errors.mid, result.errors.lo, result.errors.hi]);
    expect(v.today.passLo).toBeLessThanOrEqual(v.today.pass);
    expect(v.today.passHi).toBeGreaterThanOrEqual(v.today.pass);
    const { passTop, passBottom, ...counts } = v.today;
    expect(typeof passTop).toBe('boolean');
    expect(typeof passBottom).toBe('boolean');
    for (const x of Object.values(counts)) expect(Number.isInteger(x)).toBe(true);
    // the line closes on today; the mock is a square on its day
    expect(v.series[v.series.length - 1]!.day).toBe(day(T0));
    expect(v.series.find((p) => p.day === day(T0 - 2 * DAY))?.mockErrors).toEqual([5]);
    // S3: the axes start at the first answer day (m-10): 7 slots from T0 - 6 days; study days from the log
    expect(v.days).toHaveLength(7);
    expect(v.days[0]!.day).toBe(day(T0 - 6 * DAY));
    expect(v.studyDays28).toBe(6);
    expect(v.weeks).toHaveLength(1);
    expect(v.weeks[0]!.start).toBe(day(T0 - 6 * DAY));
    // S4: weight × chance wrong, highest first; integer ranges with lo <= mid <= hi
    expect(v.chapters).toHaveLength(E.chapters);
    for (const c of v.chapters) {
      expect(c.of10.lo).toBeLessThanOrEqual(c.of10.mid);
      expect(c.of10.hi).toBeGreaterThanOrEqual(c.of10.mid);
      for (const r of c.rules) expect(r.answers).toBeGreaterThanOrEqual(3);
      // M-09: under 20 own answers a topic has no estimate, and its rules none either
      if (c.answers < 20) {
        expect(c.sure).toBe('few');
        expect(c.rules).toEqual([]);
      }
    }
    const answered = progress.topics.reduce((a, x) => a + x.total, 0);
    expect(v.chapters.reduce((a, c) => a + c.answers, 0)).toBe(answered);
    // S5: the Mistakes screen's counts; the 7 bars sum to today + the week
    expect(v.mistakes.open).toBe(mistakes.groups.reduce((a, g) => a + g.rows.length, 0));
    expect(v.mistakes.closed).toBe(mistakes.learned);
    expect(v.mistakes.dueNext7[0]).toBe(mistakes.dueToday);
    expect(v.mistakes.dueNext7.reduce((a, b) => a + b, 0)).toBe(v.mistakes.dueToday + v.mistakes.week);
    // S6: Progress's mock list, newest first
    expect(v.mocks.map((x) => x.id)).toEqual(progress.mocks.map((x) => x.id).reverse());
    expect(v.mocksLast5).toBe(1);
    expect(v.mocksPassed5).toBe(0);
    // S7: one row per Today step, same order and state
    expect(v.plan.map((r) => [r.step.id, r.step.state])).toEqual(today.steps.map((s) => [s.id, s.state]));
    for (const r of v.plan) {
      if (r.reason === 'mock') expect(r.daysSinceMock).toBe(2);
      if (r.reason === 'due') expect(r.dueCount).toBe(mistakes.dueToday);
    }
    // M-07: the reviews today's plan holds, the same count as Today's review steps
    expect(v.mistakes.planned).toBe(today.steps.filter((s) => s.kind === 'due').reduce((a, s) => a + s.size, 0));
    // S8: 190 answers outside the check: not yet
    expect(v.answers).toBe(190);
    expect(v.calibration).toBeNull();
  }, 60_000);

  it('the snapshot: once a day, a new one the next day, the band from the first day, and in "Save a copy"', async () => {
    const m = await seeded();
    const getStats = await loadStats();
    await getStats();
    const first = m.kvGet('statsDaily') as Record<string, unknown>;
    expect(Object.keys(first)).toEqual([day(T0)]);
    await m.api.getProgress();
    expect(Object.keys(m.kvGet('statsDaily') as object)).toEqual([day(T0)]);
    setNow(T0 + DAY);
    const v = await getStats();
    // the write is not awaited by the read: let it land
    await new Promise((r) => setTimeout(r, 0));
    expect(Object.keys(m.kvGet('statsDaily') as object).sort()).toEqual([day(T0), day(T0 + DAY)]);
    expect(v.bandSince).toBe(day(T0));
    const copy = JSON.parse((await m.api.backup.save()).text);
    expect(copy.data.prefs[0].statsDaily[day(T0)]).toBeTruthy();
  }, 60_000);

  it('the Exam card and the topic ranges are the held values of the day: same after a bad block, new the next day (D-71, D-74)', async () => {
    const m = await seeded();
    const getStats = await loadStats();
    const pick = (v: Awaited<ReturnType<typeof getStats>>) => ({ today: v.today, chapters: v.chapters.map((c) => c.of10), rules: v.chapters.map((c) => c.rules.map((r) => [r.key, r.of10])) });
    // Progress' stop numbers read the same held E (D-78)
    const stopE = async () => {
      const p = await m.api.getProgress();
      const pick1 = (id: string, key: string) => p.stops.find((x) => x.id === id)!.checks.find((c) => c.key === key)!.have;
      return { m3: pick1('M3', 'expected'), m5: pick1('M5', 'bookExpected') };
    };
    const v0 = pick(await getStats());
    const p0 = await stopE();
    // a practice block with every answer wrong, the same day
    const today = await m.api.getToday();
    const step = today.steps.find((x) => x.kind === 'practice' || x.kind === 'due')!;
    const s = await m.api.startSession({ kind: 'step', stepId: step.id });
    for (let i = 0; i < s.items.length; i++) await m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(s.items[i]!.qid, false), ms: 20000 }).saved;
    await m.api.finishSession(s.id, 'done');
    const v1 = pick(await getStats());
    expect(v1).toEqual(v0);
    const p1 = await stopE();
    expect(p1).toEqual(p0);
    expect(Math.round(p1.m3)).toBe(v1.today.mid);
    // the same numbers as Result the same day
    const r = await m.getCheckResult();
    expect([v1.today.mid, v1.today.lo, v1.today.hi]).toEqual([r.errors.mid, r.errors.lo, r.errors.hi]);
    // the next day the value is worked out again, with the wrong answers in it
    setNow(T0 + DAY);
    const v2 = pick(await getStats());
    expect(v2).not.toEqual(v1);
  }, 60_000);

  it(`20,000 answers: getStats after Progress well inside the budget (100 ms; ${3 * SCALE}x inside npm test)`, async () => {
    const m = await freshApi(T0, 'en');
    const evs = stressHistory(ENG);
    const file = JSON.parse((await m.api.backup.save()).text);
    const bySid = new Map<string, typeof evs>();
    for (const e of evs) bySid.set(e.sid, [...(bySid.get(e.sid) ?? []), e]);
    for (const [sid, list] of bySid) {
      const kind = sid === 'check' ? 'check' : sid.startsWith('mock') ? 'mock' : 'practice';
      file.data.sessions.push({
        id: sid, day: day(list[0]!.ts), start: list[0]!.ts, end: list[list.length - 1]!.ts, activeMs: 0, kind, qids: list.map((e) => e.qid),
        events: list.map((e): Row => [e.qid, e.ok, e.ms, e.changed, e.mode, e.ts, e.dk ?? 0]),
      });
    }
    await m.api.backup.restore(JSON.stringify(file));
    await m.api.prefs.set({ checkState: 'done' });
    setNow(evs[evs.length - 1]!.ts + 3600_000);
    const getStats = await loadStats();
    await m.api.getProgress();
    await getStats();
    const ts: number[] = [];
    for (let k = 0; k < 3; k++) {
      const t = performance.now();
      const v = await getStats();
      ts.push(performance.now() - t);
      expect(v.calibration).not.toBeNull();
    }
    const med = ts.sort((a, b) => a - b)[1]!;
    console.log(`getStats at 20,000 answers: ${med.toFixed(0)} ms (median of 3)`);
    expect(med).toBeLessThan(100 * 3 * SCALE);
  }, 240_000);
});
