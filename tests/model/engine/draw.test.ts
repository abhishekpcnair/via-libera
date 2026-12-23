// The mock draw, unseen first (D-56, ruling #3), and the facts a handed-in mock stores (fresh, missedSubs).
import { describe, expect, it } from 'vitest';
import { mockFacts } from '../../../src/app/booking';
import { DAY_MS, drawExam, FRESH_SHARE, seededRng, type Seen } from '../../../src/model/engine';
import { eb } from './fixture';

const E = eb();
const NOW = Date.UTC(2027, 3, 1, 10, 0, 0);
const seenFrom = (m: Map<string, number>): Seen => ({ now: NOW, last: (q) => m.get(q) });

/** Every quota rule of a draw (D-32): 30 different statements, the quota per chapter, a quota-2 chapter's two from
 *  different subtopics, no figure twice. */
function quotaProblems(d: string[]): string[] {
  const out: string[] = [];
  const idx = d.map((q) => E.idx.get(q)!);
  if (d.length !== 30 || new Set(d).size !== 30) out.push(`size ${d.length}, distinct ${new Set(d).size}`);
  const per = new Array(E.chapters).fill(0);
  idx.forEach((i) => per[E.ch[i]!]++);
  per.forEach((n, c) => n !== E.quota[c] && out.push(`chapter ${c}: ${n} of ${E.quota[c]}`));
  for (let c = 0; c < E.chapters; c++) {
    const mine = idx.filter((i) => E.ch[i] === c);
    if (mine.length === 2 && E.key[mine[0]!] === E.key[mine[1]!]) out.push(`chapter ${c}: one subtopic twice`);
  }
  const figs = idx.map((i) => E.fig[i]!).filter(Boolean);
  if (new Set(figs).size !== figs.length) out.push('a figure twice');
  return out;
}

describe('drawExam with what was seen (D-56)', () => {
  // half the bank answered within the last 3 days, the rest never seen
  const r = seededRng(3);
  const half = new Map<string, number>();
  for (let i = 0; i < E.n; i++) if (r() < 0.5) half.set(E.qid[i]!, NOW - Math.floor(r() * 3 * DAY_MS * 0.99));

  it('with half the bank answered in the last 3 days, a draw takes none of those while the chapter has others', () => {
    for (let k = 0; k < 300; k++) {
      const d = drawExam(E, seededRng(k), undefined, seenFrom(half));
      expect(quotaProblems(d)).toEqual([]);
      expect(d.filter((q) => half.has(q))).toEqual([]);
    }
  });

  it('every quota rule holds over 10,000 draws (unseen first and plain)', () => {
    let bad = 0;
    for (let k = 0; k < 10000; k++) {
      const d = k % 2 ? drawExam(E, seededRng(k), undefined, seenFrom(half)) : drawExam(E, seededRng(k));
      if (quotaProblems(d).length) bad++;
    }
    expect(bad).toBe(0);
  }, 180_000 * (Number(process.env.VL_TIMING_SCALE ?? 1) || 1)); // the tag's web job scales it (w5-r3-qa M15)

  it('never seen first, then the least recently seen; the last 3 days come last', () => {
    // chapter 0: one statement seen 40 days ago, one 10 days ago, everything else yesterday
    const ch0 = E.byCh[0]!.filter((i) => !E.fig[i]).map((i) => E.qid[i]!);
    const m = new Map<string, number>();
    for (const q of ch0) m.set(q, NOW - DAY_MS);
    m.set(ch0[0]!, NOW - 40 * DAY_MS);
    m.set(ch0[1]!, NOW - 10 * DAY_MS);
    for (const i of E.byCh[0]!) if (E.fig[i]) m.set(E.qid[i]!, NOW - DAY_MS);
    for (let k = 0; k < 50; k++) expect(drawExam(E, seededRng(k), undefined, seenFrom(m)).filter((q) => E.ch[E.idx.get(q)!] === 0)).toEqual([ch0[0]]);
  });

  // the two draw checks of the parent app (tools/modeltest.js, "examDraw unseen"), on this bank
  it('A: chapter 0 answered today except 3 never seen and 2 seen 20 days ago: its one statement is one of those 5', () => {
    const ch0 = E.byCh[0]!.map((i) => E.qid[i]!);
    const plain = E.byCh[0]!.filter((i) => !E.fig[i]).map((i) => E.qid[i]!);
    const keep = plain.slice(0, 3),
      old = plain.slice(3, 5);
    const m = new Map<string, number>();
    for (const q of ch0) if (!keep.includes(q)) m.set(q, old.includes(q) ? NOW - 20 * DAY_MS : NOW - 3600000);
    let bad = 0;
    for (let k = 0; k < 100; k++) {
      const d = drawExam(E, seededRng(100 + k), undefined, seenFrom(m));
      const p = d.filter((q) => E.ch[E.idx.get(q)!] === 0);
      expect(d).toHaveLength(30);
      expect(p).toHaveLength(1);
      if (![...keep, ...old].includes(p[0]!)) bad++;
    }
    expect(bad).toBe(0);
  });

  it('A: and it still fills the quota when every statement of the chapter was answered today', () => {
    const m = new Map(E.byCh[0]!.map((i) => [E.qid[i]!, NOW - 3600000]));
    let n = 0;
    for (let k = 0; k < 20; k++) n += drawExam(E, seededRng(200 + k), undefined, seenFrom(m)).filter((q) => E.ch[E.idx.get(q)!] === 0).length;
    expect(n).toBe(20 * E.quota[0]!);
  });
});

describe('fresh and missedSubs of a mock (D-56)', () => {
  const qids = E.qid.slice(0, 30);
  const keyOf = (q: string) => E.key[E.idx.get(q)!];
  it('fresh is true at 21 of 30 unseen and false at 20', () => {
    const right = qids.map(() => 1 as const);
    expect(FRESH_SHARE).toBe(0.7);
    expect(mockFacts(qids, right, (q) => qids.indexOf(q) < 9, keyOf).fresh).toBe(true);
    expect(mockFacts(qids, right, (q) => qids.indexOf(q) < 10, keyOf).fresh).toBe(false);
  });
  it('missedSubs lists the wrong and blank statements\u2019 keys, each once', () => {
    // statements 0 and 1 share a subtopic in the bank order; 0 wrong, 1 blank, 2 wrong, the rest right
    const right: (0 | 1 | null)[] = qids.map(() => 1);
    right[0] = 0;
    right[1] = null;
    right[5] = 0;
    const f = mockFacts(qids, right, () => false, keyOf);
    const want = [...new Set([keyOf(qids[0]!), keyOf(qids[1]!), keyOf(qids[5]!)])];
    expect(f.missedSubs).toEqual(want);
    expect(new Set(f.missedSubs).size).toBe(f.missedSubs.length);
    expect(mockFacts(qids, qids.map(() => 1), () => false, keyOf).missedSubs).toEqual([]);
  });
});
