// @vitest-environment happy-dom
// The error review behind TUNE.errSiblings (D-57, ruling #4): off by default, so the mock keeps its re-ask; on, the
// missed rules come back on new statements, each rule's card first.
import { afterEach, describe, expect, it } from 'vitest';
import { createEngine } from '../../src/model/engine';
import { bank, priors } from '../model/engine/fixture';
import { choiceFor, endHarness, freshApi, setNow } from './apiHarness';

afterEach(endHarness);

const T0 = Date.UTC(2027, 2, 1, 9, 0, 0);
const E = createEngine(bank, priors).eb;
const sub = (q: string) => E.key[E.idx.get(q)!]!;

async function mockWithErrors(lang: 'it' | 'en' = 'en') {
  const m = await freshApi(T0, lang);
  const s = await m.api.startSession({ kind: 'mock' });
  for (let i = 0; i < s.items.length; i++) {
    setNow(T0 + (i + 1) * 15000);
    await m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(s.items[i]!.qid, i % 3 !== 0), ms: 9000 }).saved;
  }
  await m.api.finishSession(s.id, 'done');
  const d = (await m.getMockDebrief(s.id))!;
  return { m, s, d };
}

describe('error review (D-57)', () => {
  it('is off by default: the debrief keeps the re-ask of the missed statements', async () => {
    const { m, d } = await mockWithErrors();
    expect(m.errorReviewOn()).toBe(false);
    const v = await m.startMockReview(d.id);
    expect(v.items.map((x) => x.qid).sort()).toEqual(d.wrong.map((w) => w.item.qid).sort());
    expect(v.rules).toBeNull();
  }, 60_000);

  it('on: new statements of the missed rules, a rule card before each rule, reason "errors"', async () => {
    const { m, d } = await mockWithErrors();
    const eng = await import('../../src/model/engine');
    eng.TUNE.errSiblings = true;
    try {
      expect(m.errorReviewOn()).toBe(true);
      expect(m.errorReviewOn('practice')).toBe(true);
      eng.TUNE.errPractice = false;
      expect(m.errorReviewOn('practice')).toBe(false);
      expect(m.errorReviewOn('mock')).toBe(true);
      eng.TUNE.errPractice = true;
      const missed = d.wrong.map((w) => w.item.qid);
      const v = await m.startErrorReview({ mockId: d.id });
      expect(v.reason).toBe('errors');
      expect(v.items.length).toBeGreaterThan(0);
      expect(v.items.length).toBeLessThanOrEqual(15);
      expect(v.items.filter((x) => missed.includes(x.qid))).toEqual([]);
      const subs = new Set(missed.map(sub));
      const chs = new Set(missed.map((q) => E.ch[E.idx.get(q)!]));
      for (const x of v.items) expect(subs.has(sub(x.qid)) || chs.has(E.ch[E.idx.get(x.qid)!])).toBe(true);
      expect(v.rules).not.toBeNull();
      expect(v.rules![0]).not.toBeNull();
      expect(v.rules![0]!.title.length).toBeGreaterThan(0);
      expect(v.rules!.filter(Boolean).length).toBeLessThanOrEqual(5);
      // answered as practice ('w'); the session is a normal practice session
      const r = m.api.answer({ sessionId: v.id, index: 0, choice: choiceFor(v.items[0]!.qid, true), ms: 8000 });
      await r.saved;
      expect(r.correct).toBe(true);
    } finally {
      eng.TUNE.errSiblings = false;
    }
  }, 60_000);

  it('on, after a practice session with errors too', async () => {
    const m = await freshApi(T0, 'it');
    const eng = await import('../../src/model/engine');
    eng.TUNE.errSiblings = true;
    try {
      const s = await m.api.startSession({ kind: 'practice', chapter: 2 });
      for (let i = 0; i < s.items.length; i++) await m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(s.items[i]!.qid, i % 2 === 0), ms: 8000 }).saved;
      await m.api.finishSession(s.id, 'done');
      const v = await m.startErrorReview({ sessionId: s.id });
      expect(v.reason).toBe('errors');
      expect(v.items.some((x) => s.items.some((y) => y.qid === x.qid))).toBe(false);
    } finally {
      eng.TUNE.errSiblings = false;
    }
  }, 60_000);
});
