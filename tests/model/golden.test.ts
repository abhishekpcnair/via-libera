/// <reference types="node" />
/* eslint-disable @typescript-eslint/no-explicit-any */
// Golden parity for the ported planner (DEF-13). The owner's db.json is not available, so the fixtures are synthetic:
// seeded learner histories made by running the ported planner itself day by day (a seeded answerer studies whatever
// todayPlan proposes, mocks included), then todayPlan's output at a fixed "now" is pinned.
// Each fixture holds the inputs (answer log, mock results, prefs, now, the Math.random seed) and the expected output:
// plan size, budget and minutes, each block's id, mode, label, flags and its items (compared as a set, so a change in
// shuffle order alone does not fail), E and the current milestone.
// Regenerate after an intended change to src/model: GOLDEN_UPDATE=1 npx vitest run tests/model/golden.test.ts
// The histories use question ids from content/quiz.json only; no learner data is involved.
process.env.TZ = 'Europe/Rome'; // lday() and the planner's day logic use local time: pin it before any Date is made

import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { buildModel, currentMile, examDraw, indexBank, todayPlan } from '../../src/model';
import { seededRng } from '../../src/model/engine';

const DIR = join(process.cwd(), 'tests', 'model', 'golden'),
  UPDATE = process.env.GOLDEN_UPDATE === '1',
  DAY = 864e5,
  T0 = Date.UTC(2027, 1, 1, 9, 0, 0); // 10:00 in Rome; study runs during the day, so no answer crosses midnight
const B: any = indexBank(JSON.parse(readFileSync(join(process.cwd(), 'content', 'quiz.json'), 'utf8')), { words: [] });

type Event = [string, number, number, number, string, number, string];
interface Profile {
  name: string;
  seed: number;
  days: number;
  /** P(right) for an average statement at the start, and its gain per study day */
  skill: number;
  gain: number;
  budget: number;
  revise: boolean;
  /** share of days skipped */
  skip: number;
  /** days with no study at all, e.g. [10, 30] = a break from day 10 to day 29 */
  breakDays?: [number, number];
}
interface Fixture {
  profile: Profile;
  now: number;
  rngSeed: number;
  prefs: any;
  docs: { day: string; sessions: Record<string, { id: string; activeMs: number }>; events: Event[] }[];
  tests: { id: string; date: string; errors: number }[];
  expected: Pinned;
}
interface Pinned {
  N: number;
  total: number;
  mins: number;
  budget: number;
  E: number;
  milestone: string | null;
  blocks: { id: string; label: string; mode: string; exam: boolean; ch: number | null; sub: number | null; stopAfter: number | null; lock: number | null; n: number; items: string[] }[];
}

