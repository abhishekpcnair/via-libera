// Degenerate inputs found in the engine audit (docs/test-reports/engine-audit.md): a learner with no answers, all right,
// all wrong, an exam tomorrow or ten years away, 5 minutes a day, and damaged rows in the answer log.
import { describe, expect, it } from 'vitest';
import {
  buildPlan, createEngine, dayOf, DEFAULT_OPTS, effectiveMinutes, margin, initAbility, pCorrect, planGoal, PRIOR, seededRng, studyDays, update,
  type Engine, type EngineState, type Ev, type GoalStatus,
} from '../../../src/model/engine';
import { bank, DAY, priors, T0 } from './fixture';

const eng: Engine = createEngine(bank, priors),
  eb = eng.eb,
  TZ = { tzOffsetMin: 60 },
  clock = (now: number) => ({ now, tzOffsetMin: 60 }),
  iso = (t: number) => dayOf(t, TZ);

/** A history built through the engine's own plan: `minutes` a day for `days` days, answers from `answer`. */
function history(days: number, minutes: number, answer: (mode: string, rng: () => number) => { ok: 0 | 1; dk?: 0 | 1 }): { st: EngineState; evs: Ev[] } {
  const st = eng.replay([], TZ),
    evs: Ev[] = [],
    rng = seededRng(5);
  let seq = 0;
  const push = (qid: string, mode: string, ts: number, sid: string) => {
    const a = answer(mode, rng),
      ev: Ev = { sid, seq: seq++, qid, ok: a.ok, ms: 20000, changed: 0, mode, ts, dk: a.dk ?? 0 };
    evs.push(ev);
    eng.answer(st, ev, TZ);
  };
  for (let d = 0; d < days; d++) {
    let t = T0 + d * DAY,
      left = Math.round((minutes * 60) / 20);
    if (d === 0) {
      const asked: string[] = [];
      for (let k = 0; k < 60; k++) {
        const q = eng.nextCheckItem(st, asked, rng);
        if (!q) break;
        asked.push(q);
        push(q, 'c', t, 'check');
        t += 22000;
      }
    }
    const plan = eng.plan(st, { minutes, checkState: 'done' }, clock(t));
    for (const b of plan.blocks)
      for (const q of b.items) {
        if (left-- <= 0 && !b.exam) break;
        push(q, b.mode, t, b.exam ? 'mock' + d : 's' + d);
        t += 22000;
      }
  }
  return { st, evs };
}

function finiteState(st: EngineState): void {
  const nums: number[] = [st.a.g.mu, st.a.g.v, st.a.read.mu, st.a.read.v, st.lastTs];
  for (const c of st.a.ch) nums.push(c.mu, c.v);
  for (const k in st.a.sub) nums.push(st.a.sub[k]!.mu, st.a.sub[k]!.v);
  for (const it of st.items.values()) {
    nums.push(it.delta.mu, it.delta.v);
    if (it.mem) nums.push(it.mem.s, it.mem.d, it.mem.due);
  }
  for (const d in st.days) nums.push(st.days[d]!.ms);
  for (const s of st.series) nums.push(s[0], s[1]);
  for (const x of st.pace) nums.push(x);
  expect(nums.every((x) => Number.isFinite(x))).toBe(true);
}

