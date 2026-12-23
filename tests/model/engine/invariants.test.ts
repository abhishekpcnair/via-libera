// buildPlan invariants (ruling #12, D-57): nothing answered today is in today's plan (D-56); more below in E5.
import { describe, expect, it } from 'vitest';
import { buildPlan, dayOf, nextCheckItem, replay, seededRng, type EngineState, type Ev } from '../../../src/model/engine';
import { clockAt, DAY, eb, T0, TZ } from './fixture';

const E = eb();

/** A learner after the check and `days` days of practice; the last day's answers are at T0 + days·DAY. */
export function history(seed: number, days: number, perDay = 80, pRight = 0.6): Ev[] {
  const r = seededRng(seed),
    evs: Ev[] = [],
    asked: string[] = [];
  const st0 = replay(E, [], TZ);
  let t = T0,
    seq = 0;
  for (let k = 0; k < 60; k++) {
    const q = nextCheckItem(E, st0.a, asked, r)!;
    asked.push(q);
    evs.push({ sid: 'check', seq: seq++, qid: q, ok: r() < 0.7 ? 1 : 0, ms: 20000, changed: 0, mode: 'c', ts: (t += 25000) });
  }
  for (let d = 1; d <= days; d++) {
    t = T0 + d * DAY;
    for (let k = 0; k < perDay; k++) {
      const i = Math.floor(r() * E.n);
      evs.push({ sid: 's' + d, seq: seq++, qid: E.qid[i]!, ok: r() < pRight ? 1 : 0, ms: 15000, changed: 0, mode: k % 5 === 0 ? 'r' : 'w', ts: (t += 25000) });
    }
  }
  return evs;
}
const answeredOn = (st: EngineState, day: string, clock: { tzOffsetMin: number }) =>
  new Set([...st.items].filter(([, it]) => it.last && dayOf(it.last, clock) === day).map(([q]) => q));

describe('buildPlan: nothing answered today is in today\u2019s plan (D-56)', () => {
  for (const seed of [21, 22, 23, 24, 25]) {
    it(`a rebuild later the same day leaves out every statement answered today (seed ${seed})`, () => {
      const evs = history(seed, 6);
      const st = replay(E, evs, TZ);
      const last = evs[evs.length - 1]!.ts;
      const clock = clockAt(last + 3600000);
      const day = dayOf(clock.now, clock);
      const today = answeredOn(st, day, clock);
      expect(today.size).toBeGreaterThan(20);
      // no mock yet, so the plan holds a mock too: its draw keeps clear of today's statements as well
      const plan = buildPlan(E, st, { minutes: 60, checkState: 'done', mockGap: 7 }, clock, seededRng(seed));
      const inPlan = plan.blocks.flatMap((b) => b.items);
      expect(inPlan.length).toBeGreaterThan(30);
      expect(inPlan.filter((q) => today.has(q))).toEqual([]);
    });
  }

  it('a statement missed today is not reviewed today; it can come back once it is due on a later day', () => {
    const evs = history(31, 5);
    const st0 = replay(E, evs, TZ);
    // a mistake already in review, missed again late on the last day
    const [q] = [...st0.items].find(([, it]) => it.tracked && !it.closed)!;
    const tMiss = evs[evs.length - 1]!.ts + 60000;
    const st = replay(E, [...evs, { sid: 'late', seq: 0, qid: q, ok: 0, ms: 9000, changed: 0, mode: 'w', ts: tMiss }], TZ);
    // only q is on offer, so the review cap cannot hide it
    const only = (x: string) => x === q;
    const sameDay = buildPlan(E, st, { minutes: 120, checkState: 'done', mockGap: Infinity, available: only }, clockAt(tMiss + 3600000), seededRng(1));
    expect(sameDay.blocks.flatMap((b) => b.items)).not.toContain(q);
    const due = st.items.get(q)!.mem!.due;
    const later = clockAt(Math.max(due, tMiss + DAY) + 60000);
    expect(dayOf(later.now, later)).not.toBe(dayOf(tMiss, later));
    const next = buildPlan(E, st, { minutes: 120, checkState: 'done', mockGap: Infinity, available: only }, later, seededRng(1));
    expect(next.blocks.filter((b) => b.mode === 'r').flatMap((b) => b.items)).toContain(q);
  });
});
