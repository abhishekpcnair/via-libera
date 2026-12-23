/// <reference types="node" />
// Stress set (DEF-10): a 20,000-answer history, about a year of daily study, through every engine view.
// Budget: each call under 500 ms (median of 3 runs after a warm-up), measured with nothing else running:
//   STRESS_STRICT=1 npx vitest run tests/calibration/stress.test.ts, or the last gate row of node tools/simulate.mjs
// Inside `npm test` 25 files share the cores and the same call takes 2 to 4 times longer, so there the limit is
// 3 × the budget: it only catches a real slowdown and is not the gate. The tag's `web` job sets VL_TIMING_SCALE=3
// on top (w5-r3-qa M15, DEF-46): a loaded runner must not lose a version number. Main CI keeps the plain limit.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { createEngine } from '../../src/model/engine';
import { STRESS_LIMIT_MS, STRESS_N, stressHistory, stressTimings } from './sim';

const bank = JSON.parse(readFileSync(join(process.cwd(), 'content', 'quiz.json'), 'utf8'));
const priors = JSON.parse(readFileSync(join(process.cwd(), 'content', 'priors.json'), 'utf8'));
const SCALE = Number(process.env.VL_TIMING_SCALE ?? 1) || 1;
const LIMIT = process.env.STRESS_STRICT === '1' ? STRESS_LIMIT_MS : 3 * STRESS_LIMIT_MS * SCALE;

describe(`stress: ${STRESS_N} answers through every engine view`, () => {
  const eng = createEngine(bank, priors),
    evs = stressHistory(eng);
  it('the history has 20,000 answers over about a year', () => {
    const st = eng.replay(evs, { tzOffsetMin: 60 });
    expect(evs.length).toBe(STRESS_N);
    expect(st.n).toBe(STRESS_N);
    expect(Object.keys(st.days).length).toBeGreaterThan(300);
  });
  it(`replay, one answer, E, the plan and the goal each take under ${LIMIT} ms`, () => {
    const t = stressTimings(eng, evs);
    console.log(`stress (${STRESS_N} answers, median of 3, ms): ` + Object.entries(t).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(', '));
    for (const v of Object.values(t)) expect(v).toBeLessThan(LIMIT);
  }, 120_000 * SCALE);
});
