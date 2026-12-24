// Stats (D-72): every derived number of the page, from the pure builders and the engine additions.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { addDay, dayOf, expected, initState, replay, seededRng, subSkill, type Ev } from '../../src/model/engine';
import {
  CALIBRATION_GATE,
  STATS_BANNED,
  calibration,
  countQuantile,
  dayRows,
  errorsRange,
  howSure,
  lastDays,
  medianOf,
  of10,
  passOf10,
  readSnapshots,
  seriesRows,
  snapshotPatch,
  weekRows,
} from '../../src/model/stats';
import { DAY, eb, ev, T0, TZ } from './engine/fixture';

const snap = (mid: number, open = 0) => ({ mid, lo: Math.max(0, mid - 2), hi: mid + 2, pass: 0.5, open });

describe('daily snapshot (statsDaily)', () => {
  it('adds a day once: a second write the same day is null', () => {
    const p = snapshotPatch(undefined, '2027-01-04', snap(5));
    expect(p).toEqual({ '2027-01-04': snap(5) });
    expect(snapshotPatch(p, '2027-01-04', snap(4))).toBeNull();
  });
  it('keeps the latest 365 days: the oldest are removed by null', () => {
    const cur: Record<string, unknown> = {};
    for (let k = 0; k < 365; k++) cur[addDay('2026-01-01', k)] = snap(5);
    const p = snapshotPatch(cur, addDay('2026-01-01', 365), snap(4))!;
    expect(p['2026-01-01']).toBeNull();
    expect(Object.values(p).filter((x) => x === null)).toHaveLength(1);
    expect(p[addDay('2026-01-01', 365)]).toEqual(snap(4));
  });
  it('reads only well-formed days', () => {
    expect(readSnapshots({ '2027-01-04': snap(3), bad: snap(1), '2027-01-05': { mid: 'x' }, '2027-01-06': null })).toEqual({ '2027-01-04': snap(3) });
    expect(readSnapshots([1, 2])).toEqual({});
    expect(readSnapshots(null)).toEqual({});
  });
});

describe('the exam card numbers', () => {
  it('errorsRange is E rounded with the 10th and 90th percentile of the error count, lo <= mid <= hi', () => {
    const dist = [0.05, 0.1, 0.2, 0.3, 0.2, 0.1, 0.05];
    expect(countQuantile(dist, 0.1)).toBe(1);
    expect(countQuantile(dist, 0.9)).toBe(5);
    expect(errorsRange(3.4, dist)).toEqual({ mid: 3, lo: 1, hi: 5 });
    expect(errorsRange(0.2, [1])).toEqual({ mid: 0, lo: 0, hi: 0 });
  });
  it('pass chance as about n of 10, integers, lo <= n <= hi', () => {
    expect(passOf10(0.64, 0.41, 0.83)).toEqual({ n: 6, lo: 4, hi: 8, top: false, bottom: false });
    expect(passOf10(0.5, 0.6, 0.4)).toEqual({ n: 5, lo: 5, hi: 5, top: false, bottom: false });
  });
  it('the shown pass count stays within 1 to 9 (D-75): never "10 of 10" nor "0 of 10"', () => {
    expect(passOf10(0.97)).toEqual({ n: 9, lo: 9, hi: 9, top: true, bottom: false });
    expect(passOf10(1, 0.9, 1)).toEqual({ n: 9, lo: 9, hi: 9, top: true, bottom: false });
    expect(passOf10(0.92, 0.7, 0.99)).toEqual({ n: 9, lo: 7, hi: 9, top: false, bottom: false });
    expect(passOf10(0.02)).toEqual({ n: 1, lo: 1, hi: 1, top: false, bottom: true });
    expect(passOf10(0, 0, 0.3)).toEqual({ n: 1, lo: 1, hi: 3, top: false, bottom: true });
    expect(passOf10(0.5, 0, 1)).toEqual({ n: 5, lo: 1, hi: 9, top: false, bottom: false });
    for (let p = 0; p <= 1; p += 0.01) {
      const r = passOf10(p, Math.max(0, p - 0.2), Math.min(1, p + 0.2));
      expect(r.lo).toBeGreaterThanOrEqual(1);
      expect(r.hi).toBeLessThanOrEqual(9);
      expect(r.lo).toBeLessThanOrEqual(r.n);
      expect(r.n).toBeLessThanOrEqual(r.hi);
      expect(r.top).toBe(Math.round(10 * p) >= 10);
      expect(r.bottom).toBe(Math.round(10 * p) <= 0);
    }
  });
  it('"9 or more" and "1 or fewer" only at the unclamped ends, round(10 x pass) of 10 or 0 (D-76)', () => {
    expect(passOf10(0.86)).toMatchObject({ n: 9, top: false, bottom: false });
    expect(passOf10(0.96)).toMatchObject({ n: 9, top: true, bottom: false });
    expect(passOf10(0.12)).toMatchObject({ n: 1, top: false, bottom: false });
    expect(passOf10(0.03)).toMatchObject({ n: 1, top: false, bottom: true });
  });
  it('out of 10 with its range, no decimals', () => {
    const r = of10(0.734, 0.61, 0.86);
    expect(r).toEqual({ mid: 7, lo: 6, hi: 9 });
    for (const x of Object.values(r)) expect(Number.isInteger(x)).toBe(true);
  });
});

