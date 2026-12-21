#!/usr/bin/env node
// Simulated learners: the v0.2 engine against the ported planner (src/model/plan.ts) at equal minutes,
// plus calibration (ECE), E against simulated mocks, and the unreachable-date check.
// Usage: node tools/simulate.mjs [--n 50] [--days 30] [--seed-base 1000] [--ablation] [--json out.json]
//   --n: learners per persona (4 personas; default 50 = 200 learners)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (k, d) => {
  const i = process.argv.indexOf('--' + k);
  return i > 0 ? process.argv[i + 1] : d;
};
const N = +arg('n', 50),
  DAYS = +arg('days', 30),
  BASE = +arg('seed-base', 1000),
  ABL = process.argv.includes('--ablation'),
  JSON_OUT = arg('json', null);

const vite = await createServer({
  root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const S = await vite.ssrLoadModule('/tests/calibration/sim.ts');
  const E = await vite.ssrLoadModule('/src/model/engine/index.ts');
  const L = await vite.ssrLoadModule('/src/model/bank.ts');
  const bank = JSON.parse(readFileSync(join(root, 'content/quiz.json'), 'utf8'));
  const priors = JSON.parse(readFileSync(join(root, 'content/priors.json'), 'utf8'));
  const world = S.makeWorld(bank, priors, L.indexBank);
  const t0 = Date.now();
  const rows = S.runCohort(world, { n: N, days: DAYS, base: BASE, progress: (pid) => process.stderr.write(`${pid} done ${((Date.now() - t0) / 1000).toFixed(0)} s\n`) });
  const report = S.summarize(rows);
  console.log(S.formatReport(report));
  if (ABL) {
    const parts = [
      ['item delta off', { ...E.DEFAULT_OPTS, itemDelta: false }],
      ['reading skill off', { ...E.DEFAULT_OPTS, readSkill: false }],
      ['idle decay off', { ...E.DEFAULT_OPTS, decay: false }],
      ['recall mix (R + (1-R)σ)', { ...E.DEFAULT_OPTS, recall: 'mix' }],
      ['recall off', { ...E.DEFAULT_OPTS, recall: 'none' }],
      ['FSRS refit on', { ...E.DEFAULT_OPTS, refit: true }],
    ];
    const n = Math.min(N, 10);
    console.log(`\nAblation (${n} learners per persona, same seeds)`);
    console.log(`| Variant | true E day ${DAYS} | ECE | ECE tracked | log-loss |\n|---|---|---|---|---|`);
    const runSet = (opts) => {
      const r = [];
      S.PERSONA_IDS.forEach((pid, pi) => {
        for (let k = 0; k < n; k++) r.push(S.runEngine(world, S.learnerSeed(pi, k, BASE), pid, { days: DAYS, opts, noChecks: true }));
      });
      const preds = r.flatMap((x) => x.preds);
      return `${S.mean(r.map((x) => x.trueE)).toFixed(3)} | ${S.ece(preds).toFixed(4)} | ${S.ece(preds.filter((p) => p.tracked)).toFixed(4)} | ${S.logLoss(preds).toFixed(4)}`;
    };
    console.log(`| full engine | ${runSet(E.DEFAULT_OPTS)} |`);
    for (const [name, o] of parts) console.log(`| ${name} | ${runSet(o)} |`);
  }
  if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(report, null, 1));
  console.error(`total ${((Date.now() - t0) / 1000).toFixed(0)} s`);
} finally {
  await vite.close();
}
