// @vitest-environment happy-dom
// Real mock answer data (D-55, ruling #2): ms and changed per statement at hand-in, mock minutes in the day, the pace
// window without ms = 0 rows (also on replay), M1 on timed mocks only, and `timed` through a backup round trip.
import { afterEach, describe, expect, it } from 'vitest';
import { createEngine, paceOf, type Ev } from '../../src/model/engine';
import { bank, priors } from '../model/engine/fixture';
import { choiceFor, endHarness, freshApi } from './apiHarness';

afterEach(endHarness);

const T0 = Date.UTC(2027, 2, 1, 9, 0, 0);
type Tuple = [string, 0 | 1, number, 0 | 1 | 2, string, number, 0 | 1];

describe('mock answer data at hand-in (D-55)', () => {
  it('stores ms above 0 for answered statements and the right `changed` per statement', async () => {
    const m = await freshApi(T0);
    const s = await m.api.startSession({ kind: 'mock' });
    const q = s.items.map((x) => x.qid);
    const say = (i: number, right: boolean, ms: number) => m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(q[i]!, right), ms }).saved;
    await say(0, true, 4000); // right, then wrong: changed 1
    await say(0, false, 1500);
    await say(1, false, 5000); // wrong, then right: changed 2
    await say(1, true, 2000);
    await say(2, true, 6000); // one answer: changed 0
    await say(3, false, 3000);
    await say(3, true, 1000); // wrong, right, wrong again: the final answer is the first one, changed 0
    await say(3, false, 1000);
    // 4 and up: blank
    await m.api.finishSession(s.id, 'handIn');
    const file = JSON.parse((await m.api.backup.save()).text);
    const row = file.data.sessions.find((x: { id: string }) => x.id === s.id);
    expect(row.timed).toBe(true);
    const evs = row.events as Tuple[];
    const by = new Map(evs.map((e) => [e[0], e]));
    expect(evs).toHaveLength(4);
    expect(by.get(q[0]!)!.slice(0, 5)).toEqual([q[0], 0, 5500, 1, 'x']);
    expect(by.get(q[1]!)!.slice(0, 5)).toEqual([q[1], 1, 7000, 2, 'x']);
    expect(by.get(q[2]!)!.slice(0, 5)).toEqual([q[2], 1, 6000, 0, 'x']);
    expect(by.get(q[3]!)!.slice(0, 5)).toEqual([q[3], 0, 5000, 0, 'x']);
    for (const e of evs) expect(e[2]).toBeGreaterThan(0);
    // the Debrief counts the changes; the test row keeps its errors (26 blank + 2 wrong)
    const d = await m.getMockDebrief(s.id);
    expect(d!.changed).toEqual({ n: 2, rightToWrong: 1 });
    expect(d!.errors).toBe(28);
  });

  it('a backup round trip keeps `timed`, and an old mock row without it imports unchanged', async () => {
    const m = await freshApi(T0);
    const s = await m.api.startSession({ kind: 'mock' });
    await m.api.answer({ sessionId: s.id, index: 0, choice: 'V', ms: 3000 }).saved;
    await m.api.finishSession(s.id, 'handIn');
    const text = (await m.api.backup.save()).text;
    const file = JSON.parse(text);
    // an old mock (before v0.6.0): no `timed`, ms 0 and changed 0 in its rows
    file.data.sessions.push({ id: 'mock-old', day: '2027-02-20', start: T0 - 9 * 864e5, end: T0 - 9 * 864e5 + 1, activeMs: 0, kind: 'mock', qids: ['x'], events: [[s.items[1]!.qid, 1, 0, 0, 'x', T0 - 9 * 864e5, 0]] });
    file.data.tests.push({ id: 'mock-old', date: '2027-02-20', errors: 4 });
    const m2 = await freshApi(T0);
    await m2.api.backup.restore(JSON.stringify(file));
    const back = JSON.parse((await m2.api.backup.save()).text);
    expect(back.data.sessions.find((x: { id: string }) => x.id === s.id).timed).toBe(true);
    const old = back.data.sessions.find((x: { id: string }) => x.id === 'mock-old');
    expect(old.timed).toBeUndefined();
    expect(old.events[0]).toEqual([s.items[1]!.qid, 1, 0, 0, 'x', T0 - 9 * 864e5, 0]);
  });
});

describe('fresh and missedSubs on the mock row (D-56)', () => {
  it('a handed-in mock stores both; they survive a backup round trip; a 0.5.1 row imports without them', async () => {
    const m = await freshApi(T0);
    const s = await m.api.startSession({ kind: 'mock' });
    for (let i = 0; i < 28; i++) await m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(s.items[i]!.qid, i !== 3), ms: 2000 }).saved;
    await m.api.finishSession(s.id, 'handIn');
    const file = JSON.parse((await m.api.backup.save()).text);
    const t = file.data.tests.find((x: { id: string }) => x.id === s.id);
    expect(t.fresh).toBe(true); // nothing answered before it
    expect(t.missedSubs.length).toBeGreaterThanOrEqual(1);
    expect(t.missedSubs.length).toBeLessThanOrEqual(3);
    expect(new Set(t.missedSubs).size).toBe(t.missedSubs.length);
    file.data.tests.push({ id: 'mock-051', date: '2027-02-20', errors: 2, secs: 900 });
    const m2 = await freshApi(T0);
    await m2.api.backup.restore(JSON.stringify(file));
    const back = JSON.parse((await m2.api.backup.save()).text);
    expect(back.data.tests.find((x: { id: string }) => x.id === s.id)).toEqual(t);
    expect(back.data.tests.find((x: { id: string }) => x.id === 'mock-051')).toEqual({ id: 'mock-051', date: '2027-02-20', errors: 2, secs: 900 });
  });
});

