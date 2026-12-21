// D-41 / D-44: on the day of the check, Today starts with the topics Result names, in the same order.
import { describe, expect, it } from 'vitest';
import { type DayBlock, dayOneBlocks } from './dayOne';

const block = (ch: number | null, n: number, over: Partial<DayBlock> = {}): DayBlock => ({
  id: `b${ch}`, ch, exam: false, mode: 'w', reason: 'share', minutes: n * 0.4,
  qids: Array.from({ length: n }, (_, i) => `${ch}-${i}`), modes: Array.from({ length: n }, () => 'w'), ...over,
});
const make = (ch: number) => block(ch, 10, { id: `t${ch}` });
const total = (l: DayBlock[]) => l.reduce((n, b) => n + b.qids.length, 0);

describe('dayOneBlocks', () => {
  it('puts the weak topics first, in order, and builds the ones the engine left out', () => {
    const out = dayOneBlocks([block(11, 10), block(5, 10), block(7, 8)], [12, 16, 11], make);
    expect(out.map((b) => b.ch)).toEqual([12, 16, 11]);
    expect(out.map((b) => b.reason)).toEqual(['shareTop', 'shareRank', 'shareRank']);
    expect(total(out)).toBe(28); // the day is not longer than the engine planned
    expect(out[2]!.minutes).toBeCloseTo(3.2);
    expect(out[2]!.modes).toHaveLength(8);
  });

  it('a short day keeps the weakest topic', () => {
    expect(dayOneBlocks([block(5, 10)], [12, 16], make).map((b) => b.ch)).toEqual([12]);
  });

  it('keeps the engine topics after the weak ones, but does not call them weak', () => {
    const out = dayOneBlocks([block(5, 10, { reason: 'shareTop' }), block(6, 10, { reason: 'contrast' })], [6], make);
    expect(out.map((b) => [b.ch, b.reason])).toEqual([[6, 'shareTop'], [5, 'explore']]);
  });

  it('with no clear weak topic the engine order stays', () => {
    const due = block(null, 4, { id: 'rev0', mode: 'r', reason: 'due' });
    const out = dayOneBlocks([due, block(5, 10), block(6, 10)], [], make);
    expect(out.map((b) => b.id)).toEqual(['b5', 'b6', 'rev0']);
  });

  it('skips a weak topic with nothing left to practise', () => {
    expect(dayOneBlocks([block(5, 10)], [12], () => null).map((b) => b.ch)).toEqual([5]);
  });
});
