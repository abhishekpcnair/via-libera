// @vitest-environment happy-dom
// "Another statement on the same rule" (D-56, ruling #6): a wrong answer in practice returns one VERO statement of the same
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
    let found = 0;
    // a miss has no card when no sibling is on the same rule (D-60): try a few chapters
    for (let ch = 0; ch < 4; ch++) {
      const s = await m.api.startSession({ kind: 'practice', chapter: ch });
      for (let i = 0; i < s.items.length; i++) {
        const q = s.items[i]!.qid;
        setNow(T0 + (ch * 20 + i + 1) * 20000);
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
      await m.api.finishSession(s.id, 'done');
    }
    expect(found).toBeGreaterThan(0);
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
    await m.api.finishSession(s.id, 'done');
    // a sign chapter can end with no card (w5-r3-sme M1: a lone "indica" is not the same rule): try more chapters
    for (let ch = 1; ch < 10 && seen === 0; ch++) {
      const t = await m.api.startSession({ kind: 'practice', chapter: ch });
      for (let i = 0; i < t.items.length; i++) {
        const r = m.api.answer({ sessionId: t.id, index: i, choice: choiceFor(t.items[i]!.qid, false), ms: 8000 });
        await r.saved;
        if (r.sameRule) {
          seen++;
          expect(r.sameRule.meaning).toBeNull();
        }
      }
      await m.api.finishSession(t.id, 'done');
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

  it('never shows an open mistake (D-60, w5-r2-sme B2)', async () => {
    const m = await freshApi(T0, 'en');
    let cards = 0;
    for (let k = 0; k < 4; k++) {
      const s = await m.api.startSession({ kind: 'practice', chapter: k % 2 });
      for (let i = 0; i < s.items.length; i++) {
        setNow(T0 + (k * 20 + i + 1) * 20000);
        const r = m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(s.items[i]!.qid, false), ms: 8000 });
        await r.saved;
        if (!r.sameRule) continue;
        cards++;
        const open = (await m.api.getMistakes()).groups.flatMap((g) => g.rows.map((x) => x.item.qid));
        expect(open.length).toBeGreaterThan(0);
        expect(open, `card ${r.sameRule.item.qid} is an open mistake`).not.toContain(r.sameRule.item.qid);
      }
      await m.api.finishSession(s.id, 'done');
    }
    expect(cards).toBeGreaterThan(0);
  }, 120_000);
});

describe('the same-rule card label (m-08)', () => {
  it('says "same topic", not "same rule", in EN and IT: the bank groups broad subtopics', async () => {
    const { tIn } = await import('../../src/i18n/t');
    expect(tIn('en', 'sameRule.title')).toBe('Another statement on the same topic');
    expect(tIn('it', 'sameRule.title')).toBe("Un'altra domanda sullo stesso tema");
  });
});
