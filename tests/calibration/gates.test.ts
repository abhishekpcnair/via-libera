/// <reference types="node" />
// Engine gates on simulated learners (TEST-PLAN section 5, D-07; DEF-07, DEF-08, DEF-10, DEF-14).
// Quick by default so `vitest run` stays fast: CALIB_N gate learners per persona (default 2 = 12 learners), one learner
// per guessing persona and one strong learner. The goal and "Book the exam" sets run long histories (150 and 60 days);
// they run here only with CALIB_GOAL=1.
// Full gate run, in parallel and much faster: node tools/simulate.mjs --n 50 --seed-base 1000000
// In Vitest: CALIB_N=50 CALIB_GOAL=1 npx vitest run tests/calibration/gates.test.ts. CALIB_BASE sets the seed base
// (default 1000, the tuning seeds; the Tester's held-out seeds start at 1,000,000).
// The cohort runs in chunks of a few learners per test, yielding between chunks, so the vitest worker stays responsive.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { indexBank } from '../../src/model/bank';
import {
  BAR_PERSONAS, formatReport, gateJobs, GATE_PERSONAS, GUESS_PERSONAS, LIMITS, makeWorld, runJob, summarize, type CohortRow, type GateReport, type GoalCase,
  type Job, type RunResult,
} from './sim';

const N = Number(process.env.CALIB_N || 2),
  BASE = Number(process.env.CALIB_BASE || 1000),
  GOAL = process.env.CALIB_GOAL === '1',
  CHUNK = 3,
  full = N >= 50;
const bank = JSON.parse(readFileSync(join(process.cwd(), 'content', 'quiz.json'), 'utf8'));
const priors = JSON.parse(readFileSync(join(process.cwd(), 'content', 'priors.json'), 'utf8'));

// quick mode: N gate learners per persona, and one guessing / strong learner each; full mode: N of each
const side = full ? N : 1;
const jobs: Job[] = [
  ...gateJobs({ n: N, base: BASE, sets: ['gate'] }),
  ...gateJobs({ n: side, base: BASE, sets: ['guess', 'bar'] }),
  ...(GOAL ? gateJobs({ n: Math.min(N, 30), base: BASE, sets: ['goal', 'book'] }) : []),
];