const PROFILES: Profile[] = [
  { name: 'empty', seed: 1, days: 0, skill: 0.6, gain: 0, budget: 15, revise: true, skip: 0 },
  { name: 'first-day', seed: 2, days: 1, skill: 0.6, gain: 0, budget: 15, revise: true, skip: 0 },
  { name: 'two-days-weak', seed: 3, days: 2, skill: 0.5, gain: 0.005, budget: 10, revise: true, skip: 0 },
  { name: 'four-days', seed: 4, days: 4, skill: 0.65, gain: 0.01, budget: 15, revise: true, skip: 0 },
  { name: 'week-novice', seed: 5, days: 7, skill: 0.6, gain: 0.01, budget: 15, revise: true, skip: 0 },
  { name: 'week-no-revise', seed: 6, days: 7, skill: 0.6, gain: 0.01, budget: 15, revise: false, skip: 0 },
  { name: 'ten-days-short-budget', seed: 7, days: 10, skill: 0.7, gain: 0.008, budget: 8, revise: true, skip: 0 },
  { name: 'two-weeks', seed: 8, days: 14, skill: 0.65, gain: 0.012, budget: 15, revise: true, skip: 0 },
  { name: 'two-weeks-irregular', seed: 9, days: 14, skill: 0.62, gain: 0.01, budget: 15, revise: true, skip: 0.5 },
  { name: 'three-weeks-strong', seed: 10, days: 21, skill: 0.85, gain: 0.004, budget: 15, revise: true, skip: 0.1 },
  { name: 'three-weeks-weak', seed: 11, days: 21, skill: 0.5, gain: 0.006, budget: 12, revise: true, skip: 0 },
  { name: 'month', seed: 12, days: 30, skill: 0.62, gain: 0.01, budget: 12, revise: true, skip: 0.15 },
  { name: 'month-near-bar', seed: 13, days: 30, skill: 0.88, gain: 0.003, budget: 12, revise: true, skip: 0.1 },
  { name: 'returning-after-break', seed: 14, days: 30, skill: 0.65, gain: 0.01, budget: 12, revise: true, skip: 0, breakDays: [10, 27] },
  { name: 'long-gap-at-end', seed: 15, days: 30, skill: 0.7, gain: 0.01, budget: 10, revise: true, skip: 0, breakDays: [20, 30] },
  { name: 'big-budget', seed: 16, days: 6, skill: 0.7, gain: 0.01, budget: 30, revise: true, skip: 0 },
  { name: 'month-no-revise', seed: 17, days: 30, skill: 0.75, gain: 0.006, budget: 10, revise: false, skip: 0.2 },
  { name: 'fast-learner', seed: 18, days: 18, skill: 0.6, gain: 0.02, budget: 15, revise: true, skip: 0 },
  { name: 'flat-learner', seed: 19, days: 18, skill: 0.6, gain: 0, budget: 15, revise: true, skip: 0 },
  { name: 'every-other-day', seed: 20, days: 24, skill: 0.68, gain: 0.01, budget: 15, revise: true, skip: 0, breakDays: undefined },
];

/** Run fn with Date.now fixed to clock() and Math.random seeded. */
function stubbed<T>(clock: () => number, seed: number, fn: () => T): T {
  const realNow = Date.now,
    realRand = Math.random;
  Date.now = clock;
  Math.random = seededRng(seed);
  try {
    return fn();
  } finally {
    Date.now = realNow;
    Math.random = realRand;
  }
}
const isoDay = (t: number): string => new Date(t).toISOString().slice(0, 10);

/** A seeded learner studying what the ported planner proposes, day by day. */
function history(p: Profile): Omit<Fixture, 'expected'> {
  const r = seededRng(p.seed * 7919),
    chSkill = B.chapters.map(() => -0.12 + 0.24 * r()),
    prefs = { revise: p.revise, budget: p.budget, buffer: 7, hidden: {}, revised: {}, tags: {} },
    docs: Fixture['docs'] = [],
    tests: Fixture['tests'] = [];
  let now = T0;
  stubbed(() => now, p.seed * 31 + 7, () => {
    for (let d = 0; d < p.days; d++) {
      const off = (p.breakDays && d >= p.breakDays[0] && d < p.breakDays[1]) || (p.name === 'every-other-day' && d % 2 === 1) || (d > 0 && r() < p.skip);
      if (off) continue;
      const dayStart = T0 + d * DAY,
        budgetMs = p.budget * 60000 * (0.8 + 0.4 * r()),
        sid = 's' + d,
        doc = { day: isoDay(dayStart), sessions: { [sid]: { id: sid, activeMs: 0 } }, events: [] as Event[] };
      docs.push(doc);
      let t = dayStart,
        used = 0;
      const ask = (qi: number, mode: string): boolean => {
        const ch = B.q[qi][0] ?? 0,
          pr = Math.min(0.97, Math.max(0.3, p.skill + p.gain * d + (chSkill[ch] ?? 0))),
          ok = r() < pr ? 1 : 0,
          ms = 6000 + Math.floor(r() * 30000);
        doc.events.push([B.q[qi][5], ok, ms, r() < 0.03 ? 1 : 0, mode, t, sid]);
        doc.sessions[sid]!.activeMs += ms;
        used += ms;
        t += ms + 2000;
        return !!ok;
      };
      for (let round = 0; round < 4 && used < budgetMs; round++) {
        now = t;
        const plan = todayPlan(B, buildModel(B, docs, [], [], tests, prefs));
        let any = false;
        for (const b of plan.blocks) {
          if (used >= budgetMs) break;
          if (b.exam) {
            if (used > budgetMs / 2) continue; // a mock takes about 10 minutes: only when most of the day is left
            let errors = 0;
            for (const qi of examDraw(B)) if (!ask(qi, 'x')) errors++;
            tests.push({ id: 'mock' + d, date: doc.day, errors });
            any = true;
            continue;
          }
          for (const it of b.items) {
            if (used >= budgetMs) break;
            if (it.qi === undefined) continue;
            ask(it.qi, it.mode);
            any = true;
          }
        }
        if (!any) break;
      }
    }
  });
  // "now" is the next morning after the last day of the history
  return { profile: p, now: T0 + p.days * DAY + 3600000, rngSeed: p.seed * 101 + 3, prefs, docs, tests };
}