describe('engine: mock minutes and the pace window (D-55)', () => {
  const eng = createEngine(bank, priors);
  const qids = eng.eb.qid;
  const TZ = { tzOffsetMin: 0 };
  const practice = (k: number, ts: number): Ev => ({ sid: 'p', seq: k, qid: qids[k]!, ok: 1, ms: 8000 + (k % 7) * 1000, changed: 0, mode: 'p', ts });
  const mock = (k: number, ts: number, ms: number): Ev => ({ sid: 'm', seq: k, qid: qids[400 + k]!, ok: 1, ms, changed: 0, mode: 'x', ts });

  it('the day total counts the mock minutes', () => {
    const evs = Array.from({ length: 30 }, (_, k) => mock(k, T0 + k * 30000, 40000));
    const st = eng.replay(evs, TZ);
    const day = Object.keys(st.days)[0]!;
    expect(st.days[day]!.ms).toBe(30 * 40000);
  });

  it('replaying old mock rows with ms 0 gives the same pace as the history without them', () => {
    const base = Array.from({ length: 150 }, (_, k) => practice(k, T0 + k * 20000));
    const old = Array.from({ length: 30 }, (_, k) => mock(k, T0 + 150 * 20000 + k * 1000, 0));
    const withOld = eng.replay([...base, ...old], TZ);
    const without = eng.replay(base, TZ);
    expect(paceOf(withOld)).not.toBeNull();
    expect(paceOf(withOld)).toBe(paceOf(without));
    expect(withOld.pace.length).toBe(without.pace.length);
  });
});

describe('M1 counts changes from timed mocks only (D-55)', () => {
  it('old mock rows with ms 0 and changed 0 do not count toward its 60 mock answers', async () => {
    const m = await freshApi(T0);
    const e = createEngine(bank, priors).eb;
    const trap = e.qid.filter((_, i) => e.trap[i]).slice(0, 60);
    const plain = e.qid.filter((_, i) => !e.trap[i]);
    const file = JSON.parse((await m.api.backup.save()).text);
    const day = (ts: number) => new Date(ts).toISOString().slice(0, 10);
    // the reading part of M1 holds: 60 trap answers, all right, and some plain ones
    const t1 = T0 - 12 * 864e5;
    file.data.sessions.push({ id: 'prac', day: day(t1), start: t1, end: t1 + 1, activeMs: 0, kind: 'practice', qids: [...trap, ...plain.slice(0, 10)], events: [...trap, ...plain.slice(0, 10)].map((q, i) => [q, i % 9 === 0 && i >= 60 ? 0 : 1, 9000, 0, 'p', t1 + i * 1000, 0]) });
    // three old mocks of 30 answers each (before D-55): with them, M1's mock part would read 90 answers and no change
    for (let k = 0; k < 3; k++) {
      const ts = T0 - (10 - k) * 864e5;
      const qs = plain.slice(100 + k * 30, 130 + k * 30);
      file.data.sessions.push({ id: `old-${k}`, day: day(ts), start: ts, end: ts + 1, activeMs: 0, kind: 'mock', qids: qs, events: qs.map((q, i) => [q, 1, 0, 0, 'x', ts + i, 0]) });
      file.data.tests.push({ id: `old-${k}`, date: day(ts), errors: 0 });
    }
    await m.api.backup.restore(JSON.stringify(file));
    await m.api.prefs.set({ checkState: 'done' });
    const m1 = (await m.api.getProgress()).stops.find((x) => x.id === 'M1')!;
    // reading part met (1), mock part not met (0.8): the untimed mock answers are not counted
    expect(m1.progress).toBeCloseTo(0.8, 6);
    expect(m1.state).not.toBe('done');
    // ruling #24: the same rule as checks with numbers; the untimed mock answers are not in mockAnswers
    const mc = Object.fromEntries(m1.checks.map((c) => [c.key, c]));
    expect(Object.keys(mc)).toEqual(['trapAnswers', 'trapRate', 'mockAnswers', 'mockChanges']);
    expect(mc.mockAnswers!.have).toBe(0);
    expect(mc.mockAnswers!.ok).toBe(false);
    const m5 = (await m.api.getProgress()).stops.find((x) => x.id === 'M5')!;
    expect(m5.checks.map((c) => c.key)).toEqual(['bookGood', 'bookDays', 'bookFresh', 'bookWorst', 'bookExpected', 'bookExpectedHi']);
    // three old mocks with no errors on three days, rows without `fresh`: fresh by D-56
    expect(m5.checks.slice(0, 4).map((c) => [c.have, c.ok])).toEqual([[3, true], [3, true], [3, true], [0, true]]);
  });
});
