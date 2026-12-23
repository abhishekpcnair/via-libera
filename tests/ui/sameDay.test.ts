// @vitest-environment happy-dom
// No same-day re-ask (D-56, ruling #5): a statement missed today is left out of the chapter top-up and of the due
// reviews for the rest of the day; the next day it can come back.
import { afterEach, describe, expect, it } from 'vitest';
import { createEngine } from '../../src/model/engine';
import { bank, priors } from '../model/engine/fixture';
import { choiceFor, endHarness, freshApi, setNow } from './apiHarness';

afterEach(endHarness);

const T0 = Date.UTC(2027, 2, 1, 9, 0, 0);
const DAY = 864e5;

describe('a statement missed today (D-56)', () => {
  it('is never in a chapter top-up on the same day, and can be the next day', async () => {
    const m = await freshApi(T0);
    const e = createEngine(bank, priors).eb;
    // the smallest chapter, answered through: the engine then has nothing new to offer, so the block is all top-up
    const ch = e.byCh.map((l, c) => ({ c, n: l.length })).sort((a, b) => a.n - b.n)[0]!.c;
    let missed: string | null = null;
    const answered = new Set<string>();
    // the "true on the same rule" readings shown today are left out of today's sessions too
    const read = new Set<string>();
    const covered = () => new Set([...answered, ...read]).size;
    for (let k = 0; k < 30 && covered() < e.byCh[ch]!.length; k++) {
      const s = await m.api.startSession({ kind: 'practice', chapter: ch });
      for (let i = 0; i < s.items.length; i++) {
        const q = s.items[i]!.qid;
        const wrong = missed === null;
        if (wrong) missed = q;
        answered.add(q);
        setNow(T0 + answered.size * 20000);
        const r = m.api.answer({ sessionId: s.id, index: i, choice: choiceFor(q, !wrong), ms: 8000 });
        await r.saved;
        if (r.sameRule) read.add(r.sameRule.item.qid);
      }
      await m.api.finishSession(s.id, 'done');
    }
    expect(missed).not.toBeNull();
    expect(covered()).toBe(e.byCh[ch]!.length);
    for (let k = 0; k < 15; k++) {
      const s = await m.api.startSession({ kind: 'practice', chapter: ch });
      expect(s.items.length).toBeGreaterThan(0);
      expect(s.items.map((x) => x.qid)).not.toContain(missed);
      await m.api.finishSession(s.id, 'done');
    }
    // the Mistakes screen does not list it as due today
    const mv = await m.api.getMistakes();
    const row = mv.groups.flatMap((g) => g.rows).find((r) => r.item.qid === missed)!;
    expect(row.dueToday).toBe(false);
    // the next day the top-up may bring it back
    setNow(T0 + DAY + 3600000);
    let back = 0;
    for (let k = 0; k < 30; k++) {
      const s = await m.api.startSession({ kind: 'practice', chapter: ch });
      if (s.items.some((x) => x.qid === missed)) back++;
      await m.api.finishSession(s.id, 'done');
    }
    expect(back).toBeGreaterThan(0);
  }, 60_000);
});