/** todayPlan at the fixture's now, reduced to what is pinned. */
function pin(f: Omit<Fixture, 'expected'>): Pinned {
  return stubbed(() => f.now, f.rngSeed, () => {
    const m = buildModel(B, f.docs, [], [], f.tests, f.prefs),
      plan = todayPlan(B, m),
      mile = currentMile(m.miles);
    return {
      N: plan.N, total: plan.total, mins: plan.mins, budget: plan.budget, E: m.E, milestone: mile ? mile.id : null,
      blocks: plan.blocks.map((b) => ({
        id: b.id, label: b.label, mode: b.mode, exam: !!b.exam, ch: b.ch ?? null, sub: b.sub ?? null, stopAfter: b.stopAfter ?? null, lock: b.lock ?? null,
        n: b.items.length,
        items: b.items.map((it) => (it.qi !== undefined ? B.q[it.qi][5] : 'card:' + it.card)).sort(),
      })),
    };
  });
}

if (UPDATE) {
  mkdirSync(DIR, { recursive: true });
  for (const p of PROFILES) {
    const h = history(p);
    writeFileSync(join(DIR, p.name + '.json'), JSON.stringify({ ...h, expected: pin(h) }) + '\n');
  }
}

const files = existsSync(DIR) ? readdirSync(DIR).filter((f) => f.endsWith('.json')).sort() : [];

describe('golden: the ported todayPlan on synthetic seeded histories (DEF-13)', () => {
  it('local time is pinned to Europe/Rome', () => {
    expect(new Date(T0).getTimezoneOffset()).toBe(-60);
  });
  it(`there is one fixture per profile (${PROFILES.length})`, () => {
    expect(files.map((f) => f.replace(/\.json$/, '')).sort()).toEqual(PROFILES.map((p) => p.name).sort());
  });
  it('the histories cover empty, short, long, irregular and returning learners, with mocks', () => {
    const fx = files.map((f) => JSON.parse(readFileSync(join(DIR, f), 'utf8')) as Fixture);
    const n = fx.map((f) => f.docs.reduce((a, d) => a + d.events.length, 0));
    expect(Math.min(...n)).toBe(0);
    expect(Math.max(...n)).toBeGreaterThan(500);
    expect(fx.some((f) => f.tests.length > 0)).toBe(true);
    expect(new Set(fx.flatMap((f) => f.expected.blocks.map((b) => b.mode))).size).toBeGreaterThanOrEqual(4);
  });
  for (const f of files) {
    it(`${f.replace(/\.json$/, '')}: todayPlan matches the pinned output`, () => {
      const fx = JSON.parse(readFileSync(join(DIR, f), 'utf8')) as Fixture,
        got = pin(fx),
        exp = fx.expected;
      expect(got.E).toBeCloseTo(exp.E, 9);
      expect({ ...got, E: 0 }).toEqual({ ...exp, E: 0 });
    });
    it(`${f.replace(/\.json$/, '')}: the history is reproducible from its seed`, () => {
      const fx = JSON.parse(readFileSync(join(DIR, f), 'utf8')) as Fixture,
        h = history(fx.profile);
      expect(h.docs).toEqual(fx.docs);
      expect(h.tests).toEqual(fx.tests);
    });
  }
});
