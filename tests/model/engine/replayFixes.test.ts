// V1-V4 of the replay review (imported paper answers, the learner's recall weight, pass chance over the skill draws,
// the predictive range of one exam). Synthetic histories only.
import { describe, expect, it } from 'vitest';
import { buildPlan, CHECK_N, DEFAULT_OPTS, EXPECTED_TUNE, expected, expectedMid, joinRecall, replay, seededRng } from '../../../src/model/engine';
import { DAY, eb, ev, T0, TZ } from './fixture';

const B = eb();
const qs = B.qid.slice(0, 400);
/** 300 paper answers 100 to 40 days ago, right with probability pr. */
function paper(pr: number) {
  const r = seededRng(9);
  return qs.slice(0, 300).map((q, k) => ev(q, r() < pr ? 1 : 0, T0 - 100 * DAY + k * 0.2 * DAY, 'i', { sid: 'paper' + Math.floor(k / 30), seq: k % 30 }));
}

describe("V1: imported paper answers (mode 'i')", () => {
  it('move the level, but are no study answers: no memory, not counted, no study day, no series point', () => {
    const st = replay(B, paper(0.95), TZ),
      st0 = replay(B, [], TZ);
    expect(st.n).toBe(0);
    expect(st.nImport).toBe(300);
    expect(Object.keys(st.days)).toEqual([]);
    expect(st.series).toEqual([]);
    expect([...st.items.values()].every((it) => it.mem === null && !it.tracked)).toBe(true);
    expect(st.a.g.mu).toBeGreaterThan(st0.a.g.mu);
    expect(replay(B, paper(0.4), TZ).a.g.mu).toBeLessThan(st0.a.g.mu);
  });
  it('with importWeight 0 they change nothing (the engine before V1)', () => {
    const app = qs.slice(300, 340).map((q, k) => ev(q, k % 3 ? 1 : 0, T0 + k * 60000));
    const off = { ...DEFAULT_OPTS, importWeight: 0 },
      a = replay(B, [...paper(0.9), ...app], TZ, off),
      b = replay(B, app, TZ, off);
    expect(a.a.g).toEqual(b.a.g);
    expect(a.n).toBe(b.n);
    expect(a.series).toEqual(b.series);
  });
  it('older paper evidence is wider when the app starts (age discount)', () => {
    const near = paper(0.9).map((e) => ({ ...e, ts: e.ts + 90 * DAY })),
      first = ev(qs[350]!, 1, T0 + 1000);
    expect(replay(B, [...paper(0.9), first], TZ).a.g.v).toBeGreaterThan(replay(B, [...near, first], TZ).a.g.v);
  });
});

describe('V2: the learner’s recall weight', () => {
  /** Miss an item, then miss it again right away, for many items: recall after a lapse far below FSRS. */
  const reMiss = qs.slice(0, 80).flatMap((q, k) => [ev(q, 0, T0 + k * 120000), ev(q, 0, T0 + k * 120000 + 30000, 'r')]);
  it('falls below 1 for items missed before when re-asks after a miss keep failing', () => {
    const st = replay(B, reMiss, TZ);
    expect(st.a.rs).toBeDefined();
    expect(st.a.rs![0]).toBeLessThan(1);
    expect(replay(B, reMiss, TZ, { ...DEFAULT_OPTS, recallFit: false }).a.rs).toBeUndefined();
  });
  it('weight 0 is the skill alone; no weight is the shipped join', () => {
    const st = replay(B, reMiss, TZ),
      it0 = st.items.get(qs[0]!)!;
    expect(joinRecall(0.7, it0, T0 + 80 * 120000, DEFAULT_OPTS, [0, 0])).toBeCloseTo(0.7, 12);
    expect(joinRecall(0.7, it0, T0 + 80 * 120000, DEFAULT_OPTS)).toBeGreaterThanOrEqual(0.7);
  });
});

