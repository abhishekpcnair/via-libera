#!/usr/bin/env node
// Content pipeline: source bank -> content/ (quiz.json, lang/en/*, licence, sources, manifest).
// Figures are our own drawings: content/fig/N.svg (committed) and content/fig/index.json (alt text and the SME
// check of each figure). The source PNGs (bank/img) are copied to content/img/ only for figures whose check is not
// 'pass', as a local fallback. content/img/ is never committed and never listed in the manifest, so public builds
// work with the SVGs alone; a figure with no SVG shows a text placeholder in the app.
// No dependencies. Usage:  node tools/build-content.mjs          (bank = $VIA_LIBERA_BANK or ~/patente-src/bank)
//                          node tools/build-content.mjs --strict (exit 1 on any gap)
// priors.json, priors/, lang/ and fig/ are owned by other steps; this script keeps them.
import { createHash } from 'node:crypto';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const BANK = resolve(process.env.VIA_LIBERA_BANK ?? join(homedir(), 'patente-src', 'bank'));
const OUT = resolve(process.env.VIA_LIBERA_CONTENT ?? join(ROOT, 'content'));
const STRICT = process.argv.includes('--strict');
const EDITION = '2021 ministry list via Ed0ardo/QuizPatenteB';
// Top-level entries in content/ owned by other steps; never deleted here.
const KEEP = new Set(['priors.json', 'priors', 'lang', 'fig', 'list-check.json']);
// The SME's last check of the ministry list page (D-17): content/list-check.json { "checkedOn": "YYYY-MM-DD", "source": "<url>" }.
// Written by the SME only, never by this script; copied into manifest.json as listCheckedOn / listCheckSource.
const LIST_CHECK = join(OUT, 'list-check.json');
const FIG = join(OUT, 'fig');
const FIG_INDEX = join(FIG, 'index.json');

// Row layout of quiz.json "q": [chapter, text, answer(1/0), figure, sub, qid, checked(1/0)]
const COL = { chapter: 0, text: 1, answer: 2, figure: 3, sub: 4, qid: 5, checked: 6 };

const fail = (msg) => { console.error(`build-content: ${msg}`); process.exit(1); };
const readJson = (name) => {
  const p = join(BANK, name);
  if (!existsSync(p)) fail(`missing ${p}`);
  return JSON.parse(readFileSync(p, 'utf8'));
};
const writeJson = (rel, data) => {
  const p = join(OUT, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, JSON.stringify(data));
};
const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});
const posix = (p) => p.split(sep).join('/');
const byId = (a, b) => Number(a) - Number(b);

// ---- figures: index.json, merged once from the drawing batches (_batch-NN.json) and SME checks (_check-NN.json)
// check: 'pass' (passed as drawn), 'fixed' (failed, redrawn and passed), 'fail' (open: the PNG fallback is used)
function figureIndex() {
  const idx = existsSync(FIG_INDEX) ? JSON.parse(readFileSync(FIG_INDEX, 'utf8')) : { version: 1, figures: {} };
  const parts = existsSync(FIG) ? readdirSync(FIG).filter((n) => /^_(batch|check)-\d+\.json$/.test(n)).sort() : [];
  if (!parts.length) return idx;
  for (const n of parts.filter((x) => x.startsWith('_batch'))) {
    for (const [id, v] of Object.entries(JSON.parse(readFileSync(join(FIG, n), 'utf8')))) {
      idx.figures[id] = { ...idx.figures[id], it: v.it, en: v.en, mustShow: v.mustShow ?? [] };
    }
  }
  for (const n of parts.filter((x) => x.startsWith('_check'))) {
    for (const [id, v] of Object.entries(JSON.parse(readFileSync(join(FIG, n), 'utf8')))) {
      const note = String(v.note ?? '');
      // a failed figure that the checker redrew and passed in the same round
      const fixed = /\bfixed\b/i.test(note) && /\bpass(es|ed)\b/i.test(note);
      idx.figures[id] = { ...idx.figures[id], check: v.pass ? (/^fixed\b/i.test(note) ? 'fixed' : 'pass') : fixed ? 'fixed' : 'fail', note };
    }
  }
  idx.figures = Object.fromEntries(Object.entries(idx.figures).sort(([a], [b]) => byId(a, b)));
  mkdirSync(FIG, { recursive: true });
  writeFileSync(FIG_INDEX, JSON.stringify(idx, null, 1) + '\n');
  for (const n of parts) rmSync(join(FIG, n));
  console.log(`build-content: merged ${parts.length} figure batch and check files into fig/index.json`);
  return idx;
}

