// @vitest-environment happy-dom
// "True, on the same rule" (D-56, ruling #6): a wrong answer in practice returns one VERO statement of the same
// subtopic to read. Never in a mock; never the missed statement; remembered for 14 days and left out of today's plan.
import { afterEach, describe, expect, it } from 'vitest';
import { createEngine } from '../../src/model/engine';
import { bank, priors } from '../model/engine/fixture';
import { choiceFor, endHarness, freshApi, setNow } from './apiHarness';

afterEach(endHarness);

const T0 = Date.UTC(2027, 2, 1, 9, 0, 0);
const DAY = 864e5;
const E = createEngine(bank, priors).eb;
const sub = (q: string) => E.key[E.idx.get(q)!];

describe('true on the same rule (D-56)', () => {
  it('a wrong practice answer brings a VERO statement of the same subtopic, not the missed one', async () => {
    const m = await freshApi(T0, 'en');
    const s = await m.api.startSession({ kind: 'practice', chapter: 0 });
    let found = 0;
    for (let i = 0; i < s.items.length; i++) {
      const q = s.items[i]!.qid;
      setNow(T0 + (i + 1) * 20000);
      const r = m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(q, i % 2 === 1), ms: 8000 });
      await r.saved;
      if (i % 2 === 1) {
        expect(r.sameRule).toBeNull(); // right: nothing to show
        continue;
      }
      if (!r.sameRule) continue;
      found++;
      const sib = r.sameRule.item.qid;
      expect(sib).not.toBe(q);
      expect(sub(sib)).toBe(sub(q));
      expect(choiceFor(sib, true)).toBe('V'); // a VERO statement
      expect(s.items.map((x) => x.qid)).not.toContain(sib); // not one of this session's questions
      expect(typeof r.sameRule.item.text).toBe('string');
      expect(r.sameRule.meaning === null || typeof r.sameRule.meaning === 'string').toBe(true);
    }
    expect(found).toBeGreaterThan(0);
    await m.api.finishSession(s.id, 'done');
  }, 60_000);

  it('Italian users get no English meaning; "Non lo so" brings no card', async () => {
    const m = await freshApi(T0, 'it');
    const s = await m.api.startSession({ kind: 'practice', chapter: 0 });
    const r0 = m.api.answer({ sessionId: s.id, index: 0, choice: 'N', ms: 8000 });
    await r0.saved;
    expect(r0.sameRule).toBeNull();
    let seen = 0;
    for (let i = 1; i < s.items.length; i++) {
      const r = m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(s.items[i]!.qid, false), ms: 8000 });
      await r.saved;
      if (r.sameRule) {
        seen++;
        expect(r.sameRule.meaning).toBeNull();
      }
    }
    expect(seen).toBeGreaterThan(0);
  }, 60_000);

  it('no card in a mock', async () => {
    const m = await freshApi(T0, 'en');
    const s = await m.api.startSession({ kind: 'mock' });
    for (let i = 0; i < s.items.length; i++) {
      const r = m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(s.items[i]!.qid, false), ms: 8000 });
      await r.saved;
      expect(r.sameRule ?? null).toBeNull();
    }
  }, 60_000);

  it('the readings shown are kept for 14 days and none is asked again in a chapter session that day', async () => {
    const m = await freshApi(T0, 'en');
    const shown = new Set<string>();
    for (let k = 0; k < 3; k++) {
      const s = await m.api.startSession({ kind: 'practice', chapter: 0 });
      for (let i = 0; i < s.items.length; i++) {
        const q = s.items[i]!.qid;
        expect(shown.has(q), `reading ${q} asked the same day`).toBe(false);
        const r = m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(q, false), ms: 8000 });
        await r.saved;
        if (r.sameRule) shown.add(r.sameRule.item.qid);
      }
      await m.api.finishSession(s.id, 'done');
    }
    expect(shown.size).toBeGreaterThan(0);
    expect(Object.keys(m.shownMap()).sort()).toEqual([...shown].sort());
    // 15 days on, a new reading prunes the old ones
    setNow(T0 + 15 * DAY);
    const s = await m.api.startSession({ kind: 'practice', chapter: 1 });
    for (let i = 0; i < s.items.length; i++) {
      const r = m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(s.items[i]!.qid, false), ms: 8000 });
      await r.saved;
      if (r.sameRule) break;
    }
    const after = m.shownMap();
    expect(Object.keys(after).length).toBeGreaterThan(0);
    for (const q of shown) expect(after[q]).toBeUndefined();
  }, 120_000);
});
