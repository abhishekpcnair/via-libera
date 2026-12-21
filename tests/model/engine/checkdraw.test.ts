import { describe, expect, it } from 'vitest';
import { applyEvent, CHECK_LEN, checkChapterOrder, initState, nextCheckItem, seededRng } from '../../../src/model/engine';
import { eb, ev, T0, TZ } from './fixture';

const E = eb();

describe('checkdraw: the adaptive 60-statement check', () => {
  it('opens with one item per chapter, the five quota-2 chapters first', () => {
    const order = checkChapterOrder(E);
    expect(order.slice(0, 5).every((c) => E.quota[c] === 2)).toBe(true);
    const st = initState(E),
      asked: string[] = [],
      r = seededRng(1);
    for (let k = 0; k < 25; k++) asked.push(nextCheckItem(E, st.a, asked, r)!);
    expect(asked.map((q) => E.ch[E.idx.get(q)!])).toEqual(order);
  });
  it('gives 60 different items, then stops', () => {
    const st = initState(E),
      asked: string[] = [],
      r = seededRng(2);
    let t = T0;
    for (let k = 0; k < CHECK_LEN; k++) {
      const q = nextCheckItem(E, st.a, asked, r)!;
      asked.push(q);
      applyEvent(st, E, ev(q, r() < 0.6 ? 1 : 0, (t += 20000), 'c'), TZ);
    }
    expect(new Set(asked).size).toBe(CHECK_LEN);
    expect(nextCheckItem(E, st.a, asked, r)).toBeNull();
  });
  it('after the opening round it targets uncertain subtopics, weighted by quota', () => {
    const st = initState(E),
      asked: string[] = [],
      r = seededRng(3);
    let t = T0;
    for (let k = 0; k < CHECK_LEN; k++) {
      const q = nextCheckItem(E, st.a, asked, r)!;
      asked.push(q);
      applyEvent(st, E, ev(q, 1, (t += 20000), 'c'), TZ);
    }
    const tail = asked.slice(25).map((q) => E.ch[E.idx.get(q)!]!),
      dbl = tail.filter((c) => E.quota[c] === 2).length / tail.length;
    expect(dbl).toBeGreaterThan(5 / 25); // the doubles get more than their chapter share
  });
  it('respects the available filter', () => {
    const st = initState(E),
      allowed = new Set(E.byCh.flatMap((l) => l.slice(0, 3)).map((i) => E.qid[i]!)),
      q = nextCheckItem(E, st.a, [], seededRng(4), (x) => allowed.has(x));
    expect(allowed.has(q!)).toBe(true);
  });
});