describe('how sure', () => {
  it('2 or less fairly sure, 3 to 5 not sure yet, wider or under 3 answers too few', () => {
    expect(howSure({ lo: 7, hi: 9 }, 20)).toBe('fair');
    expect(howSure({ lo: 5, hi: 8 }, 20)).toBe('unsure');
    expect(howSure({ lo: 4, hi: 9 }, 20)).toBe('unsure');
    expect(howSure({ lo: 3, hi: 9 }, 20)).toBe('few');
    expect(howSure({ lo: 8, hi: 8 }, 2)).toBe('few');
  });
});

describe('practice rows', () => {
  const days = lastDays('2027-01-28', 28, addDay);
  const at = (d: string, h = 9) => Date.parse(`${d}T0${h}:00:00Z`);
  const evs = [
    { ts: at('2027-01-28'), mode: 'p', ok: 1 as const, ms: 30000 },
    { ts: at('2027-01-28'), mode: 'p', ok: 0 as const, ms: 30000 },
    { ts: at('2027-01-28'), mode: 'c', ok: 1 as const, ms: 30000 },
    { ts: at('2027-01-27'), mode: 'w', ok: 1 as const, ms: 200000, dk: 1 as const },
    { ts: at('2026-12-01'), mode: 'p', ok: 1 as const, ms: 30000 },
  ];
  const dayOfUtc = (ts: number) => dayOf(ts, { tzOffsetMin: 0 });
  it('28 slots, oldest first; a day with no answers is an empty slot', () => {
    const r = dayRows(evs, days, dayOfUtc);
    expect(r).toHaveLength(28);
    expect(r[0]!.day).toBe('2027-01-01');
    expect(r[27]).toEqual({ day: '2027-01-28', answers: 3, minutes: 2, answered: 2, right: 1 });
    // "Non lo so" is never right; one answer's time is capped at 2 minutes
    expect(r[26]).toEqual({ day: '2027-01-27', answers: 1, minutes: 2, answered: 1, right: 0 });
    expect(r.slice(0, 26).every((d) => d.answers === 0)).toBe(true);
  });
  it('weeks of 7 days ending today, oldest first', () => {
    const rows = dayRows(evs, lastDays('2027-01-28', 56, addDay), dayOfUtc);
    const w = weekRows(rows, 8);
    expect(w).toHaveLength(8);
    expect(w[7]).toEqual({ start: '2027-01-22', answered: 3, right: 1 });
    expect(w[0]!.start).toBe('2026-12-04');
  });
  it('median minutes', () => {
    expect(medianOf([])).toBe(0);
    expect(medianOf([30, 10, 20])).toBe(20);
    expect(medianOf([10, 21])).toBe(16);
  });
});

describe('the day-by-day series', () => {
  it('lines the engine series up with the study days, closes on today, and takes the band from snapshots only', () => {
    const active = ['2027-01-01', '2027-01-02', '2027-01-04', '2027-01-05'];
    // three boundaries: the ends of 01, 02 and 04
    const series: [number, number][] = [
      [60, 12],
      [90, 10],
      [120, 8],
    ];
    const rows = seriesRows(active, series, { day: '2027-01-05', mid: 7.04, lo: 4, hi: 10 }, { '2027-01-04': snap(8) }, [{ day: '2027-01-04', errors: 6 }]);
    expect(rows.map((r) => r.day)).toEqual(['2027-01-01', '2027-01-02', '2027-01-04', '2027-01-05']);
    expect(rows.map((r) => r.mid)).toEqual([12, 10, 8, 7]);
    expect(rows[0]!.lo).toBeNull();
    expect(rows[2]).toMatchObject({ lo: 6, hi: 10, mockErrors: [6] });
    expect(rows[3]).toMatchObject({ lo: 4, hi: 10 });
  });
  it('a series cut to its last points keeps the latest days', () => {
    const active = ['2027-01-01', '2027-01-02', '2027-01-03', '2027-01-04'];
    const rows = seriesRows(active, [[1, 9]], { day: '2027-01-06', mid: 5, lo: 3, hi: 8 }, {}, []);
    // only the boundary after 01-03 is kept; 01-04 (no boundary yet) has no snapshot
    expect(rows.map((r) => [r.day, r.mid])).toEqual([
      ['2027-01-03', 9],
      ['2027-01-06', 5],
    ]);
  });
});

