#!/usr/bin/env node
// i18n check (TECH-DESIGN-FE section 6): it.json and en.json have the same keys and the same {placeholders},
// no value is empty, and every plural `_one` has its `_other`.
// Unused keys (no reference in src/) are listed as warnings; with --strict they fail the check. Keys in
// tools/check-i18n.contract.json are added ahead of the screen that will show them and are not reported.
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

// a placeholder: "{n}", "{date:il}", or a word form chosen by a number, "{min|minuto|minuti}" (counted as "min")
const holes = (s) => [...new Set([...String(s).matchAll(/\{(\w+)(?::\w+|\|[^{}]*)?\}/g)].map((m) => m[1]))].sort().join(',');

for (const [a, b] of [['en', 'it'], ['it', 'en']]) {
  for (const k of Object.keys(files[a])) if (!(k in files[b])) errors.push(`${k}: in ${a}.json, missing in ${b}.json`);
}
for (const [lang, dict] of Object.entries(files)) {
  for (const [k, v] of Object.entries(dict)) {
    if (typeof v !== 'string' || !v.trim()) errors.push(`${k}: empty or not a string in ${lang}.json`);
    if (k.endsWith('_one') && !(k.replace(/_one$/, '_other') in dict)) errors.push(`${k}: no _other form in ${lang}.json`);
    for (const m of String(v).matchAll(/\{(\w+)\|([^{}]*)\}/g)) {
      const forms = m[2].split('|');
      if (forms.length !== 2 || forms.some((f) => !f.trim())) errors.push(`${k}: word form {${m[1]}|…} needs exactly two forms (one|other) in ${lang}.json`);
      if (!new RegExp(`\\{${m[1]}(?::\\w+)?\\}`).test(v)) errors.push(`${k}: word form {${m[1]}|…} without the number {${m[1]}} in ${lang}.json`);
    }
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
// Key contract (v0.9 RC copy group): keys added ahead of the screens that will show them. Each one is listed with the
// group that wires it; it is not reported as unused while listed. Once a key is used in src/, remove it from the list.
const CONTRACT = JSON.parse(readFileSync(join(ROOT, 'tools', 'check-i18n.contract.json'), 'utf8')).keys;
for (const k of Object.keys(CONTRACT)) if (!(k in files.en) && !(`${k}_other` in files.en)) errors.push(`${k}: in check-i18n.contract.json, missing in en.json`);
const used = (base) => src.includes(`'${base}'`) || src.includes(`"${base}"`) || src.includes(`\`${base}\``);
const notes = [];
for (const k of Object.keys(files.en)) {
  if (DYNAMIC.some((p) => k.startsWith(p))) continue;
  const base = k.replace(/_(one|other)$/, '');
  if (k in CONTRACT || base in CONTRACT) {
    if (used(base)) notes.push(`${k}: used in src/, can leave check-i18n.contract.json`);
    continue;
  }
  if (!used(base)) warnings.push(`${k}: not used in src/`);
}
for (const n of notes) console.log(`note  ${n}`);

for (const w of warnings) console.warn(`warn  ${w}`);
for (const e of errors) console.error(`error ${e}`);
const fail = errors.length > 0 || (strict && warnings.length > 0);
console.log(`i18n: ${Object.keys(files.en).length} keys, ${errors.length} errors, ${warnings.length} warnings`);
process.exit(fail ? 1 : 0);