describe(`calibration gates (${N} learners per gate persona, seed base ${BASE}${GOAL ? ', goal and book sets' : ''})`, () => {
  const w = makeWorld(bank, priors, indexBank),
    rows: CohortRow[] = [],
    goal: GoalCase[] = [],
    book: (RunResult['book'] | null)[] = [],
    bookBy: RunResult['bookBy'][] = [];
  let r: GateReport;
  for (let k0 = 0; k0 < jobs.length; k0 += CHUNK) {
    const part = jobs.slice(k0, k0 + CHUNK);
    it(`learners ${k0 + 1}-${k0 + part.length} of ${jobs.length}: ${Array.from(new Set(part.map((j) => j.kind + ' ' + j.pid))).join(', ')}`, async () => {
      // yield a macrotask so the worker answers vitest's pending RPC calls between chunks
      await new Promise((res) => setTimeout(res, 0));
      for (const j of part) {
        const out = runJob(w, j);
        if (out.row) rows.push(out.row);
        if (out.goal) goal.push(...out.goal);
        if (j.kind === 'book') {
          book.push(out.book ?? null);
          bookBy.push(out.bookBy);
        }
      }
    }, 600_000);
  }
  it('report', () => {
    r = summarize(rows, { goal, book, bookBy });
    // a reduced run: its table is for reading only; the release gate is tools/simulate.mjs --strict (release.yml)
    console.log(`Reduced run, ${N} learners per persona: REPORT ONLY, the FAIL marks here are not gate results.\n` + formatReport(r));
    expect(r.learners).toBe(GATE_PERSONAS.length * N);
  });
  it('equal minutes: the two policies study within 10% of each other over the same 30 days', () => {
    for (const p of r.perPersona) expect(Math.abs(p.engineMin - p.legacyMin) / p.legacyMin).toBeLessThan(0.1);
  });
  it('calibration ECE ≤ 0.05', () => expect(r.ece).toBeLessThanOrEqual(LIMITS.ece));
  it('ECE on tracked (review) items ≤ 0.08', () => expect(r.eceTracked).toBeLessThanOrEqual(LIMITS.eceTracked));
  it('log-loss below the running-accuracy baseline and below legacy chapterRates', () => {
    expect(r.logLoss).toBeLessThan(r.logLossRunning);
    expect(r.logLoss).toBeLessThan(r.logLossLegacy);
  });
  it('E vs mean of 20 mocks: MAE ≤ 1.5', () => expect(r.maeMock).toBeLessThanOrEqual(LIMITS.maeMock));
  it('E vs true E: MAE ≤ 1.0', () => expect(r.maeTruth).toBeLessThanOrEqual(LIMITS.maeTruth));
  it('the Result right after the check: E vs true E, MAE ≤ 1.5 (gate and guessing personas)', () => {
    expect(r.resultMae).toBeLessThanOrEqual(LIMITS.resultMae);
    expect(r.guess!.resultMae).toBeLessThanOrEqual(LIMITS.resultMae);
  });
  it('guessing set: ECE ≤ 0.08 per persona and both E gates', () => {
    expect(r.guess!.perPersona.map((p) => p.pid)).toEqual(GUESS_PERSONAS);
    for (const p of r.guess!.perPersona) expect(p.ece).toBeLessThanOrEqual(LIMITS.eceGuess);
    expect(r.guess!.maeMock).toBeLessThanOrEqual(LIMITS.maeMock);
    expect(r.guess!.maeTruth).toBeLessThanOrEqual(LIMITS.maeTruth);
  });
  it('zero unreachable dates shown reachable (cohort cases)', () => expect(r.goal.shownReachableButUnreachable).toBe(0));
  it('engine beats the ported planner on mean true E after equal minutes', () => expect(r.engineE).toBeLessThan(r.legacyE));
  it.runIf(full)('engine better in at least 5 of 6 gate personas; per-persona ECE ≤ 0.08', () => {
    expect(r.personasBetter).toBeGreaterThanOrEqual(5);
    for (const p of r.perPersona) expect(p.ece).toBeLessThanOrEqual(LIMITS.ecePersona);
  });
  it.runIf(full)('the engine is at least as good as the ported planner for the strong learner and both guessing personas', () => {
    for (const b of [...r.bar!, ...r.guess!.perPersona]) {
      expect([...BAR_PERSONAS, ...GUESS_PERSONAS]).toContain(b.pid);
      expect(b.diff).toBeLessThanOrEqual(0);
    }
  });
  it.runIf(full)('daily targets are met on 75 to 90% of study days, per persona', () => {
    expect(r.targets.min).toBeGreaterThanOrEqual(LIMITS.targetsLo);
    expect(r.targets.max).toBeLessThanOrEqual(LIMITS.targetsHi);
  });
  it.runIf(GOAL)('goal set: no unreachable date is shown on track; no clear case is shown on track', () => {
    expect(r.goalSet!.unreachable).toBeGreaterThan(0);
    expect(r.goalSet!.reachable).toBeGreaterThan(0);
    expect(r.goalSet!.missed).toBe(0);
    expect(r.goalSet!.clearFlagged).toBe(r.goalSet!.clear);
  });
  it.runIf(GOAL && full)('goal set: recall of "not on track" ≥ 0.95; "not reachable" precision ≥ 0.7 and recall ≥ 0.7 (D-07, D-49)', () => {
    const g = r.goalSet!;
    expect(g.recall).toBeGreaterThanOrEqual(LIMITS.goalRecall);
    expect(g.precision).toBeGreaterThanOrEqual(LIMITS.goalPrecision);
    expect(g.recallNotReachable).toBeGreaterThanOrEqual(LIMITS.goalRecallNotReachable);
  });
  it.runIf(GOAL && full)('goal set: clear cases shown "not reachable" ≥ 0.75, with finite hours ≥ 0.95; tight ≤ 45% of reads (D-49)', () => {
    const g = r.goalSet!;
    expect(g.clearNotReachable / g.clear).toBeGreaterThanOrEqual(LIMITS.goalClearNotReachable);
    expect(g.clearFiniteNotReachable / g.clearFinite).toBeGreaterThanOrEqual(LIMITS.goalClearFiniteNotReachable);
    expect(g.tightShare).toBeLessThanOrEqual(LIMITS.goalTightShare);
  });
  it.runIf(GOAL)('"Book the exam": at least 85% of learners shown it pass a mock', () => {
    expect(r.book!.shown).toBeGreaterThan(0);
    expect(r.book!.truePass).toBeGreaterThanOrEqual(LIMITS.bookPass);
  });
});