if (!existsSync(BANK)) fail(`bank not found at ${BANK} (set VIA_LIBERA_BANK)`);

// ---- load
const quiz = readJson('quiz.json');
const en = readJson('en.json');
const why = readJson('why.json');
const gloss = readJson('gloss.json');
// bank/notes.json is one learner's own study notes (D-18): never read, copied or shipped.
if (!Array.isArray(quiz.q) || !Array.isArray(quiz.chapters)) fail('quiz.json: expected {chapters[], q[]}');
const figs = figureIndex();
const svgs = new Set(existsSync(FIG) ? readdirSync(FIG).filter((n) => /^\d+\.svg$/.test(n)).map((n) => n.slice(0, -4)) : []);
const passed = (id) => ['pass', 'fixed'].includes(figs.figures[id]?.check);

// ---- repair: statements whose first word was lost in the source extraction (e.g. "valore della distanza..." for
// "Il valore della distanza..."). The ministry text is restored word for word from the 2021 list when exactly one
// official statement ends with the damaged text; its first letter is upper-case. Anything left lower-case fails below.
const OFFICIAL = join(BANK, 'sources', 'official-ab-2021.json');
const norm = (t) => String(t).replace(/’/g, "'").replace(/\s+,/g, ',').replace(/\s+/g, ' ').trim();
const lowerStart = (t) => /^\p{Ll}/u.test(t);
const repaired = [];
if (existsSync(OFFICIAL)) {
  const official = JSON.parse(readFileSync(OFFICIAL, 'utf8')).map((o) => norm(o[1]));
  for (const r of quiz.q) {
    if (!Array.isArray(r) || typeof r[COL.text] !== 'string' || !lowerStart(r[COL.text])) continue;
    const tail = norm(r[COL.text]).toLowerCase();
    const hits = [...new Set(official.filter((o) => o.toLowerCase().endsWith(tail)))];
    if (hits.length !== 1) continue;
    r[COL.text] = hits[0].charAt(0).toUpperCase() + hits[0].slice(1);
    repaired.push(r[COL.qid]);
  }
}