describe('V3, V4: pass chance and the range of one exam', () => {
  const st = replay(B, qs.slice(0, 120).map((q, k) => ev(q, k % 4 ? 1 : 0, T0 + k * 60000, k < 60 ? 'c' : 'p')), TZ);
  it('the predictive range holds the rounded E and is at least as wide as the band of E', () => {
    const x = expected(B, st, { now: T0 + DAY }, seededRng(3));
    expect(x.plo).toBeLessThanOrEqual(Math.round(x.mid));
    expect(x.phi).toBeGreaterThanOrEqual(Math.round(x.mid));
    expect(x.phi - x.plo).toBeGreaterThanOrEqual(Math.floor(x.hi - x.lo));
    expect(x.pass).toBeGreaterThanOrEqual(0);
    expect(x.pass).toBeLessThanOrEqual(1);
  });
  it('pass is the pass chance at the mean (passAvg off, the shipped value); on, the average over the draws', () => {
    const off = expected(B, st, { now: T0 + DAY }, seededRng(3));
    expect(off.pass).toBe(off.passMid);
    EXPECTED_TUNE.passAvg = true;
    try {
      const on = expected(B, st, { now: T0 + DAY }, seededRng(3));
      expect(on.passMid).toBe(off.passMid);
      // far from the bar the average over draws is above the value at the mean (the tail of better draws)
      expect(on.pass).toBeGreaterThanOrEqual(on.passMid);
    } finally {
      EXPECTED_TUNE.passAvg = false;
    }
  });
});

describe('M-18 (V1): a synthetic learner with 30 paper mocks and 60 topic sheets', () => {
  const r = seededRng(18);
  // 30 mocks of 30 statements and 60 topic sheets of 20, over the 120 days before the app, about 9 in 10 right
  const mocks = Array.from({ length: 30 }, (_, m) =>
      B.qid.slice((m * 30) % 3000, ((m * 30) % 3000) + 30).map((q, k) => ev(q, r() < 0.9 ? 1 : 0, T0 - (120 - m * 2) * DAY + k * 1000, 'i', { sid: 'paper-m' + m, seq: k })),
    ).flat(),
    sheets = Array.from({ length: 60 }, (_, t) =>
      B.qid.slice(3000 + ((t * 20) % 3000), 3000 + ((t * 20) % 3000) + 20).map((q, k) => ev(q, r() < 0.9 ? 1 : 0, T0 - (119 - t * 2) * DAY + k * 1000, 'i', { sid: 'paper-s' + t, seq: k })),
    ).flat(),
    history = [...mocks, ...sheets];
  it('E on opening the app is well below a new learner, with no study answer, pace, mock or memory card from paper', () => {
    const st = replay(B, history, TZ),
      st0 = replay(B, [], TZ);
    expect(st.nImport).toBe(30 * 30 + 60 * 20);
    expect(st.n).toBe(0);
    expect(st.pace).toEqual([]);
    expect(Object.keys(st.mocks)).toEqual([]);
    expect(Object.keys(st.days)).toEqual([]);
    expect([...st.items.values()].every((it) => it.mem === null && !it.tracked)).toBe(true);
    const e = expectedMid(B, st, T0),
      e0 = expectedMid(B, st0, T0);
    expect(e).toBeLessThan(e0 - 1);
    // with the import weight at 0 (the engine before V1) the paper history is ignored
    expect(expectedMid(B, replay(B, history, TZ, { ...DEFAULT_OPTS, importWeight: 0 }), T0)).toBeCloseTo(e0, 6);
  });
  it('imported answers count toward the CHECK_N answers a first mock needs (M-21)', () => {
    const st = replay(B, history, TZ),
      plan = buildPlan(B, st, { minutes: 30, checkState: 'done' }, { now: T0, tzOffsetMin: 0 });
    expect(st.n).toBeLessThan(CHECK_N);
    expect(plan.blocks.some((b) => b.exam)).toBe(true);
    // with no history at all there is no mock yet
    expect(buildPlan(B, replay(B, [], TZ), { minutes: 30, checkState: 'done' }, { now: T0, tzOffsetMin: 0 }).blocks.some((b) => b.exam)).toBe(false);
  });
});

describe('M-19 (V2): the recall weight moves only on enough evidence', () => {
  it('re-asks that go right keep the shipped join (weight 1)', () => {
    const ok = qs.slice(0, 80).flatMap((q, k) => [ev(q, 0, T0 + k * 120000), ev(q, 1, T0 + k * 120000 + 30000, 'r')]);
    expect(replay(B, ok, TZ).a.rs).toBeUndefined();
  });
  it('fewer than 30 repeats never move it', () => {
    const few = qs.slice(0, 20).flatMap((q, k) => [ev(q, 0, T0 + k * 120000), ev(q, 0, T0 + k * 120000 + 30000, 'r')]);
    expect(replay(B, few, TZ).a.rs).toBeUndefined();
  });
});
