#!/usr/bin/env node
// i18n check (TECH-DESIGN-FE section 6): it.json and en.json have the same keys and the same {placeholders},
// no value is empty, and every plural `_one` has its `_other`.
// Unused keys (no reference in src/) are listed as warnings; with --strict they fail the check.
// Usage: node tools/check-i18n.mjs [--strict]
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const DIR = join(ROOT, 'src', 'i18n');
const strict = process.argv.includes('--strict');

const load = (f) => JSON.parse(readFileSync(join(DIR, f), 'utf8'));
const files = { en: load('en.json'), it: load('it.json') };
const errors = [];
const warnings = [];

const holes = (s) => [...String(s).matchAll(/\{(\w+)(?::\w+)?\}/g)].map((m) => m[1]).sort().join(',');

for (const [a, b] of [['en', 'it'], ['it', 'en']]) {
  for (const k of Object.keys(files[a])) if (!(k in files[b])) errors.push(`${k}: in ${a}.json, missing in ${b}.json`);
}
for (const [lang, dict] of Object.entries(files)) {
  for (const [k, v] of Object.entries(dict)) {
    if (typeof v !== 'string' || !v.trim()) errors.push(`${k}: empty or not a string in ${lang}.json`);
    if (k.endsWith('_one') && !(k.replace(/_one$/, '_other') in dict)) errors.push(`${k}: no _other form in ${lang}.json`);
  }
}
for (const k of Object.keys(files.en)) {
  if (!(k in files.it)) continue;
  const pe = holes(files.en[k]);
  const pi = holes(files.it[k]);
  // a _one form may drop {count} ("1 statement"); compare the other placeholders only
  const norm = (s) => (k.endsWith('_one') ? s.split(',').filter((x) => x && x !== 'count').join(',') : s);
  if (norm(pe) !== norm(pi)) errors.push(`${k}: placeholders differ (en: {${pe}} it: {${pi}})`);
}

// unused keys: a key (or the base of a plural pair) must appear as a string literal somewhere in src/.
// Keys built at run time are listed by prefix here.
const DYNAMIC = ['reason.', 'screen.', 'nav.', 'step.', 'lang.'];
const walk = (d) =>
  readdirSync(d).flatMap((n) => {
    const p = join(d, n);
    return statSync(p).isDirectory() ? walk(p) : /\.(ts|tsx)$/.test(n) ? [p] : [];
  });
const src = walk(join(ROOT, 'src'))
  .map((p) => readFileSync(p, 'utf8'))
  .join('\n');
for (const k of Object.keys(files.en)) {
  if (DYNAMIC.some((p) => k.startsWith(p))) continue;
  const base = k.replace(/_(one|other)$/, '');
  if (!src.includes(`'${base}'`) && !src.includes(`"${base}"`) && !src.includes(`\`${base}\``)) warnings.push(`${k}: not used in src/`);
}

for (const w of warnings) console.warn(`warn  ${w}`);
for (const e of errors) console.error(`error ${e}`);
const fail = errors.length > 0 || (strict && warnings.length > 0);
console.log(`i18n: ${Object.keys(files.en).length} keys, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(fail ? 1 : 0);
