// Closing an own mistake (D-06) and the same-day backstop (D-56): a right answer on the day of a miss earns no credit.
// D-06 is unchanged otherwise: closed when memory stability s >= 21 days and the item was answered right on 3 days
// (or on 2 days with a right answer on a sibling of the opposite answer).
import { describe, expect, it } from 'vitest';
import { replay, type EngineState, type Ev } from '../../../src/model/engine';
import { DAY, eb, T0, TZ } from './fixture';

const E = eb();
let seq = 0;
const at = (qid: string, ok: 0 | 1, ts: number, mode = 'p'): Ev => ({ sid: 's' + Math.floor((ts - T0) / DAY), seq: seq++, qid, ok, ms: 9000, changed: 0, mode, ts });

/** A subtopic with items of both answers, and one item of each. */
function pairOf(): { miss: string; opp: string; same: string } {
  for (const [, l] of E.bySub) {
    const t = l.filter((i) => E.ans[i] === 1),
      f = l.filter((i) => E.ans[i] === 0);
    if (t.length >= 2 && f.length >= 1) return { miss: E.qid[t[0]!]!, same: E.qid[t[1]!]!, opp: E.qid[f[0]!]! };
  }
  throw new Error('no subtopic with both answers');
}
const item = (st: EngineState, q: string) => st.items.get(q)!;

describe('D-06 closing with the same-day backstop (D-56)', () => {
  const { miss, opp } = pairOf();

  it('a right answer on the miss day does not advance closing; the same answer the next day does', () => {
    const evs = [at(miss, 0, T0), at(miss, 1, T0 + 3600000)];
    const st = replay(E, evs, TZ);
    expect(item(st, miss).tracked).toBe(true);
    expect(item(st, miss).rightDays).toEqual([]);
    const st2 = replay(E, [...evs, at(miss, 1, T0 + DAY + 3600000)], TZ);
    expect(item(st2, miss).rightDays).toHaveLength(1);
  });

  it('the miss day is recorded as lastWrongDay and a later miss moves it', () => {
    const st = replay(E, [at(miss, 0, T0), at(miss, 1, T0 + 2 * DAY), at(miss, 0, T0 + 5 * DAY)], TZ);
    expect(item(st, miss).lastWrongDay).toBe(new Date(T0 + 5 * DAY).toISOString().slice(0, 10));
    expect(item(st, miss).rightDays).toEqual([]);
  });

  it('error-review siblings never close the missed item on that day', () => {
    // miss, then on the same day the opposite sibling right (mode 'w', as the error review) and the item right again
    const evs = [at(miss, 0, T0), at(opp, 1, T0 + 60000, 'w'), at(miss, 1, T0 + 120000, 'w'), at(miss, 1, T0 + 180000, 'w')];
    const st = replay(E, evs, TZ);
    expect(item(st, miss).closed).toBe(false);
    expect(item(st, miss).rightDays).toEqual([]);
  });

  it('closing itself is unchanged: right on 3 later days with stability past 21 days closes it', () => {
    const evs = [at(miss, 0, T0)];
    // spaced right answers far apart, so the memory stability grows past 21 days
    for (const d of [1, 4, 14, 45, 120]) evs.push(at(miss, 1, T0 + d * DAY));
    const st = replay(E, evs, TZ);
    expect(item(st, miss).mem!.s).toBeGreaterThanOrEqual(21);
    expect(item(st, miss).closed).toBe(true);
    // the same answers moved onto the miss day close nothing
    const same = replay(E, [at(miss, 0, T0), ...[1, 2, 3, 4, 5].map((k) => at(miss, 1, T0 + k * 600000))], TZ);
    expect(item(same, miss).closed).toBe(false);
  });
});
