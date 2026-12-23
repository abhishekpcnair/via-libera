/// <reference types="node" />
// Controls for the D-57 measures (ruling #12): each must be able to fail. A running accuracy has one number per
// learner at a time, so it cannot rank one learner's statements: its within-learner AUC stays under 0.65. A random
// planner must lose to the engine on true E. The sham error review (siblings from another chapter) must not show the
// gain the real one is judged on. Few learners, so this stays quick; the judged numbers come from
// `node tools/simulate.mjs --ablate errSiblings`.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { indexBank } from '../../src/model/bank';
import { TUNE } from '../../src/model/engine';
import { aucWithin, bootstrapMean, calSlope, makeWorld, mean, runEngine, seedOf, type PersonaId, type RunResult } from './sim';

const bank = JSON.parse(readFileSync(join(process.cwd(), 'content', 'quiz.json'), 'utf8'));
const priors = JSON.parse(readFileSync(join(process.cwd(), 'content', 'priors.json'), 'utf8'));
const w = makeWorld(bank, priors, indexBank);
const PIDS: PersonaId[] = ['novice', 'weakSigns'];
const K = 3;
const DAYS = 20;
const learners = PIDS.flatMap((pid) => Array.from({ length: K }, (_, k) => ({ pid, seed: seedOf(pid, k, 1000) })));
const run = (ro: Parameters<typeof runEngine>[3] = {}): RunResult[] => learners.map((l) => runEngine(w, l.seed, l.pid, { days: DAYS, noLegacy: true, ...ro }));
const saved = { ...TUNE };
afterEach(() => Object.assign(TUNE, saved));

let engine: RunResult[] | null = null;
const engineRuns = () => (engine ??= run());

describe('D-57 controls', () => {
  it('a running accuracy fails the within-learner AUC of 0.65; the engine ranks better', () => {
    const per = engineRuns().map((r) => r.preds);
    const running = aucWithin(per, (x) => x.base ?? 0.5),
      eng = aucWithin(per);
    expect(running).toBeLessThan(0.65);
    expect(eng).toBeGreaterThan(running);
    expect(calSlope(per.flat())).toBeGreaterThan(0.5);
  }, 300_000);

  it('a random planner loses to the engine on true E (paired)', () => {
    const rnd = run({ randomPlan: true }),
      d = engineRuns().map((r, i) => r.trueE - rnd[i]!.trueE);
    const [m, , hi] = bootstrapMean(d, 2000, 7);
    expect(m).toBeLessThan(0);
    expect(hi).toBeLessThan(0);
  }, 300_000);

  it('the sham error review shows no gain over the re-ask', () => {
    // both arms take the error-review step after each mock, as in the ablation
    TUNE.errStep = true;
    const reask = run();
    TUNE.errSiblings = true;
    TUNE.errSham = true;
    const sham = run();
    Object.assign(TUNE, saved);
    const d = reask.map((r, i) => sham[i]!.trueE - r.trueE);
    const [, , hi] = bootstrapMean(d, 2000, 9);
    expect(hi).toBeGreaterThanOrEqual(0);
    expect(mean(sham.map((r) => r.errReview?.items ?? 0))).toBeGreaterThan(0);
  }, 300_000);
});
