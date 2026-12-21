// Build content/priors.json from content/quiz.json and the SME rating files content/priors/ratings-*.json
// (EXAM-AND-CONTENT section 6). Subtopics without a rating get 3 and are listed. Sorted keys: same input, same bytes.
// Usage: node tools/build-priors.mjs [--check]   (--check: fail if priors.json is out of date or a subtopic is unrated)
import { readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const check = process.argv.includes('--check');

const vite = await createServer({
  root, configFile: false, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false }, optimizeDeps: { noDiscovery: true, include: [] },
});
try {
  const P = await vite.ssrLoadModule('/src/model/engine/priors.ts');
  const bank = JSON.parse(readFileSync(join(root, 'content/quiz.json'), 'utf8'));
  const dir = join(root, 'content/priors');
  const files = existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => /^ratings-.*\.json$/.test(f))
        .sort()
        .map((f) => ({ name: f, data: JSON.parse(readFileSync(join(dir, f), 'utf8')) }))
    : [];
  const subs = bank.chapters.map((c) => c.subs);
  const { ratings, report } = P.resolveRatings(subs, files);
  const priors = P.buildPriors(bank, ratings);
  const out = JSON.stringify(priors) + '\n';
  const dest = join(root, 'content/priors.json');
  for (const f of report.files) console.log(`${f.name}: ${f.keys} keys, read as ${f.base ? '1' : '0'}-based chapters, ${f.resolved} resolved, ${f.nameMismatch} name mismatches`);
  const missCh = {};
  for (const k of report.missing) missCh[k.split(':')[0]] = (missCh[k.split(':')[0]] || 0) + 1;
  console.log(`subtopics rated ${report.rated}/${report.total}; default 3 for ${report.missing.length}` + (report.missing.length ? ' (chapter 0-based: count) ' + JSON.stringify(missCh) : ''));
  if (report.overlaps.length) console.log(`rated twice (mean used): ${report.overlaps.length} ` + report.overlaps.slice(0, 12).join(', '));
  if (report.unresolved.length) console.log(`unresolved keys: ${report.unresolved.length} ` + report.unresolved.slice(0, 12).join(', '));
  const bs = Object.values(priors.items).map((x) => x[0]);
  console.log(`items ${bs.length}; b0 min ${Math.min(...bs)} max ${Math.max(...bs)}; trap ${Object.values(priors.items).filter((x) => x[1]).length}`);
  if (check) {
    const cur = existsSync(dest) ? readFileSync(dest, 'utf8') : '';
    if (cur !== out) {
      console.error('content/priors.json is out of date: run node tools/build-priors.mjs');
      process.exitCode = 1;
    }
    if (report.missing.length) {
      console.error(`${report.missing.length} subtopics have no rating`);
      process.exitCode = 1;
    }
  } else {
    writeFileSync(dest, out);
    console.log('wrote content/priors.json');
  }
} finally {
  await vite.close();
}