/** Every view the screens read, at `now`, with the invariants of TEST-PLAN section 2. */
function views(st: EngineState, now: number): void {
  finiteState(st);
  for (let i = 0; i < eb.n; i++) {
    const p = pCorrect(st.a, eb, i, st.items.get(eb.qid[i]!), { now }, st.opts);
    if (!(p >= 0.02 && p <= 0.98)) throw new Error(`P(correct) ${p} for ${eb.qid[i]}`);
  }
  const E = eng.expected(st, clock(now), seededRng(1));
  expect(E.mid).toBeGreaterThanOrEqual(0);
  expect(E.mid).toBeLessThanOrEqual(30);
  expect(E.lo).toBeLessThanOrEqual(E.mid);
  expect(E.hi).toBeGreaterThanOrEqual(E.mid);
  expect(E.hi).toBeLessThanOrEqual(30);
  expect(E.pass).toBeGreaterThanOrEqual(0);
  expect(E.pass).toBeLessThanOrEqual(1);
  const today = iso(now),
    dates = [null, today, iso(now + DAY), iso(now + 3650 * DAY), iso(now - DAY)];
  for (const minutes of [5, 30, 120])
    for (const examDate of dates) {
      const g = eng.goal(st, { minutes, examDate }, clock(now), seededRng(2));
      expect(Number.isFinite(g.hours.lo) && Number.isFinite(g.hours.mid) && Number.isFinite(g.hours.hi)).toBe(true);
      expect(g.hours.lo).toBeLessThanOrEqual(g.hours.hi);
      expect(g.effective).toBeGreaterThan(0);
      expect(g.effective).toBeLessThanOrEqual(minutes);
      expect(g.target.minutes).toBeGreaterThanOrEqual(5);
      expect(g.target.answers).toBeGreaterThanOrEqual(5);
      options(g.status, examDate, today);
      // the status follows from the top of the hours range (with the far-date margin) and the effective minutes, and nothing else
      if (examDate && examDate >= today) {
        const left = Math.round((Date.parse(examDate) - Date.parse(today)) / DAY);
        // with the early-read margin below 20 study days (D-80)
        expect(g.status.kind).toBe(g.hours.hi * 60 * margin(left, g.hours.early) <= left * Math.max(1, g.effective) ? 'onTrack' : 'unreachable');
      }
    }
  for (const minutes of [5, 30, 120]) {
    const plan = eng.plan(st, { minutes, checkState: st.checkN >= 60 ? 'done' : 'none' }, clock(now)),
      items = plan.blocks.flatMap((b) => b.items);
    expect(plan.blocks.length).toBeGreaterThan(0);
    expect(new Set(items).size).toBe(items.length);
    for (const b of plan.blocks) if (!b.exam) expect(b.items.length).toBeLessThanOrEqual(10);
    if (st.checkN >= 60) {
      expect(items.length).toBeGreaterThan(0);
      const nonMock = plan.blocks.filter((b) => !b.exam).flatMap((b) => b.items).length;
      expect(nonMock).toBeLessThanOrEqual(plan.slots);
    }
  }
}
function options(s: GoalStatus, examDate: string | null, today: string): void {
  if (!examDate) expect(s.kind).toBe('noDate');
  else if (examDate < today) expect(s.kind).toBe('past');
  else expect(['onTrack', 'unreachable']).toContain(s.kind);
  if (s.kind === 'noDate') expect(s.lo <= s.hi && s.lo >= today).toBe(true);
  if (s.kind === 'unreachable') {
    // one or two options, never zero; the move date is after the exam date; more minutes never pass 120
    // B-03 (D-80): no move date in a first guess or past the theory-exam window
    if (s.moveTo !== undefined) expect(s.moveTo > s.date).toBe(true);
    if (s.addMinutes !== undefined) {
      expect(s.addMinutes).toBeGreaterThanOrEqual(5);
      expect(s.effective + s.addMinutes).toBeLessThanOrEqual(121);
    }
  }
}

