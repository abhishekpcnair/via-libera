#!/usr/bin/env node
// Simulated learners: the v0.2 engine against the ported planner (src/model/plan.ts) at equal minutes, plus
// calibration (ECE, log-loss against running accuracy and legacy chapterRates), E against simulated mocks and the
// truth (also the Result right after the check), the guessing and stress sets, a strong learner near the bar, the
// balanced unreachable-date set, daily targets and "Book the exam" (TEST-PLAN section 5).
// Learners run in child processes (one Vite loader each), one learner per job.
// Usage: node tools/simulate.mjs [--n 50] [--days 30] [--seed-base 1000] [--sets gate,guess,stress,bar,goal,book]
//          [--goal-n 30] [--book-n 30] [--raw raw.json] [--workers 8] [--opts '{"learnStep":0.3}'] [--select '{"reviewHi":0.3}'] [--ablation] [--json out.json]
//          [--out-dir test-results] [--strict] [--ablate errSiblings]
//   --n: learners per persona (6 gate personas; default 50 = 300 learners)
//   --out-dir: write gates.md (the report), gates.json, reliability.md and reliability.svg (reliability plot of P(correct))
//   --strict: exit 1 when a row of the gate table fails (the release workflow uses it)
//   --ablate errSiblings: only the D-57 paired ablation of the sibling error review on the gate personas: off (the
//     re-ask), on, and the sham arm (siblings from another chapter), the same learners in each; writes
//     ablation-errSiblings.md and .json to --out-dir
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { availableParallelism } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fork } from 'node:child_process';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const pct = (x, d = 1) => (Number.isFinite(x) ? (x * 100).toFixed(d) + '%' : 'n/a');
/** Reliability plot as a markdown table: predicted P(correct) per bin against the share answered right. */
export function reliabilityTable(bins) {
  const n = bins.reduce((a, b) => a + b.n, 0);
  const L = ['| P(correct) bin | Answers | Share of answers | Mean predicted | Answered right | Gap |', '|---|---|---|---|---|---|'];
  for (const b of bins)
    L.push(`| ${b.lo.toFixed(1)}–${b.hi.toFixed(1)} | ${b.n} | ${pct(b.n / Math.max(1, n))} | ${pct(b.meanP)} | ${pct(b.observed)} | ${b.n ? (b.observed - b.meanP >= 0 ? '+' : '') + ((b.observed - b.meanP) * 100).toFixed(1) + ' pt' : 'n/a'} |`);
  return L.join('\n');
}
/** Reliability plot as a standalone SVG: observed against predicted per bin, dot area by answers, the diagonal for reference. */
export function reliabilitySvg(bins, title = 'Reliability of P(correct)') {
  const W = 420, H = 420, m = { l: 56, r: 16, t: 36, b: 48 }, iw = W - m.l - m.r, ih = H - m.t - m.b;
  const x = (p) => m.l + p * iw, y = (p) => m.t + (1 - p) * ih;
  const nMax = Math.max(1, ...bins.map((b) => b.n));
  const ticks = [0, 0.2, 0.4, 0.6, 0.8, 1];
  const pts = bins.filter((b) => b.n > 0);
  const out = [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="sans-serif" font-size="12">`,
    `<title>${title}</title>`,
    `<rect width="${W}" height="${H}" fill="#fff"/>`,
    `<text x="${W / 2}" y="20" text-anchor="middle" font-size="14">${title}</text>`,
    ...ticks.map((t) => `<line x1="${x(0)}" x2="${x(1)}" y1="${y(t)}" y2="${y(t)}" stroke="#e5e5e5"/><text x="${m.l - 8}" y="${y(t) + 4}" text-anchor="end">${t.toFixed(1)}</text>`),
    ...ticks.map((t) => `<line y1="${y(0)}" y2="${y(1)}" x1="${x(t)}" x2="${x(t)}" stroke="#e5e5e5"/><text x="${x(t)}" y="${y(0) + 18}" text-anchor="middle">${t.toFixed(1)}</text>`),
    `<line x1="${x(0)}" y1="${y(0)}" x2="${x(1)}" y2="${y(1)}" stroke="#888" stroke-dasharray="4 4"/>`,
    `<polyline fill="none" stroke="#1f5fa8" stroke-width="2" points="${pts.map((b) => `${x(b.meanP).toFixed(1)},${y(b.observed).toFixed(1)}`).join(' ')}"/>`,
    ...pts.map((b) => `<circle cx="${x(b.meanP).toFixed(1)}" cy="${y(b.observed).toFixed(1)}" r="${(3 + 7 * Math.sqrt(b.n / nMax)).toFixed(1)}" fill="#1f5fa8" fill-opacity="0.6"><title>${b.lo.toFixed(1)}–${b.hi.toFixed(1)}: ${b.n} answers, predicted ${pct(b.meanP)}, right ${pct(b.observed)}</title></circle>`),
    `<text x="${m.l + iw / 2}" y="${H - 10}" text-anchor="middle">Predicted P(correct), bin mean</text>`,
    `<text transform="translate(16 ${m.t + ih / 2}) rotate(-90)" text-anchor="middle">Answered right</text>`,
    '</svg>',
  ];
  return out.join('\n') + '\n';
}

async function load() {
  const vite = await createServer({
    root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] },
  });
  const S = await vite.ssrLoadModule('/tests/calibration/sim.ts');
  const E = await vite.ssrLoadModule('/src/model/engine/index.ts');
  const L = await vite.ssrLoadModule('/src/model/bank.ts');
  const bank = JSON.parse(readFileSync(join(root, 'content/quiz.json'), 'utf8'));
  const priors = JSON.parse(readFileSync(join(root, 'content/priors.json'), 'utf8'));
  return { vite, S, E, world: (opts) => S.makeWorld(bank, priors, L.indexBank, opts) };
}

if (process.env.SIM_WORKER === '1') {
  // worker: run the jobs it is sent, one at a time
  const { vite, S, E, world } = await load();
  if (process.env.SIM_SELECT) Object.assign(E.TUNE, JSON.parse(process.env.SIM_SELECT));
  const w = world(process.env.SIM_OPTS ? JSON.parse(process.env.SIM_OPTS) : E.DEFAULT_OPTS);
  process.on('message', (m) => {
    if (m === 'close') {
      vite.close().then(() => process.exit(0));
      return;
    }
    try {
      process.send({ id: m.id, out: S.runJob(w, m.job) });
    } catch (e) {
      process.send({ id: m.id, error: String(e && e.stack ? e.stack : e) });
    }
  });
  process.send('ready');
} else {
  const arg = (k, d) => {
    const i = process.argv.indexOf('--' + k);
    return i > 0 ? process.argv[i + 1] : d;
  };
  const N = +arg('n', 50),
    DAYS = +arg('days', 30),
    BASE = +arg('seed-base', 1000),
    SETS = arg('sets', 'gate,guess,stress,bar,goal,book').split(','),
    GOAL_N = +arg('goal-n', Math.min(N, 30)),
    BOOK_N = +arg('book-n', Math.min(N, 30)),
    WORKERS = Math.max(1, +arg('workers', Math.max(1, availableParallelism() - 2))),
    ABL = process.argv.includes('--ablation'),
    ABLATE = arg('ablate', null),
    // engine options over the defaults, for tuning runs: --opts '{"learnStep":0.3}'
    OPTS = JSON.parse(arg('opts', '{}')),
    // selection settings over the defaults (select.ts TUNE): --select '{"reviewHi":0.3}'
    SELECT = arg('select', ''),
    JSON_OUT = arg('json', null),
    OUT_DIR = arg('out-dir', null),
    STRICT = process.argv.includes('--strict'),
    // every learner's raw output (goal cases, Result, checkpoints; predictions left out), for analysis
    RAW_OUT = arg('raw', null);

  /** Run jobs over a pool of workers; resolves with the outputs in job order. */
  async function runPool(jobs, opts, select = SELECT) {
    const out = new Array(jobs.length);
    if (!jobs.length) return out;
    let next = 0,
      done = 0;
    const t0 = Date.now();
    const n = Math.min(WORKERS, jobs.length);
    await new Promise((resolve) => {
      // a failed learner or worker stops the whole run: a partial gate table must never be read as a result
      const reject = (e) => {
        process.stderr.write(`simulate: ${e && e.stack ? e.stack : e}\n`);
        process.exit(1);
      };
      for (let k = 0; k < n; k++) {
        const wk = fork(fileURLToPath(import.meta.url), [], {
          env: { ...process.env, SIM_WORKER: '1', SIM_OPTS: opts ? JSON.stringify(opts) : '', SIM_SELECT: select },
          serialization: 'advanced',
          stdio: ['ignore', 'inherit', 'inherit', 'ipc'],
        });
        const feed = () => {
          if (next >= jobs.length) {
            wk.send('close');
            return;
          }
          const id = next++;
          wk.send({ id, job: jobs[id].kind === 'cohort' ? { ...jobs[id], days: DAYS } : jobs[id] });
        };
        wk.on('message', (m) => {
          if (m === 'ready') return feed();
          if (m.error) return reject(new Error(m.error));
          out[m.id] = m.out;
          done++;
          if (done % 25 === 0 || done === jobs.length) process.stderr.write(`${done} of ${jobs.length} learners, ${((Date.now() - t0) / 1000).toFixed(0)} s\n`);
          // feed() also tells a worker to close when the jobs are out, so no worker is left holding the process open
          feed();
          if (done === jobs.length) resolve();
        });
        wk.on('error', reject);
        wk.on('exit', (code) => {
          if (code !== 0 && done < jobs.length) reject(new Error(`worker exited with code ${code}`));
        });
      }
    });
    return out;
  }

  const { vite, S, E, world } = await load();
  if (ABLATE) {
    try {
      if (ABLATE !== 'errSiblings') throw new Error(`unknown --ablate ${ABLATE}`);
      await ablateErrSiblings();
    } finally {
      await vite.close();
    }
    process.exit(process.exitCode ?? 0);
  }

  /** D-57: the paired ablation of the sibling error review, judged by its ship-gate table. */
  async function ablateErrSiblings() {
    const t0 = Date.now();
    const base = SELECT ? JSON.parse(SELECT) : {};
    const jobs = S.gateJobs({ n: N, base: BASE, sets: ['gate'], legacy: false });
    const arms = {
      off: { ...base, errStep: true, errSiblings: false, errSham: false },
      on: { ...base, errStep: true, errSiblings: true, errSham: false },
      sham: { ...base, errStep: true, errSiblings: true, errSham: true },
    };
    const out = {};
    for (const [k, sel] of Object.entries(arms)) {
      process.stderr.write(`arm ${k}\n`);
      out[k] = (await runPool(jobs, Object.keys(OPTS).length ? { ...E.DEFAULT_OPTS, ...OPTS } : undefined, JSON.stringify(sel))).map((o) => o.row);
    }
    const f = (x, d = 3) => (Number.isFinite(x) ? x.toFixed(d) : 'n/a');
    const sg = (x, d = 3) => (Number.isFinite(x) ? (x >= 0 ? '+' : '') + x.toFixed(d) : 'n/a');
    const key = (r) => r.pid + ':' + r.seed;
    const byKey = (rows) => new Map(rows.map((r) => [key(r), r]));
    const off = byKey(out.off);
    const paired = (arm) => out[arm].map((r) => ({ pid: r.pid, d: r.en.trueE - off.get(key(r)).en.trueE }));
    const stats = (arm) => S.summarize(out[arm]);
    const st = { off: stats('off'), on: stats('on'), sham: stats('sham') };
    const dOn = paired('on'),
      dSham = paired('sham');
    const [mOn, loOn, hiOn] = S.bootstrapMean(dOn.map((x) => x.d), 2000, BASE);
    const [mSh, loSh, hiSh] = S.bootstrapMean(dSham.map((x) => x.d), 2000, BASE + 1);
    const per = S.GATE_PERSONAS.map((pid) => {
      const a = S.bootstrapMean(dOn.filter((x) => x.pid === pid).map((x) => x.d), 2000, BASE + 2);
      const b = S.bootstrapMean(dSham.filter((x) => x.pid === pid).map((x) => x.d), 2000, BASE + 3);
      const E = (arm) => S.mean(out[arm].filter((r) => r.pid === pid).map((r) => r.en.trueE));
      return { pid, off: E('off'), on: E('on'), sham: E('sham'), d: a, ds: b, worse: a[1] > 0 };
    });
    const worse = per.filter((p) => p.worse).length;
    const slopeOk = (st.on.slope >= 0.8 && st.on.slope <= 1.2) || Math.abs(st.on.slope - 1) <= Math.abs(st.off.slope - 1);
    const shamGain = hiSh < 0;
    const rowsT = [
      ['Mean paired difference in day-30 true E, on − off (95% bootstrap, 2,000)', `${sg(mOn)} (${sg(loOn)} to ${sg(hiOn)})`, '< 0, top of the interval < 0', mOn < 0 && hiOn < 0],
      ['Gate personas significantly worse with it on', `${worse} of ${per.length}`, '0', worse === 0],
      ['eceFirst, on − off', `${sg(st.on.eceFirst - st.off.eceFirst, 4)} (${f(st.on.eceFirst, 4)} vs ${f(st.off.eceFirst, 4)})`, '≤ +0.01', st.on.eceFirst - st.off.eceFirst <= 0.01],
      ['Within-learner AUC, on − off', `${sg(st.on.aucWithin - st.off.aucWithin, 4)} (${f(st.on.aucWithin, 4)} vs ${f(st.off.aucWithin, 4)})`, '≥ −0.01', st.on.aucWithin - st.off.aucWithin >= -0.01],
      ['Calibration slope with it on', `${f(st.on.slope)} (off ${f(st.off.slope)})`, '0.8–1.2, or no farther from 1 than off', slopeOk],
      ['Sham arm (siblings from another chapter), sham − off', `${sg(mSh)} (${sg(loSh)} to ${sg(hiSh)})`, 'no gain (top of the interval ≥ 0), else the gate is void', !shamGain],
    ];
    const L = [];
    L.push(`## Ablation: sibling error review (TUNE.errSiblings, D-57)`);
    L.push('');
    L.push(`Seed base ${BASE}, ${N} learners per gate persona (${out.off.length} paired), ${DAYS} days. Off: the mock's missed statements re-asked (today's app). On: 3 new statements per missed subtopic after a mock${base.errPractice === false ? '' : ' and after a practice block with errors'}. Sham: the same review from a random other chapter.`);
    L.push('');
    L.push('| Persona | true E off | on | sham | on − off (95%) | sham − off (95%) |');
    L.push('|---|---|---|---|---|---|');
    for (const p of per) L.push(`| ${p.pid} | ${f(p.off)} | ${f(p.on)} | ${f(p.sham)} | ${sg(p.d[0])} (${sg(p.d[1])} to ${sg(p.d[2])}) | ${sg(p.ds[0])} (${sg(p.ds[1])} to ${sg(p.ds[2])}) |`);
    L.push('');
    L.push('| Ship-gate row | Value | Limit | Result |');
    L.push('|---|---|---|---|');
    for (const [n, v, lim, ok] of rowsT) L.push(`| ${n} | ${v} | ${lim} | ${ok ? 'pass' : 'FAIL'} |`);
    L.push('');
    for (const k of ['off', 'on', 'sham'])
      L.push(`${k}: ECE ${f(st[k].ece, 4)}, eceFirst ${f(st[k].eceFirst, 4)}, AUC ${f(st[k].aucWithin, 4)}, slope ${f(st[k].slope)}, E − true E d10/20/30 ${[10, 20, 30].map((d) => sg(st[k].bias[d], 2)).join(' / ')}, MAE d10-30 ${f(st[k].maeTruth)}, minutes ${f(S.mean(out[k].map((r) => r.en.minutes)), 0)}, review sessions ${f(S.mean(out[k].map((r) => r.en.errReview?.sessions ?? 0)), 1)} with ${f(S.mean(out[k].map((r) => r.en.errReview?.items ?? 0)), 0)} statements per learner.`);
    L.push('');
    L.push(`The release gate rows with it on come from a full run with --select '{"errStep":true,"errSiblings":true}'.`);
    const md = L.join('\n');
    console.log(md);
    if (OUT_DIR) {
      mkdirSync(OUT_DIR, { recursive: true });
      writeFileSync(join(OUT_DIR, 'ablation-errSiblings.md'), md + '\n');
      writeFileSync(join(OUT_DIR, 'ablation-errSiblings.json'), JSON.stringify({ base: BASE, n: N, days: DAYS, mean: [mOn, loOn, hiOn], sham: [mSh, loSh, hiSh], per, rows: rowsT, stats: { off: { ...st.off, reliability: undefined }, on: { ...st.on, reliability: undefined }, sham: { ...st.sham, reliability: undefined } } }, null, 1));
    }
    console.error(`total ${((Date.now() - t0) / 1000).toFixed(0)} s`);
  }

  try {
    const t0 = Date.now();
    const jobs = S.gateJobs({ n: N, base: BASE, goalN: GOAL_N, bookN: BOOK_N, sets: SETS });
    const outs = await runPool(jobs, Object.keys(OPTS).length ? { ...E.DEFAULT_OPTS, ...OPTS } : undefined);
    const rows = outs.filter((o) => o.row).map((o) => o.row);
    const report = S.summarize(rows, { goal: outs.flatMap((o) => o.goal || []), book: outs.filter((o) => o.job.kind === 'book').map((o) => o.book), bookBy: outs.filter((o) => o.job.kind === 'book').map((o) => o.bookBy) });
    const imp = outs.filter((o) => o.imp).map((o) => o.imp);
    if (imp.length) report.imported = S.summarizeImport(imp);
    // timed here, after the learners are done, so nothing else competes for the cores
    await new Promise((res) => setTimeout(res, 2000));
    const eng = world().engine;
    report.stressMs = S.stressTimings(eng, S.stressHistory(eng));
    // a full run (--n 50) or any --strict run is a gate result; a smaller run without --strict is marked reduced (m-02)
    const table = S.formatReport(report, { reduced: !STRICT && N < S.FULL_RUN_N });
    console.log(table);
    const failed = table.split('\n').filter((l) => /\| FAIL \|$/.test(l));
    if (OUT_DIR) {
      mkdirSync(OUT_DIR, { recursive: true });
      const head = `Seed base ${BASE}, ${N} learners per persona, ${DAYS} days, sets ${SETS.join(', ')}.`;
      writeFileSync(join(OUT_DIR, 'gates.md'), `## Engine gates\n\n${head}\n\n${table}\n`);
      writeFileSync(join(OUT_DIR, 'gates.json'), JSON.stringify({ base: BASE, n: N, days: DAYS, sets: SETS, failed, report }, null, 1));
      if (report.reliability.some((b) => b.n > 0)) {
        writeFileSync(join(OUT_DIR, 'reliability.md'), `## Reliability of P(correct)\n\nGate personas, answers from the 61st on (as the ECE). ECE ${report.ece.toFixed(4)}. Plot: reliability.svg.\n\n${reliabilityTable(report.reliability)}\n`);
        writeFileSync(join(OUT_DIR, 'reliability.svg'), reliabilitySvg(report.reliability, `Reliability of P(correct), seed base ${BASE}`));
      }
    }
    if (ABL) {
      const parts = [
        ['guessing model off (v0.2.0 link)', { ...E.DEFAULT_OPTS, guess: false }],
        ['item delta off', { ...E.DEFAULT_OPTS, itemDelta: false }],
        ['reading skill off', { ...E.DEFAULT_OPTS, readSkill: false }],
        ['idle decay off', { ...E.DEFAULT_OPTS, decay: false }],
        ['recall mix (R + (1-R)σ)', { ...E.DEFAULT_OPTS, recall: 'mix' }],
        ['recall off', { ...E.DEFAULT_OPTS, recall: 'none' }],
        ['FSRS refit on', { ...E.DEFAULT_OPTS, refit: true }],
      ];
      const n = Math.min(N, 10);
      console.log(`\nAblation (${n} learners per gate persona, same seeds)`);
      console.log(`| Variant | true E day ${DAYS} | ECE | ECE tracked | log-loss | Result E MAE |\n|---|---|---|---|---|---|`);
      const abJobs = S.gateJobs({ n, base: BASE, sets: ['gate'], legacy: false });
      const runSet = async (opts) => {
        const r = (await runPool(abJobs, opts)).map((o) => o.row.en);
        const preds = r.flatMap((x) => x.preds);
        return `${S.mean(r.map((x) => x.trueE)).toFixed(3)} | ${S.ece(preds).toFixed(4)} | ${S.ece(preds.filter((p) => p.tracked)).toFixed(4)} | ${S.logLoss(preds).toFixed(4)} | ${S.mean(r.map((x) => Math.abs(x.result.E - x.result.trueE))).toFixed(3)}`;
      };
      console.log(`| full engine | ${await runSet(E.DEFAULT_OPTS)} |`);
      for (const [name, o] of parts) console.log(`| ${name} | ${await runSet(o)} |`);
    }
    if (JSON_OUT) writeFileSync(JSON_OUT, JSON.stringify(report, null, 1));
    if (RAW_OUT)
      writeFileSync(RAW_OUT, JSON.stringify(outs.map((o) => (o.row ? { ...o, row: { ...o.row, en: { ...o.row.en, preds: undefined }, lg: o.row.lg && { ...o.row.lg, preds: undefined } } } : o))));
    console.error(`total ${((Date.now() - t0) / 1000).toFixed(0)} s`);
    if (STRICT && failed.length) {
      console.error(`simulate: ${failed.length} gate(s) failed:\n${failed.join('\n')}`);
      process.exitCode = 1;
    }
  } finally {
    await vite.close();
  }
}