// ---- validate
const gaps = { noMeaning: [], noWhy: [], missingFigure: [], noAltText: [], badChapter: [], badRow: [], duplicateId: [], lowerStart: [] };
const seen = new Set();
const usedFigs = new Set();
const imgDir = join(BANK, 'img');
const imgs = new Set(existsSync(imgDir) ? readdirSync(imgDir) : []);
for (const [i, r] of quiz.q.entries()) {
  if (!Array.isArray(r) || r.length !== 7 || typeof r[COL.text] !== 'string' || ![0, 1].includes(r[COL.answer])) {
    gaps.badRow.push(i);
    continue;
  }
  const id = r[COL.qid];
  if (!quiz.chapters[r[COL.chapter]]) gaps.badChapter.push(id);
  if (lowerStart(r[COL.text])) gaps.lowerStart.push(id);
  if (r[COL.figure]) usedFigs.add(String(r[COL.figure]));
  if (seen.has(id)) { gaps.duplicateId.push(id); continue; }
  seen.add(id);
  if (typeof en[id] !== 'string' || !en[id].trim()) gaps.noMeaning.push(id);
  if (typeof why[id] !== 'string' || !why[id].trim()) gaps.noWhy.push(id);
}
for (const f of [...usedFigs].sort(byId)) {
  if (!svgs.has(f)) gaps.missingFigure.push(f);
  const a = figs.figures[f];
  if (!a || !String(a.it ?? '').trim() || !String(a.en ?? '').trim()) gaps.noAltText.push(f);
}
// figures whose SME check is not 'pass': the source PNG is the local fallback (or the only picture with no SVG)
const fallback = [...usedFigs].filter((f) => !svgs.has(f) || !passed(f)).sort(byId);
const orphanMeaning = Object.keys(en).filter((k) => !seen.has(k));
const orphanWhy = Object.keys(why).filter((k) => !seen.has(k));
const unverified = quiz.q.filter((r) => r[COL.checked] !== 1).length;
if (gaps.lowerStart.length) fail(`statements start with a lower-case letter (first word lost?): ${gaps.lowerStart.join(', ')}`);
if (repaired.length) console.log(`build-content: restored the first word of ${repaired.length} statements from the 2021 list`);
// English chapter names (D-18): lang/en/topics.json holds one distinct name per chapter
{
  const p = join(OUT, 'lang', 'en', 'topics.json');
  const names = existsSync(p) ? JSON.parse(readFileSync(p, 'utf8')) : null;
  const ok = Array.isArray(names) && names.length === quiz.chapters.length && names.every((n) => typeof n === 'string' && n.trim())
    && new Set(names.map((n) => n.trim().toLowerCase())).size === names.length;
  if (!ok) fail(`lang/en/topics.json must hold ${quiz.chapters.length} distinct English chapter names`);
}

// Italian help (D-14): written by the SME straight into content/lang/it. why.json holds exactly the v1 statements
// (verified rows, one per id); notes.json and traps.json must be there and parse.
const itPack = {};
for (const n of ['why', 'notes', 'traps']) {
  const p = join(OUT, 'lang', 'it', `${n}.json`);
  if (!existsSync(p)) fail(`missing ${p}`);
  itPack[n] = JSON.parse(readFileSync(p, 'utf8'));
}
{
  const v1 = new Set(quiz.q.filter((r) => r[COL.checked] === 1).map((r) => r[COL.qid]));
  const missing = [...v1].filter((id) => typeof itPack.why[id] !== 'string' || !itPack.why[id].trim());
  const extra = Object.keys(itPack.why).filter((id) => !v1.has(id));
  if (missing.length) fail(`lang/it/why.json: ${missing.length} statements have no Italian why: ${missing.slice(0, 10).join(', ')}`);
  if (extra.length) fail(`lang/it/why.json: ${extra.length} ids are not v1 statements: ${extra.slice(0, 10).join(', ')}`);
  const chapters = new Set((itPack.notes.rules ?? []).flatMap((r) => r.ch ?? []));
  const bare = quiz.chapters.map((_, i) => i).filter((i) => !chapters.has(i));
  if (bare.length) fail(`lang/it/notes.json: no rule note for chapters ${bare.join(', ')}`);
  if (!Object.keys(itPack.traps.classes ?? {}).length) fail('lang/it/traps.json: no trap-word classes');
}

// English rules and trap-word help (D-18, DEF-21): written by the SME for the project straight into content/lang/en,
// from the Italian notes. They are passed through as they are and are never read from the bank. The same checks as
// the Italian files, and no learner's own references (a missed question, a mock code).
const enPack = {};
for (const n of ['notes', 'traps']) {
  const p = join(OUT, 'lang', 'en', `${n}.json`);
  if (!existsSync(p)) fail(`missing ${p}`);
  const text = readFileSync(p, 'utf8');
  if (/you missed|\bin [A-Z]\d{1,2} alone\b|→\s*[A-Z]\d{1,2}\b/i.test(text)) fail(`lang/en/${n}.json holds a learner's own references`);
  enPack[n] = JSON.parse(text);
}
{
  const chapters = new Set((enPack.notes.rules ?? []).flatMap((r) => r.ch ?? []));
  const bare = quiz.chapters.map((_, i) => i).filter((i) => !chapters.has(i));
  if (bare.length) fail(`lang/en/notes.json: no rule note for chapters ${bare.join(', ')}`);
  if (!Object.keys(enPack.traps.classes ?? {}).length) fail('lang/en/traps.json: no trap-word classes');
}