describe('audit: learners at the edges', () => {
  it('a learner with no answers: every view is finite and the goal has an answer for every date', () => {
    const st = eng.replay([], TZ);
    views(st, T0);
    const g = eng.goal(st, { minutes: 30, examDate: iso(T0 + DAY) }, clock(T0), seededRng(2));
    expect(g.status.kind).toBe('unreachable'); // a new learner cannot be ready tomorrow
    expect(g.hours.firstGuess).toBe(true);
    expect(eng.goal(st, { minutes: 5, examDate: iso(T0 + 3650 * DAY) }, clock(T0), seededRng(2)).status.kind).toBe('onTrack');
  });
  it('every answer right for 6 days: E falls, nothing is tracked, the goal is on track', () => {
    const { st } = history(6, 30, () => ({ ok: 1 })),
      now = T0 + 6 * DAY;
    views(st, now);
    expect(Array.from(st.items.values()).some((x) => x.tracked)).toBe(false);
    const E = eng.expected(st, clock(now), seededRng(1));
    expect(E.mid).toBeLessThan(1.8);
    expect(E.mid).toBeGreaterThanOrEqual(0.6 - 1e-9); // P is clamped at 0.98, so E cannot go under 30 × 0.02
    expect(eng.goal(st, { minutes: 30, examDate: iso(now + DAY) }, clock(now), seededRng(2)).status.kind).toBe('onTrack');
  });
  it('every answer wrong for 6 days: E stays high, a near date is unreachable, the plan still has work', () => {
    const { st } = history(6, 30, () => ({ ok: 0 })),
      now = T0 + 6 * DAY;
    views(st, now);
    const E = eng.expected(st, clock(now), seededRng(1));
    expect(E.mid).toBeGreaterThan(10);
    expect(E.mid).toBeLessThanOrEqual(15 + 1e-9); // the 0.5 guessing floor caps E at 15
    expect(E.pass).toBeLessThan(0.01);
    expect(eng.goal(st, { minutes: 30, examDate: iso(now + 7 * DAY) }, clock(now), seededRng(2)).status.kind).toBe('unreachable');
  });
  it('"Non lo so" on the whole check, then wrong: same invariants, items enter review as new to you', () => {
    const { st } = history(3, 30, (mode) => ({ ok: 0, dk: mode === 'c' ? 1 : 0 }));
    views(st, T0 + 3 * DAY);
    expect(Array.from(st.items.values()).filter((x) => x.newToYou).length).toBe(60);
  });
  it('5 minutes a day for 12 days: a short plan every day, a truthful effective time', () => {
    const { st } = history(12, 5, (_m, r) => ({ ok: r() < 0.7 ? 1 : 0 })),
      now = T0 + 12 * DAY;
    views(st, now);
    const plan = eng.plan(st, { minutes: 5, checkState: 'done' }, clock(now)),
      n = plan.blocks.flatMap((b) => b.items).length;
    expect(n).toBeGreaterThanOrEqual(5);
    expect(n).toBeLessThanOrEqual(20);
    expect(plan.blocks.some((b) => b.exam)).toBe(false); // a 20-minute mock does not fit in 5 minutes
  });
  it('incremental state equals a replay of the same log for the all-wrong learner', () => {
    const { st, evs } = history(4, 30, () => ({ ok: 0 })),
      re = eng.replay(evs, TZ);
    expect(JSON.stringify(re.a)).toBe(JSON.stringify(st.a));
    expect(JSON.stringify(Array.from(re.items))).toBe(JSON.stringify(Array.from(st.items)));
    expect(re.series).toEqual(st.series);
  });
});

describe('audit: damaged input does not break the state', () => {
  const base = history(6, 30, (_m, r) => ({ ok: r() < 0.8 ? 1 : 0 })).evs,
    last = base[base.length - 1]!,
    q = eb.qid[0]!,
    row = (patch: Record<string, unknown>): Ev => ({ sid: 'bad', seq: 1, qid: q, ok: 1, ms: 20000, changed: 0, mode: 'w', ts: last.ts + DAY, ...patch }) as Ev;
  it.each([['NaN', NaN], ['undefined', undefined], ['Infinity', Infinity], ['a string', '2027-01-05']])('a row whose time is %s is left out, like an unknown question', (_n, ts) => {
    const clean = eng.replay(base, TZ),
      st = eng.replay(base.concat([row({ ts })]), TZ);
    expect(st.n).toBe(clean.n);
    expect(JSON.stringify(st.a)).toBe(JSON.stringify(clean.a));
    finiteState(st);
  });
  it.each([['NaN', NaN], ['undefined', undefined], ['negative', -5000], ['Infinity', Infinity]])('a row whose answer time is %s still counts as an answer and keeps day totals and pace finite', (_n, ms) => {
    const st = eng.replay(base.concat([row({ ms }), row({ ms, qid: eb.qid[1]!, seq: 2, ts: last.ts + DAY + 30000 })]), TZ),
      now = last.ts + 2 * DAY;
    expect(st.n).toBe(base.length + 2);
    views(st, now);
    expect(studyDays(st.days).length).toBeGreaterThanOrEqual(6);
  });
  it('an exam date that cannot be read is treated as no date; minutes that are not a number do not throw', () => {
    const st = eng.replay(base, TZ),
      now = last.ts + DAY;
    for (const examDate of ['garbage', '2027-1-5', '05/01/2027', ' ']) expect(eng.goal(st, { minutes: 30, examDate }, clock(now), seededRng(2)).status.kind).toBe('noDate');
    const g = eng.goal(st, { minutes: NaN, examDate: iso(now + 10 * DAY) }, clock(now), seededRng(2));
    expect(['onTrack', 'unreachable']).toContain(g.status.kind);
    expect(Number.isFinite(g.target.minutes) && Number.isFinite(g.effective)).toBe(true);
    const plan = eng.plan(st, { minutes: NaN, checkState: 'done' }, clock(now));
    expect(Number.isFinite(plan.slots)).toBe(true);
    expect(plan.blocks.length).toBeGreaterThan(0);
    const direct = planGoal({ today: '2027-01-10', examDate: '2027-01-20', minutes: NaN, effective: NaN, hours: { lo: 1, mid: 2, hi: 3, firstGuess: false } });
    expect(direct.kind).toBe('unreachable');
  });
});

