// @vitest-environment happy-dom
// Ruling #7: a rule missed in 2 of the last 5 mocks gets a rules step (D-33) and a block of new statements on it in
// today's plan; after its chapter's rules were read to the end, both wait for 3 days.
import { afterEach, describe, expect, it } from 'vitest';
import { createEngine } from '../../src/model/engine';
import { bank, priors } from '../model/engine/fixture';
import { endHarness, freshApi, setNow, type ApiModule } from './apiHarness';

afterEach(endHarness);

const DAY = 864e5;
const T0 = Date.UTC(2027, 2, 10, 9, 0, 0);
const E = createEngine(bank, priors).eb;
const day = (ts: number) => new Date(ts).toISOString().slice(0, 10);
// a rule of chapter 0 (it has rule notes) with enough statements
const RULE = [...E.bySub.entries()].find(([k, l]) => k.startsWith('0:') && l.length >= 12)![0];

/** A history with the check done and two mocks, 3 and 2 days ago, that both missed RULE. */
async function withRepeated(): Promise<ApiModule> {
  const m = await freshApi(T0, 'en');
  const file = JSON.parse((await m.api.backup.save()).text);
  const t1 = T0 - 6 * DAY;
  const check = E.qid.slice(0, 60);
  file.data.sessions.push({ id: 'chk', day: day(t1), start: t1, end: t1 + 1, activeMs: 0, kind: 'check', qids: check, events: check.map((q, i) => [q, i % 4 ? 1 : 0, 9000, 0, 'c', t1 + i * 1000, 0]) });
  for (const k of [3, 2]) {
    const ts = T0 - k * DAY;
    const qs = E.qid.slice(200 + k * 30, 230 + k * 30);
    file.data.sessions.push({ id: `mk${k}`, day: day(ts), start: ts, end: ts + 1, activeMs: 0, kind: 'mock', timed: true, qids: qs, events: qs.map((q, i) => [q, 1, 9000, 0, 'x', ts + i * 1000, 0]) });
    file.data.tests.push({ id: `mk${k}`, date: day(ts), errors: 1, fresh: true, missedSubs: [RULE] });
  }
  await m.api.backup.restore(JSON.stringify(file));
  await m.api.prefs.set({ checkState: 'done', minutes: 45 });
  return m;
}

describe('rules missed in 2 of the last 5 mocks (ruling #7)', () => {
  it("today's plan: the rules step for the chapter, then a block of new statements on that rule", async () => {
    const m = await withRepeated();
    const v = await m.api.getToday();
    const at = v.steps.findIndex((s) => s.kind === 'rules');
    expect(at).toBeGreaterThanOrEqual(0);
    expect(v.steps[at]!.chapter).toBe(0);
    const block = v.steps[at + 1]!;
    expect(block.kind).toBe('practice');
    expect(block.reason).toBe('repeat');
    const s = await m.api.startSession({ kind: 'step', stepId: block.id });
    expect(s.reason).toBe('repeat');
    expect(s.items.every((x) => E.key[E.idx.get(x.qid)!] === RULE)).toBe(true);
    expect(s.items.length).toBeLessThanOrEqual(10);
  }, 60_000);

  it('reading the rules ticks the step today; the next 3 days plan neither, the 4th day both again', async () => {
    const m = await withRepeated();
    await m.markRevised(0);
    let v = await m.api.getToday();
    expect(v.steps.find((s) => s.kind === 'rules')?.state).toBe('done');
    for (const k of [1, 2, 3]) {
      setNow(T0 + k * DAY);
      v = await m.api.getToday();
      expect(v.steps.some((s) => s.kind === 'rules')).toBe(false);
      expect(v.steps.some((s) => s.reason === 'repeat')).toBe(false);
    }
    setNow(T0 + 4 * DAY);
    v = await m.api.getToday();
    expect(v.steps.some((s) => s.kind === 'rules')).toBe(true);
    expect(v.steps.some((s) => s.reason === 'repeat')).toBe(true);
  }, 60_000);

  it('no repeated rule: no rules step and no repeat block', async () => {
    const m = await freshApi(T0, 'en');
    await m.api.prefs.set({ checkState: 'done', minutes: 45 });
    const v = await m.api.getToday();
    expect(v.steps.some((s) => s.kind === 'rules' || s.reason === 'repeat')).toBe(false);
  }, 60_000);
});