// Rule display names (M-08, D-84): lang/it/rules.json and lang/en/rules.json, written by the SME, one name per
// "chapter:sub" key of quiz.json. The sub strings in quiz.json stay as they are, because they are keys (priors,
// events); these files only give the name shown. null means "no own name": the app shows the chapter name (the
// figure-number labels of chapter 13). The Italian names keep their accents. The English value is a gloss; the app
// shows it with the Italian name in brackets. Checked here, then written back in key order.
const ruleKeys = quiz.chapters.flatMap((c, ch) => (c.subs ?? []).map((_, i) => `${ch}:${i}`));
const subOf = (key) => { const [c, s] = key.split(':').map(Number); return String(quiz.chapters[c].subs[s]); };
const FIGURE_LABEL = /^Figura \d+$/;
const stripAccents = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const rulesPack = {};
for (const lang of ['it', 'en']) {
  const p = join(OUT, 'lang', lang, 'rules.json');
  if (!existsSync(p)) fail(`missing ${p} (rule display names, M-08)`);
  const doc = JSON.parse(readFileSync(p, 'utf8'));
  const names = doc?.names;
  if (doc?.version !== 1 || doc?.lang !== lang || !names || typeof names !== 'object' || Array.isArray(names)) {
    fail(`lang/${lang}/rules.json: expected {"version":1,"lang":"${lang}","names":{...}}`);
  }
  const missing = ruleKeys.filter((k) => !(k in names));
  const extra = Object.keys(names).filter((k) => !ruleKeys.includes(k));
  if (missing.length) fail(`lang/${lang}/rules.json: ${missing.length} rule keys have no entry: ${missing.slice(0, 10).join(', ')}`);
  if (extra.length) fail(`lang/${lang}/rules.json: ${extra.length} keys are not rules in quiz.json: ${extra.slice(0, 10).join(', ')}`);
  const badValue = ruleKeys.filter((k) => names[k] !== null && (typeof names[k] !== 'string' || !names[k].trim() || names[k] !== names[k].trim()));
  if (badValue.length) fail(`lang/${lang}/rules.json: names must be trimmed non-empty strings or null: ${badValue.slice(0, 10).join(', ')}`);
  // null exactly for the figure-number labels, and no name is a figure number
  const wrongNull = ruleKeys.filter((k) => (names[k] === null) !== FIGURE_LABEL.test(subOf(k)) || FIGURE_LABEL.test(names[k] ?? ''));
  if (wrongNull.length) fail(`lang/${lang}/rules.json: null is only for the figure-number labels (and only they are null): ${wrongNull.slice(0, 10).join(', ')}`);
  // within a chapter, two rules never share a name
  const dup = quiz.chapters.flatMap((c, ch) => {
    const seenName = new Map();
    return (c.subs ?? []).map((_, i) => `${ch}:${i}`).filter((k) => {
      if (names[k] === null) return false;
      const n = names[k].toLowerCase();
      if (seenName.has(n)) return true;
      seenName.set(n, k);
      return false;
    });
  });
  if (dup.length) fail(`lang/${lang}/rules.json: names repeated within a chapter: ${dup.slice(0, 10).join(', ')}`);
  rulesPack[lang] = Object.fromEntries(ruleKeys.map((k) => [k, names[k]]));
  rulesPack[`${lang}Doc`] = doc;
}
{
  // The Italian names keep their accents: no word may be the accent-less form of an accented word used in the names
  // or in the glossary (e.g. "velocita" for "velocità").
  const accented = new Map();
  for (const w of [...Object.keys(gloss), ...Object.values(rulesPack.it).flatMap((v) => (v ?? '').split(/[\s']+/))]) {
    const plain = stripAccents(w).toLowerCase();
    if (plain !== w.toLowerCase() && /^\p{L}+$/u.test(plain)) accented.set(plain, w);
  }
  const lost = ruleKeys.flatMap((k) => (rulesPack.it[k] ?? '').split(/[\s']+/)
    .filter((w) => accented.has(w.toLowerCase()) && !(w.toLowerCase() in gloss))
    .map((w) => `${k} "${w}" (${accented.get(w.toLowerCase())})`));
  if (lost.length) fail(`lang/it/rules.json: Italian names lost an accent: ${lost.slice(0, 10).join(', ')}`);
  const enAccent = ruleKeys.filter((k) => rulesPack.en[k] !== null && stripAccents(rulesPack.en[k]) !== rulesPack.en[k]);
  if (enAccent.length) fail(`lang/en/rules.json: the English gloss holds Italian text (accented letters): ${enAccent.slice(0, 10).join(', ')}`);
}

// ---- write
mkdirSync(OUT, { recursive: true });
for (const n of readdirSync(OUT)) if (!KEEP.has(n)) rmSync(join(OUT, n), { recursive: true, force: true });

writeJson('quiz.json', {
  edition: EDITION,
  source: quiz.source,
  checked: quiz.checked,
  // Rows with checked (index 6) = 0 were not found in the ministry list; the app must exclude them.
  unverified,
  columns: Object.keys(COL),
  chapters: quiz.chapters,
  q: quiz.q,
});
let copied = 0;
for (const f of fallback) {
  if (!imgs.has(`${f}.png`)) continue;
  mkdirSync(join(OUT, 'img'), { recursive: true });
  cpSync(join(imgDir, `${f}.png`), join(OUT, 'img', `${f}.png`));
  copied++;
}
writeJson('lang/en/meaning.json', en);
writeJson('lang/en/why.json', why);
writeJson('lang/en/gloss.json', gloss);
// rule display names, checked above: written back in key order (chapter, then sub), one entry per line
for (const lang of ['it', 'en']) {
  const { version, lang: l, note } = rulesPack[`${lang}Doc`];
  writeFileSync(join(OUT, 'lang', lang, 'rules.json'), JSON.stringify({ version, lang: l, note, names: rulesPack[lang] }, null, 1) + '\n');
}
cpSync(join(BANK, 'LICENSE-QuizPatenteB'), join(OUT, 'LICENSE-QuizPatenteB'));

// D-17: the date of the SME's last check of the ministry list. Missing: a warning here, a failure with --strict
// and in release builds (VL_RELEASE=1, vite.content.ts), so a release never shows an undated "not yet in use".
let listCheck = null;
if (existsSync(LIST_CHECK)) {
  const lc = JSON.parse(readFileSync(LIST_CHECK, 'utf8'));
  const okDate = typeof lc.checkedOn === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(lc.checkedOn);
  const okSource = typeof lc.source === 'string' && lc.source.trim() !== '';
  if (!okDate || !okSource) fail('content/list-check.json needs "checkedOn" (YYYY-MM-DD) and "source"');
  listCheck = { listCheckedOn: lc.checkedOn, listCheckSource: lc.source.trim() };
} else if (STRICT) {
  fail('content/list-check.json is missing: the SME records the date and source of the last ministry list check (D-17)');
} else {
  console.warn('build-content: content/list-check.json is missing; About shows no check date (release builds fail)');
}
const checkCount = (k) => [...usedFigs].filter((f) => figs.figures[f]?.check === k).length;
const d47 = figs.recheck?.d47;
const figRecheck = d47
  ? `- SME check against every statement that uses the figure: ${checkCount('pass')} passed as drawn, ${checkCount('fixed')} fixed and passed, ${checkCount('fail')} open.
- SME re-check of the ${d47.figures} figures redrawn in D-47 (bundled Archivo, fixed text width), ${d47.date}: ${d47.statements} statements, no drawing contradicts an answer. See \`${d47.audit}\`.`
  : `- SME check against every statement that uses the figure, before the text-width change of D-47: ${checkCount('pass')} passed as drawn, ${checkCount('fixed')} fixed and passed, ${checkCount('fail')} open.
- The SME re-check of the 166 figures redrawn in D-47 (bundled Archivo, fixed text width) is open; it is not recorded in \`fig/index.json\` yet.`;
const perChapter = quiz.chapters.map((c, i) => `- ${i} ${c.name}: ${quiz.q.filter((r) => r[COL.chapter] === i).length}`);
writeFileSync(join(OUT, 'SOURCES.md'), `# Content sources

Generated by \`tools/build-content.mjs\`. Do not edit files in \`content/\` by hand; change the bank and rebuild.

## Edition
${EDITION}.

## Files
| File | What | Origin | Licence |
|---|---|---|---|
| \`quiz.json\` | ${quiz.q.length} true/false statements in Italian, ${quiz.chapters.length} chapters | github.com/Ed0ardo/QuizPatenteB, taken from the Ministry of Infrastructure and Transport list | MIT, see \`LICENSE-QuizPatenteB\` |
| \`fig/*.svg\` | ${svgs.size} figures (signs and scenes) | Original drawings made for this project; see Figures for the SME check | |
| \`fig/index.json\` | Short Italian and English description of each figure, and its SME check | Written for this project | |
| \`lang/en/meaning.json\` | English meaning of each statement | Written for this project with AI help at build time | Project licence (MIT) |
| \`lang/en/why.json\` | Why each statement is true or false | Written for this project with AI help at build time, checked against the ministry answers | Project licence (MIT) |
| \`lang/en/gloss.json\` | Italian word to English gloss, ${Object.keys(gloss).length} words | Written for this project | Project licence (MIT) |
| \`lang/en/notes.json\` | Study notes in English: ${enPack.notes.rules.length} rules, words, reading tips | Written for this project with AI help at build time, from the Italian notes | Project licence (MIT) |
| \`lang/en/traps.json\` | Trap-word help in English | Written for this project with AI help at build time, from the Italian file | Project licence (MIT) |
| \`lang/it/why.json\` | Why each statement is true or false, in Italian, ${Object.keys(itPack.why).length} statements | Written for this project with AI help at build time | Project licence (MIT) |
| \`lang/it/notes.json\` | Study notes in Italian: ${itPack.notes.rules.length} rules, words, reading tips | Written for this project with AI help at build time | Project licence (MIT) |
| \`lang/it/traps.json\` | Trap-word help in Italian | Written for this project with AI help at build time | Project licence (MIT) |
| \`lang/it/rules.json\` | Display name of each rule (chapter:sub key), ${Object.values(rulesPack.it).filter((v) => v !== null).length} names, ${Object.values(rulesPack.it).filter((v) => v === null).length} null (chapter name used) | Written for this project from the sub keys of \`quiz.json\`, accents restored, SME-reviewed | Project licence (MIT) |
| \`lang/en/rules.json\` | English gloss of each rule name | Written for this project, SME-reviewed | Project licence (MIT) |

The ministry's own figure images are not in this repository. \`content/img/\` is a local-only fallback (git-ignored) for figures whose SME check is open; public builds use the SVGs only.

## Figures
- ${svgs.size} SVGs for ${usedFigs.size} figures used by the bank; ${gaps.missingFigure.length} without an SVG (the app shows "Figure not available").
${figRecheck}
- Local PNG fallback: ${fallback.length ? fallback.join(', ') : 'none'}.

## Verification
- ${quiz.checked ?? 'No check note in the bank.'}
- ${unverified} rows have \`checked = 0\` (index 6): not matched in the 2021 ministry PDF. The app excludes them from study and exams.
- Answer keys come from the list; explanations never change them.

## Ministry sources
- In use: "Patenti AB (italiano)", 26/09/2021, https://www.ilportaledellautomobilista.it/web/portale-automobilista/listati-quiz-patenti
- ${listCheck ? `Next list: circolare 19281 of 05/07/2024. When last checked (${listCheck.listCheckedOn}) it was not yet in use` : 'A new list was published in 2024 (circolare 19281 of 05/07/2024). This content uses the 2021 list; no dated check of which list the exam uses is recorded'}, https://www.mit.gov.it/normativa/circolare-protocollo-19281-del-05072024

## Known risks
- AI-assisted explanations may contain mistakes; the app has a "This explanation looks wrong" link.

## Rows per chapter
${perChapter.join('\n')}
`);

// ---- manifest: every file in content/ (kept ones too), except itself and the local-only PNG fallback
let bytes = 0;
const files = walk(OUT)
  .map((p) => ({ p, rel: posix(relative(OUT, p)) }))
  .filter(({ rel }) => rel !== 'manifest.json' && !rel.startsWith('img/'))
  .sort((a, b) => (a.rel < b.rel ? -1 : 1))
  .map(({ p, rel }) => {
    const buf = readFileSync(p);
    bytes += buf.length;
    return { path: rel, bytes: buf.length, sha256: createHash('sha256').update(buf).digest('hex') };
  });
const counts = {
  rows: quiz.q.length,
  ids: seen.size,
  verified: quiz.q.length - unverified,
  unverified,
  duplicateIdRows: gaps.duplicateId.length,
  chapters: quiz.chapters.length,
  figures: usedFigs.size,
  svg: svgs.size,
  meaning: Object.keys(en).length,
  why: Object.keys(why).length,
  whyIt: Object.keys(itPack.why).length,
  gloss: Object.keys(gloss).length,
  rules: ruleKeys.length,
  ruleNames: Object.values(rulesPack.it).filter((v) => v !== null).length,
  files: files.length,
  bytes,
};
// fallback: figure ids for which the app tries content/img/N.png first (it falls back to the SVG when absent)
writeJson('manifest.json', { edition: EDITION, ...(listCheck ?? {}), counts, figures: { fallback: fallback.map(Number) }, gaps, files });

// ---- report
console.log(`build-content: ${BANK} -> ${OUT}`);
console.log(`  rows ${counts.rows} (unique ids ${counts.ids}, duplicate-id rows ${counts.duplicateIdRows}); verified ${counts.verified}, unverified ${counts.unverified}`);
console.log(`  rules ${counts.rules} (named ${counts.ruleNames}, chapter name used for ${counts.rules - counts.ruleNames})`);
console.log(`  chapters ${counts.chapters}, figures ${counts.figures} (svg ${counts.svg}, png fallback ${fallback.length}, copied ${copied}), meaning ${counts.meaning}, why ${counts.why}, why.it ${counts.whyIt}, gloss ${counts.gloss}`);
console.log(`  ${counts.files} files, ${(bytes / 1048576).toFixed(2)} MB`);
const open = Object.entries(gaps).filter(([, v]) => v.length);
for (const [k, v] of open) console.log(`  gap ${k}: ${v.length}: ${v.slice(0, 10).join(', ')}${v.length > 10 ? ', ...' : ''}`);
if (orphanMeaning.length || orphanWhy.length) console.log(`  note: entries for unknown ids: meaning ${orphanMeaning.length}, why ${orphanWhy.length}`);
const hard = open.filter(([k]) => k !== 'duplicateId');
if (!hard.length) console.log('  OK: every id has an English meaning and a why; every figure has an SVG and a description');
if (STRICT && hard.length) process.exit(1);