describe('audit: effective minutes (D-09)', () => {
  const day = (d: number) => `2027-01-${String(d).padStart(2, '0')}`,
    full = { ms: 30 * 60000, n: 80 };
  it('5 study days in a row from the first day: the learner studies 30 minutes, not 11', () => {
    const days: Record<string, { ms: number; n: number }> = {};
    for (let d = 10; d <= 14; d++) days[day(d)] = { ...full };
    expect(effectiveMinutes(days, day(15), 30)).toBeCloseTo(30, 6);
  });
  it('days skipped after the first day count as 0', () => {
    const days: Record<string, { ms: number; n: number }> = {};
    for (const d of [1, 3, 5, 7, 9]) days[day(d)] = { ...full };
    expect(effectiveMinutes(days, day(11), 30)).toBeCloseTo((5 * 30) / 10, 6);
  });
  it('the window is never longer than 14 calendar days and does not count today', () => {
    const days: Record<string, { ms: number; n: number }> = {};
    for (let d = 1; d <= 6; d++) days[day(d)] = { ...full };
    days[day(25)] = { ...full };
    days[day(26)] = { ms: 99 * 60000, n: 200 }; // today
    expect(effectiveMinutes(days, day(26), 30)).toBeCloseTo(30 / 14, 6);
  });
});

describe('audit: the facade and the options', () => {
  it('engine.plan is buildPlan with no hidden learning-rate scale: the gates test the same call the store makes', () => {
    const { st } = history(7, 30, (_m, r) => ({ ok: r() < 0.75 ? 1 : 0 })),
      c = clock(T0 + 7 * DAY),
      ctx = { minutes: 30, checkState: 'done' as const };
    expect(eng.plan(st, ctx, c)).toEqual(buildPlan(eb, st, ctx, c));
    expect(eng.plan(st, { ...ctx, rate: 0.5 }, c)).toEqual(buildPlan(eb, st, { ...ctx, rate: 0.5 }, c));
  });
  it('dkAsGuess (off by default, v0.2.0 link only): "Non lo so" lowers skill less than a wrong answer and never raises it', () => {
    const old = { ...DEFAULT_OPTS, guess: false },
      a0 = initAbility(eb, old),
      d0 = { mu: 0, v: PRIOR.delta },
      i = 0,
      on = { ...old, dkAsGuess: true },
      ev = { ok: 0 as const, mode: 'c', changed: 0 as const, dk: 1 as const };
    const wrong = update(a0, d0, eb, i, ev, old),
      guess = update(a0, d0, eb, i, ev, on);
    expect(guess.a.g.mu).toBeLessThan(a0.g.mu);
    expect(guess.a.g.mu).toBeGreaterThan(wrong.a.g.mu);
    const low = { ...a0, g: { mu: -6, v: 1 } }; // predicted below a blind guess: no evidence either way
    expect(update(low, d0, eb, i, ev, on).a.g.mu).toBeCloseTo(low.g.mu, 9);
    expect(DEFAULT_OPTS.dkAsGuess).toBeUndefined();
  });
});
