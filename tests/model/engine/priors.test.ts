import { describe, expect, it } from 'vitest';
import {
  B_CLAMP, buildPriors, DEFAULT_RATING, featuresOf, quotaTable, rawB, resolveRatings, W, type RatingFile,
} from '../../../src/model/engine';
import { bank, eb, priors } from './fixture';

const subs = [['Alfa', 'Beta'], ['Gamma'], ['Delta', 'Epsilon', 'Zeta']];

describe('priors: features and raw difficulty', () => {
  it('trap is 1 for negation, absolute and limiting words', () => {
    expect(featuresOf('Il conducente non deve mai fermarsi', 1, 0, 0).trap).toBe(1);
    expect(featuresOf('Il segnale indica una curva', 1, 0, 0).trap).toBe(0);
  });
  it('rating 3 with no features gives 0; each step of rating moves b by W.rating', () => {
    const f = featuresOf('Il segnale indica una curva', 1, 0, 0);
    const len = { median: 1000, sd: 10 };
    expect(rawB(f, 3, len)).toBeCloseTo(0, 9);
    expect(rawB(f, 5, len) - rawB(f, 3, len)).toBeCloseTo(2 * W.rating, 9);
  });
  it('an absolute word makes a true statement harder and a false one easier', () => {
    const len = { median: 1000, sd: 10 };
    const t = featuresOf('Il conducente deve sempre fermarsi', 1, 0, 0),
      f = featuresOf('Il conducente deve sempre fermarsi', 0, 0, 0);
    expect(rawB(t, 3, len)).toBeGreaterThan(rawB(f, 3, len));
  });
  it('a figure adds difficulty outside sign chapters only, more at crossings', () => {
    const len = { median: 1000, sd: 10 },
      txt = 'Il veicolo A passa per primo';
    expect(rawB(featuresOf(txt, 1, 5, 1), 3, len)).toBeCloseTo(0, 9); // sign chapter
    expect(rawB(featuresOf(txt, 1, 5, 12), 3, len)).toBeCloseTo(W.fig, 9);
    expect(rawB(featuresOf(txt, 1, 5, 13), 3, len)).toBeCloseTo(W.figCrossing, 9);
  });
  it('length adds at most lenCap', () => {
    const f = featuresOf('x'.repeat(5000), 1, 0, 0);
    expect(rawB(f, 3, { median: 100, sd: 20 })).toBeCloseTo(W.lenCap, 9);
  });
});

describe('priors: rating files', () => {
  it('reads 1-based name keys, 0-based index keys, and defaults missing subtopics to 3', () => {
    const files: RatingFile[] = [
      { name: 'a.json', data: { '1|Alfa': { r: 5 }, '1|Beta': { r: 1 } } },
      { name: 'b.json', data: { '2|0': { r: 4, name: 'Delta' }, '2|1': { r: 2, name: 'Epsilon' }, '2|2': { r: 2, name: 'Zeta' } } },
    ];
    const { ratings, report } = resolveRatings(subs, files);
    expect(ratings['0:0']).toBe(5);
    expect(ratings['0:1']).toBe(1);
    expect(ratings['2:0']).toBe(4);
    expect(ratings['1:0']).toBe(DEFAULT_RATING);
    expect(report.missing).toEqual(['1:0']);
    expect(report.files.map((f) => f.base)).toEqual([1, 0]);
    expect(report.rated).toBe(5);
  });
  it('averages a subtopic rated in two files and lists it', () => {
    const { ratings, report } = resolveRatings(subs, [
      { name: 'a', data: { '2|Gamma': { r: 2 } } },
      { name: 'b', data: { '2|Gamma': { r: 4 } } },
    ]);
    expect(ratings['1:0']).toBe(3);
    expect(report.overlaps).toEqual(['1:0']);
  });
  it('rejects ratings outside 1-5', () => {
    const { report } = resolveRatings(subs, [{ name: 'a', data: { '1|Alfa': { r: 9 } } }]);
    expect(report.unresolved).toEqual(['a:1|Alfa']);
  });
});

describe('priors: content/priors.json', () => {
  it('covers every verified item, centred at 0, clamped to ±1.5', () => {
    const e = eb(),
      bs = Object.values(priors.items).map((x) => x[0]);
    expect(Object.keys(priors.items).length).toBe(e.n);
    expect(Math.max(...bs.map(Math.abs))).toBeLessThanOrEqual(B_CLAMP);
    expect(Math.abs(bs.reduce((a, b) => a + b, 0) / bs.length)).toBeLessThan(0.02);
  });
  it('is deterministic: same input, same bytes', () => {
    const r: Record<string, number> = {};
    bank.chapters.forEach((c: { subs: string[] }, ci: number) => c.subs.forEach((_s, si) => (r[ci + ':' + si] = 3)));
    expect(JSON.stringify(buildPriors(bank, r))).toBe(JSON.stringify(buildPriors(bank, r)));
  });
  it('quota table: 25 chapters sum to 30 with five doubles', () => {
    const q = quotaTable(25);
    expect(q.reduce((a, b) => a + b, 0)).toBe(30);
    expect(q.filter((x) => x === 2).length).toBe(5);
  });
});