describe('does the app guess right (calibration card)', () => {
  const drawn = (n: number, seed: number, flip = 0) => {
    const r = seededRng(seed);
    return Array.from({ length: n }, () => {
      const p = 0.35 + 0.63 * r();
      return { p, ok: r() < p - flip };
    });
  };
  it('hidden before 300 answers', () => {
    expect(calibration(drawn(299, 1))).toBeNull();
    expect(calibration(drawn(299, 1), CALIBRATION_GATE)).not.toBeNull();
  });
  it('outcomes drawn from the guesses: |gap| <= 0.5 in 10 on 2,000 answers, verdict "match"', () => {
    const c = calibration(drawn(2000, 7))!;
    expect(Math.abs(c.gap!)).toBeLessThanOrEqual(0.5);
    expect(c.verdict).toBe('match');
    expect(c.bins.map((b) => b.group)).toEqual([4, 5, 6, 7, 8, 9]);
    for (const b of c.bins) expect(Math.abs(b.actual - b.expected)).toBeLessThanOrEqual(1);
  });
  it('outcomes flipped toward wrong: "too hopeful"; toward right: "too careful"', () => {
    expect(calibration(drawn(2000, 8, 0.2))!.verdict).toBe('hopeful');
    expect(calibration(drawn(2000, 9, -0.2))!.verdict).toBe('careful');
  });
  it('groups with under 30 answers are not shown', () => {
    const preds = [...Array.from({ length: 300 }, () => ({ p: 0.8, ok: true })), ...Array.from({ length: 29 }, () => ({ p: 0.5, ok: false }))];
    const c = calibration(preds)!;
    expect(c.bins.map((b) => b.group)).toEqual([8]);
  });
});

describe('engine additions (additive: E, lo and hi unchanged)', () => {
  const B = eb();
  const evs: Ev[] = [];
  for (let k = 0; k < 120; k++) evs.push(ev(B.qid[(k * 37) % B.n]!, k % 3 ? 1 : 0, T0 + k * 30000, k < 60 ? 'c' : 'p', k % 11 === 0 ? { dk: 1 } : {}));
  const st = replay(B, evs, TZ);
  const clock = { now: T0 + DAY, tzOffsetMin: 0 };

  it('per-chapter and pass ranges hold the point values: lo <= value <= hi', () => {
    const E = expected(B, st, clock, seededRng(3));
    expect(E.pwLo).toHaveLength(B.chapters);
    E.pw.forEach((p, c) => {
      expect(E.pwLo![c]!).toBeLessThanOrEqual(p);
      expect(E.pwHi![c]!).toBeGreaterThanOrEqual(p);
    });
    expect(E.passLo!).toBeLessThanOrEqual(E.pass);
    expect(E.passHi!).toBeGreaterThanOrEqual(E.pass);
  });
  it('the same seed gives the same E, lo and hi (the extra outputs draw nothing more)', () => {
    const a = expected(B, st, clock, seededRng(3)),
      b = expected(B, st, clock, seededRng(3));
    expect([a.mid, a.lo, a.hi]).toEqual([b.mid, b.lo, b.hi]);
  });
  it('subSkill: a rule chance right in [0.5, 1] with lo <= p <= hi', () => {
    for (const key of [...B.bySub.keys()].slice(0, 40)) {
      const s = subSkill(st.a, B, key, st.opts);
      expect(s.p).toBeGreaterThanOrEqual(0.5);
      expect(s.p).toBeLessThanOrEqual(1);
      expect(s.lo).toBeLessThanOrEqual(s.p);
      expect(s.hi).toBeGreaterThanOrEqual(s.p);
    }
  });
  it('onPredict sees every answer outside the check that is not "Non lo so", and changes nothing in the state', () => {
    const seen: Ev[] = [];
    const st2 = replay(B, evs, TZ, undefined, undefined, (e) => seen.push(e));
    expect(seen.length).toBe(evs.filter((e) => e.mode !== 'c' && !e.dk).length);
    expect(st2.n).toBe(st.n);
    expect(st2.a.g).toEqual(st.a.g);
    expect(st2.a.ch).toEqual(st.a.ch);
    const init = initState(B);
    expect(init.n).toBe(0);
  });
  it('each guess is made before its answer: flipping an outcome never changes its own guess', () => {
    const run = (list: Ev[]) => {
      const ps: number[] = [];
      replay(B, list, TZ, undefined, undefined, (_e, p) => ps.push(p));
      return ps;
    };
    const last = evs.length - 1;
    const flipped = evs.map((e, i) => (i === last ? { ...e, ok: (1 - e.ok) as 0 | 1 } : e));
    const a = run(evs),
      b = run(flipped);
    expect(b[b.length - 1]).toBe(a[a.length - 1]);
  });
});

describe('no model words on screen (D-72)', () => {
  const load = (f: string) => JSON.parse(readFileSync(join(process.cwd(), 'src', 'i18n', f), 'utf8')) as Record<string, string>;
  for (const f of ['en.json', 'it.json']) {
    it(`stats.* strings in ${f}`, () => {
      const d = load(f);
      const keys = Object.keys(d).filter((k) => k.startsWith('stats.') || k.startsWith('nav.sub.') || k === 'screen.stats');
      expect(keys.length).toBeGreaterThan(100);
      for (const k of keys) for (const w of STATS_BANNED) expect(`${k}: ${d[k]!.toLowerCase()}`).not.toMatch(new RegExp(`\\b${w}\\b`));
      // never a percentage on this page
      for (const k of keys) expect(d[k]).not.toMatch(/%/);
    });
  }
});
