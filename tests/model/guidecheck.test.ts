/// <reference types="node" />
/* eslint-disable @typescript-eslint/no-explicit-any */
// Port of patente-src/tools/guidecheck.js: the notes shown for a question are about its subtopic, the day state of Today,
// and the reading marks. Each `it` is one original check, with the same assertion.
// markText runs with the default plain-object h(), as the original ran it with a stand-in h().
import { existsSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MARK_CLASS, buildModel, dayState, foundLine, indexBank, markSplit, markText, markUnits, notesFor, readingCause, stems } from '../../src/model';

const find = (name: string) =>
  [join(process.cwd(), 'content', name), join(homedir(), 'patente-src', 'bank', name)].find((p) => existsSync(p));
const quizFile = find('quiz.json');
if (!quizFile) throw new Error('quiz.json not found in content/ or ~/patente-src/bank/');
// The source app's notes are one learner's own (D-18), so they are never in the repo: the note checks run only on a
// machine that has the source bank.
const notesFile = join(homedir(), 'patente-src', 'bank', 'notes.json');
const Q: any = JSON.parse(readFileSync(quizFile, 'utf8')),
  N: any = existsSync(notesFile) ? JSON.parse(readFileSync(notesFile, 'utf8')) : null;

describe.skipIf(!N)('guidecheck: notes (source bank only)', () => {
  it('every note shown for a subtopic has a title about it', () => {
    // every hit shares a word with the subtopic in its title
    const bad: string[] = [];
    Q.chapters.forEach((c: any, ci: number) =>
      c.subs.forEach((s: string) => {
        const ks = new Set(stems(s));
        notesFor(N, ci, [s]).hit.forEach((r) => {
          if (!stems(r.title).some((k) => ks.has(k))) bad.push(s + ' -> ' + r.title);
        });
      }),
    );
    expect(bad.slice(0, 3)).toEqual([]);
  });
  const ds = Q.chapters.findIndex((c: any) => c.subs.indexOf('Divieto sosta') > -1);
  const dHit: string[] = ds < 0 || !N ? [] : notesFor(N, ds, ['Divieto sosta']).hit.map((r) => r.title);
  it('"Divieto sosta" finds its note', () => {
    expect(ds > -1 && dHit.length > 0).toBe(true);
  });
  it('"Divieto sosta" does not return the sign-shape table (delineatori)', () => {
    expect(!dHit.some((t) => /shape/i.test(t))).toBe(true);
  });
});

describe('guidecheck: day state (resume > done > first > midday > fresh)', () => {
  const B = indexBank(Q, { words: [] });
  const now = Date.now(),
    day = 864e5,
    prefs = { revise: true, budget: 25, buffer: 7, hidden: {}, revised: {}, tags: {} };
  const doc = (ev: any[]) => [{ day: '2026-12-18', sessions: { x: { id: 'x', activeMs: 60000 } }, events: ev }];
  const ev = (qi: number, ok: number, ago: number, mode?: string) => [B.q[qi][5], ok, 20000, 0, mode || 'p', now - ago * day, 'x'];
  const sida = B.byCh[0].slice(0, 20).map((qi: number) => ev(qi, 0, 90, 'sd')),
    own = sida.concat([ev(B.byCh[1][0], 1, 0)]);
  const mS = buildModel(B, doc(sida), [], [], [], prefs),
    mO = buildModel(B, doc(own), [], [], [], prefs);
  const live = { ans: { 0: { pick: 'V' } } },
    gc = (mins: number, done: boolean) => ({ mins, done });
  it('dayState: only SIDA imports → first', () => expect(dayState(mS, null, null, gc(0, false))).toBe('first'));
  it('dayState: own answers, no minutes today → fresh', () => expect(dayState(mO, null, null, gc(0, false))).toBe('fresh'));
  it('dayState: some minutes today → midday', () => expect(dayState(mO, null, null, gc(12, false))).toBe('midday'));
  it('dayState: budget reached → done', () => expect(dayState(mO, null, null, gc(26, true))).toBe('done'));
  it('dayState: an unfinished session wins over done → resume', () => expect(dayState(mO, null, live, gc(26, true))).toBe('resume'));
  it('dayState: a saved session with no answers is not resume', () => expect(dayState(mO, null, { ans: {} }, gc(5, false))).toBe('midday'));
  it('dayState: done wins over first', () => expect(dayState(mS, null, null, gc(30, true))).toBe('done'));
});

