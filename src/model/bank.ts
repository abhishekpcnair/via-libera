/* eslint-disable @typescript-eslint/no-explicit-any */
// The question bank, the exam constants and the bank index.
// Bank row q: [chapter, statement, answer 1/0, figure, subtopic, qid, checked]
// Log event: [qid, ok 1/0, ms to answer, changed (0 no, 1 right→wrong, 2 other), mode, ts, session id]
// Modes: d baseline · p practice · w weak-subtopic block · g reading set · f fresh · x mock exam
//        r review of a mistake · s related question in a review · v "test me" after revision · k deck drill · sd SIDA import
// Review modes (r s k) move mistakes through the review ladder but are left out of the error-rate estimates,
// because they are drawn from what you already got wrong.
import { markSplit } from './marks';

export const EXAM_N = 30,
  EXAM_SECS = 20 * 60,
  EXAM_MAX = 3,
  EXTRA = EXAM_N - 25;
/** Chapters with two questions in every exam (MIT summary sheet with circolare 19281 of 05/07/2024):
 *  precedence signs, safe distance, road rules, motorways and loads, alcohol and first aid. */
export const DOUBLE = [4, 11, 12, 16, 21];
export const HALF_DAYS = 21,
  K_SUB = 4,
  K_CH = 6,
  BASE_RATE = 0.2,
  TARGET_E = 1.8;
/** "test me" (v) is drawn at random from the chapter, so it counts. */
export const REVIEW_MODES = new Set(['r', 's', 'k']);
/** Days until a mistake comes back, by its streak of right answers. */
export const LADDER = [1, 3, 7, 14, 30];
export const MODE_NAME: Record<string, string> = {
  d: 'Baseline', p: 'Practice', w: 'Weak spot', g: 'Reading', f: 'New questions', x: 'Mock exam',
  r: 'Review', s: 'Related', v: 'Test me', k: 'Deck drill',
};
/** "comunque" is false only a third of the time: not a tell. */
export const ABS_RE = /\b(sempre|solo|soltanto|mai|tutti|tutte|esclusivamente|qualunque|qualsiasi|unicamente|in ogni caso|nessuno|nessuna|obbligatoriamente)\b/i;
export const NON_RE = /\bnon\b/i;
export const PATTERNS: [string, (q: any) => boolean][] = [
  ['With “non”', (q) => NON_RE.test(q[1])],
  ['With sempre, solo, mai, tutti…', (q) => ABS_RE.test(q[1])],
  ['True statements', (q) => q[2] === 1],
  ['False statements', (q) => q[2] === 0],
  ['With a figure', (q) => !!q[3]],
  ['Text only', (q) => !q[3]],
];
export const TAG_SOURCE = (t: string | null | undefined): string =>
  /^EXAM/i.test(t || '') ? 'real exam' : /^SIDA/i.test(t || '') ? 'SIDA' : 'mock';
export const SOURCE_W: Record<string, number> = { 'real exam': 1.5, SIDA: 1.2, mock: 1.2, practice: 1 };

export const bankImg = (n: string | null | undefined): string | null => (n ? 'bank/img/' + n + '.png' : null);
export const subKey = (c: number | string, s: number | string): string => c + ':' + s;

export type Bank = any;

/** Bank index: everything the model and the planner look up often. */
export function indexBank(bank: any, notes: any): Bank {
  const N = bank.q.length,
    byQid: Record<string, number> = {},
    byCh: number[][] = bank.chapters.map(() => []),
    bySub: Record<string, number[]> = {},
    checked: number[] = [];
  bank.q.forEach((q: any, i: number) => {
    byQid[q[5]] = byQid[q[5]] === undefined ? i : (byQid[q[5]] as number);
    byCh[q[0]]!.push(i);
    (bySub[subKey(q[0], q[4])] || (bySub[subKey(q[0], q[4])] = [])).push(i);
    if (q[6]) checked.push(i);
  });
  // ministry table: one per chapter, two for five of them
  const quota: number[] = bank.chapters.map((c: any, i: number) =>
    bank.chapters.length === 25 ? (DOUBLE.indexOf(i) > -1 ? 2 : 1) : 1 + (EXTRA * c.n) / N,
  );
  // trap words that really occur in a chapter's questions
  const words: any[] = (notes && notes.words) || [],
    trap: any[][] = bank.chapters.map(() => []);
  words.forEach(([it, en]: any) => {
    const k = it.toLowerCase().replace(/[^a-zàèéìòù ]/g, '').trim();
    if (k.length < 4) return;
    bank.chapters.forEach((_c: any, ci: number) => {
      let n = 0;
      for (const i of byCh[ci]!) {
        if (bank.q[i][1].toLowerCase().indexOf(k) > -1 && ++n >= 2) break;
      }
      if (n >= 2) trap[ci]!.push([it, en]);
    });
  });
  // reading marks: for each negation and absolute word, how many checked statements have it and how many of those are false
  const wordStats: Record<string, { n: number; f: number }> = {};
  checked.forEach((i) => {
    const q = bank.q[i],
      seen = new Set<string>();
    markSplit(q[1], 'it').forEach((p) => {
      if ((p.cls === 'neg' || p.cls === 'abs') && !seen.has(p.w as string)) {
        seen.add(p.w as string);
        const x = wordStats[p.w as string] || (wordStats[p.w as string] = { n: 0, f: 0 });
        x.n++;
        if (q[2] === 0) x.f++;
      }
    });
  });
  return Object.assign({}, bank, { N, byQid, byCh, bySub, checked, quota, trap, wordStats });
}
