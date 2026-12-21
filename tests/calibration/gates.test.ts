/// <reference types="node" />
// Engine gates on simulated learners (TEST-PLAN section 5, task scope: 4 personas).
// Quick by default (CALIB_N learners per persona, default 2 = 8 learners) so `vitest run` stays fast.
// Full gate run, 200 learners: CALIB_N=50 npx vitest run tests/calibration (or node tools/simulate.mjs --n 50).
// CALIB_BASE sets the seed base (default 1000, the tuning seeds).
// The cohort runs in chunks of a few learners per test, yielding between chunks, so the vitest worker stays responsive.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { indexBank } from '../../src/model/bank';
import { formatReport, learnerSeed, makeWorld, PERSONA_IDS, runEngine, runLegacy, summarize, type CohortRow, type GateReport } from './sim';

const N = Number(process.env.CALIB_N || 2),
  BASE = Number(process.env.CALIB_BASE || 1000),
  DAYS = 30,
  CHUNK = 3,
  full = N >= 50;
const bank = JSON.parse(readFileSync(join(process.cwd(), 'content', 'quiz.json'), 'utf8'));
const priors = JSON.parse(readFileSync(join(process.cwd(), 'content', 'priors.json'), 'utf8'));

describe(`calibration gates (${N} learners per persona, seed base ${BASE})`, () => {
  const w = makeWorld(bank, priors, indexBank),
    rows: CohortRow[] = [];
  let r: GateReport;
  PERSONA_IDS.forEach((pid, pi) => {
    for (let k0 = 0; k0 < N; k0 += CHUNK)
      it(`cohort: ${pid} learners ${k0 + 1}-${Math.min(N, k0 + CHUNK)} (engine and ported planner, same days)`, async () => {
        // yield a macrotask so the worker answers vitest's pending RPC calls between chunks
        await new Promise((res) => setTimeout(res, 0));
        for (let k = k0; k < Math.min(N, k0 + CHUNK); k++) {
          const seed = learnerSeed(pi, k, BASE),
            examIn = 7 + (seed % 39);
          rows.push({
            pid, seed,
            en: runEngine(w, seed, pid, { days: DAYS, goal: { goalDay: 14, examIn } }),
            lg: runLegacy(w, seed, pid, { days: DAYS }),
          });
        }
      }, 300_000);
  });
  it('report', () => {
    r = summarize(rows);
    console.log(formatReport(r));
    expect(r.learners).toBe(4 * N);
  });
  it('equal minutes: the two policies study within 10% of each other over the same 30 days', () => {
    for (const p of r.perPersona) expect(Math.abs(p.engineMin - p.legacyMin) / p.legacyMin).toBeLessThan(0.1);
  });
  it('calibration ECE ≤ 0.05', () => expect(r.ece).toBeLessThanOrEqual(0.05));
  it('ECE on tracked (review) items ≤ 0.08', () => expect(r.eceTracked).toBeLessThanOrEqual(0.08));
  it('log-loss below the running-accuracy baseline', () => expect(r.logLoss).toBeLessThan(r.logLossRunning));
  it('E vs mean of 20 mocks: MAE ≤ 1.5', () => expect(r.maeMock).toBeLessThanOrEqual(1.5));
  it('E vs true E: MAE ≤ 1.0', () => expect(r.maeTruth).toBeLessThanOrEqual(1.0));
  it('zero unreachable dates shown reachable', () => expect(r.goal.shownReachableButUnreachable).toBe(0));
  it('engine beats the ported planner on mean true E after equal minutes', () => expect(r.engineE).toBeLessThan(r.legacyE));
  it.runIf(full)('engine better in at least 3 of 4 personas; per-persona ECE ≤ 0.08', () => {
    expect(r.personasBetter).toBeGreaterThanOrEqual(3);
    for (const p of r.perPersona) expect(p.ece).toBeLessThanOrEqual(0.08);
  });
});