describe('guidecheck: reading marks', () => {
  // markText itself, run with the plain-object h(), over every statement of the bank
  const flat = (n: any): string => (n == null ? '' : typeof n === 'string' ? n : Array.isArray(n) ? n.map(flat).join('') : flat(n.kids));
  const marked = (n: any): string[] =>
    n == null || typeof n === 'string'
      ? []
      : Array.isArray(n)
        ? ([] as string[]).concat(...n.map(marked))
        : n.tag === 'mark'
          ? [flat(n.kids)]
          : ([] as string[]).concat(...n.kids.map(marked));
  const mkWords = (t: string) => marked(markText(t, 'on', true, 'it'));
  const changed: string[] = [],
    thrown: string[] = [],
    nonInside: string[] = [],
    findBad: string[] = [];
  let withMark = 0;
  Q.q.forEach((q: any) => {
    const t: string = q[1];
    try {
      const out = markText(t, 'on', true, 'it');
      if (flat(out) !== t) changed.push(q[5]);
      const f = markText(t, 'on', false, 'it', { picked: new Set([0, 1, 2]), toggle: () => {} });
      if (flat(f) !== t) findBad.push(q[5]);
      const ws = marked(out);
      if (ws.length) withMark++;
      // "non" inside a word (nonché, nonostante…) must never be marked
      ws.forEach((w) => {
        if (!MARK_CLASS[w.toLowerCase().replace(/\s+/g, ' ')]) nonInside.push(q[5] + ':' + w);
      });
      let at = 0;
      markSplit(t, 'it').forEach((p) => {
        if (p.cls && (/\p{L}/u.test(t[at - 1] || '') || /\p{L}/u.test(t[at + p.t.length] || ''))) nonInside.push(q[5] + ':' + p.t);
        at += p.t.length;
      });
    } catch (e: any) {
      thrown.push(q[5] + ': ' + e.message);
    }
  });
  it('markText: no statement throws', () => expect(thrown.slice(0, 2)).toEqual([]));
  it('markText: every statement is unchanged once the marks are stripped', () => expect(changed.slice(0, 5)).toEqual([]));
  it('markText in the Reading block (tappable words) keeps the text too', () => expect(findBad.slice(0, 5)).toEqual([]));
  it('markText: only listed words are marked, never "non" inside a word', () => {
    expect(nonInside.slice(0, 5)).toEqual([]);
    console.log('     ' + withMark + ' of ' + Q.q.length + ' statements get at least one mark (' + Math.round((100 * withMark) / Q.q.length) + '%)');
  });
  const eq = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b);
  it('marks "non" in "non consente"', () => expect(eq(mkWords('Il segnale non consente la sosta'), ['non'])).toBe(true));
  it('"nonché", "nonostante", "maiuscolo", "solidi", "mainly" are not marked', () =>
    expect(eq(mkWords('Nonché nonostante il maiuscolo, i solidi e mainly ognuno.'), [])).toBe(true));
  it('marks "né" and a capital "Non"', () => expect(eq(mkWords('Non è consentito né sostare né fermarsi'), ['Non', 'né', 'né'])).toBe(true));
  it('"può", "deve", "anche" are word-line only', () => expect(eq(mkWords('Il conducente può e deve anche rallentare'), [])).toBe(true));
  it('"in ogni caso" is one unit, also across a line break', () =>
    expect(eq(mkWords('Si deve in ogni\ncaso dare la precedenza'), ['in ogni\ncaso'])).toBe(true));
  it('apostrophes: "nessun\'altra", "c\'è sempre", "l\'auto non"', () =>
    expect(eq(mkWords("Nessun'altra via: c'è sempre l'auto non ferma"), ['Nessun', 'sempre', 'non'])).toBe(true));
  it('accents: "purché", "perché" (not né)', () => expect(eq(mkWords('Si può purché sia lento, perché è vietato'), ['purché'])).toBe(true));
  it('curly apostrophe: "dell’ogni" marks ogni', () => expect(eq(mkWords('dell’ogni veicolo'), ['ogni'])).toBe(true));

  const B2 = indexBank(Q, { words: [] }),
    ws = B2.wordStats || {};
  it('wordStats.solo: at least 30 statements, about 75% false', () =>
    expect(!!(ws.solo && ws.solo.n >= 30 && Math.abs(ws.solo.f / ws.solo.n - 0.75) < 0.1)).toBe(true));
  it('wordStats.non is below 60% false (no percentage sentence)', () => expect(!!(ws.non && ws.non.f / ws.non.n < 0.6)).toBe(true));
  it('readingCause: "solo" gives the abs line with a percentage', () => {
    const qs = B2.q.find((q: any) => /(^|[^\p{L}])solo(?![\p{L}])/iu.test(q[1]) && !/(^|[^\p{L}])(non|né|senza|neanche|nemmeno|neppure)(?![\p{L}])/iu.test(q[1]));
    const c = readingCause(qs, B2);
    expect(!!(c && c.word === 'solo' && c.cls === 'abs' && (c.pct as number) >= 60)).toBe(true);
  });
  it('readingCause: with "non" and "sempre" the neg line wins', () => {
    const qn = B2.q.find((q: any) => /(^|[^\p{L}])non(?![\p{L}])/iu.test(q[1]) && /(^|[^\p{L}])sempre(?![\p{L}])/iu.test(q[1]));
    const cn = readingCause(qn, B2);
    expect(!qn || !!(cn && cn.word === 'non' && cn.pct === null)).toBe(true);
  });
  it('foundLine counts the marked words picked', () => {
    const t = 'Il segnale non consente la sosta solo nei giorni festivi',
      u = markUnits(t),
      mi = u.filter((x) => x.cls).map((x) => x.i as number);
    expect(
      foundLine(new Set([mi[0] as number, 0]), t) === 'You found 1 of 2 trap words.' &&
        foundLine(new Set(), 'Il segnale vieta la sosta') === null &&
        foundLine(new Set([1]), 'Il segnale vieta la sosta') === 'No trap words in this one.',
    ).toBe(true);
  });
});
