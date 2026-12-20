/* eslint-disable @typescript-eslint/no-explicit-any */
// Reading marks: the trap words (negations, absolute words, limits) in a statement.
// Display only; NON_RE and ABS_RE in bank.ts stay the model's. No lookbehind anywhere: it is a parse error
// on Safari before 16.4. The left edge is captured as group 1 and kept as plain text.

export const MARK_WORDS: Record<string, string[]> = {
  neg: ['non', 'né', 'senza', 'neanche', 'nemmeno', 'neppure'],
  abs: ['in\\s+ogni\\s+caso', 'sempre', 'soltanto', 'solamente', 'solo', 'mai', 'tutti', 'tutte', 'ogni', 'esclusivamente', 'qualunque', 'qualsiasi', 'unicamente', 'nessuno', 'nessuna', 'nessun', 'obbligatoriamente'],
  lim: ['tranne', 'salvo', 'eccetto', 'purché'],
};
export const MARK_SRC =
  '(^|[^\\p{L}])(' + ([] as string[]).concat(MARK_WORDS.neg!, MARK_WORDS.abs!, MARK_WORDS.lim!).join('|') + ')(?![\\p{L}])';
/** A fresh regex per use: /g keeps lastIndex. */
export const markRe = (): RegExp => new RegExp(MARK_SRC, 'giu');
export const markKey = (w: string): string => w.toLowerCase().replace(/\s+/g, ' ');
/** "non" -> "neg", "in ogni caso" -> "abs", … */
export const MARK_CLASS: Record<string, string> = {};
Object.keys(MARK_WORDS).forEach((c) =>
  MARK_WORDS[c]!.forEach((w) => {
    MARK_CLASS[w.replace(/\\s\+/g, ' ')] = c;
  }),
);
/** Words shown on the word line only (never marked); only with matchAll / replace. */
export const WORDLINE_ONLY = /(^|[^\p{L}])(deve|devono|può|possono|anche|comunque)(?![\p{L}])/giu;
export const GLOSS: Record<string, string> = {
  non: 'not', 'né': 'nor', senza: 'without', neanche: 'not even', nemmeno: 'not even', neppure: 'not even',
  sempre: 'always', solo: 'only', soltanto: 'only', solamente: 'only', mai: 'never', tutti: 'all', tutte: 'all', ogni: 'every',
  esclusivamente: 'exclusively', qualunque: 'any', qualsiasi: 'any', unicamente: 'solely', 'in ogni caso': 'in every case',
  nessuno: 'no one', nessuna: 'none', nessun: 'no', obbligatoriamente: 'compulsorily',
  tranne: 'except', salvo: 'except', eccetto: 'except', 'purché': 'provided that',
  deve: 'must', devono: 'must', 'può': 'may / can', possono: 'may / can', anche: 'also', comunque: 'anyway / in any case',
};
export const MARK_EN: Record<string, string[]> = {
  neg: ['cannot', 'not', 'no one', 'nobody', 'never', 'without', 'neither', 'nor', 'no'],
  abs: ['always', 'only', 'every', 'exclusively', 'solely', 'none'],
  lim: ['except', 'unless', 'provided'],
};
export const MARK_SRC_EN =
  '(^|[^\\p{L}])(' +
  ([] as string[]).concat(MARK_EN.neg!, MARK_EN.abs!, MARK_EN.lim!).map((w) => w.replace(/ /g, '\\s+')).join('|') +
  ')(?![\\p{L}])';
export const markReEn = (): RegExp => new RegExp(MARK_SRC_EN, 'giu');
export const MARK_CLASS_EN: Record<string, string> = {};
Object.keys(MARK_EN).forEach((c) =>
  MARK_EN[c]!.forEach((w) => {
    MARK_CLASS_EN[w] = c;
  }),
);

export interface MarkPiece {
  t: string;
  cls?: string;
  w?: string;
}
/** A plain-text statement cut into pieces: {t} plain text, {t,cls,w} a marked word. Joining every t gives the text back. */
export function markSplit(text: string, lang?: string): MarkPiece[] {
  const out: MarkPiece[] = [],
    cl = lang === 'en' ? MARK_CLASS_EN : MARK_CLASS;
  let last = 0;
  for (const m of String(text).matchAll(lang === 'en' ? markReEn() : markRe())) {
    const s = (m.index as number) + (m[1] as string).length,
      w = m[2] as string;
    if (s > last) out.push({ t: text.slice(last, s) });
    out.push({ t: w, cls: cl[markKey(w)] || 'abs', w: markKey(w) });
    last = s + w.length;
  }
  if (last < text.length) out.push({ t: text.slice(last) });
  return out;
}

export interface MarkUnit extends MarkPiece {
  i?: number;
}
/** The same pieces with every word numbered, for the Reading block (tap the words you think are traps).
 *  A marked word or phrase is one unit; i is the unit's index, so "picked" holds indexes. */
export const WORD_RE = /[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu;
export function markUnits(text: string): MarkUnit[] {
  const out: MarkUnit[] = [];
  let i = 0;
  markSplit(text, 'it').forEach((p) => {
    if (p.cls) {
      out.push(Object.assign({ i: i++ }, p));
      return;
    }
    let last = 0;
    for (const m of p.t.matchAll(WORD_RE)) {
      const mi = m.index as number;
      if (mi > last) out.push({ t: p.t.slice(last, mi) });
      out.push({ t: m[0], i: i++ });
      last = mi + m[0].length;
    }
    if (last < p.t.length) out.push({ t: p.t.slice(last) });
  });
  return out;
}

/** "You found 1 of 2 trap words." for a set of picked unit indexes; null when there is nothing to say. */
export function foundLine(picked: Set<number> | null | undefined, text: string): string | null {
  const marked = markUnits(text).filter((u) => u.cls);
  if (!marked.length) return picked && picked.size ? 'No trap words in this one.' : null;
  return (
    'You found ' +
    marked.filter((u) => picked && picked.has(u.i as number)).length +
    ' of ' +
    marked.length +
    ' trap word' +
    (marked.length === 1 ? '' : 's') +
    '.'
  );
}

/** The reading cause of a wrong answer: the statement's negation, or else its absolute word. pct only when the bank backs it. */
export function readingCause(q: any, B: any): { word: string; cls: string; gloss: string; pct: number | null } | null {
  if (!q) return null;
  const ps = markSplit(q[1], 'it').filter((p) => p.cls === 'neg' || p.cls === 'abs');
  if (!ps.length) return null;
  const st = (w: string | undefined): number | null => {
    const x = B && B.wordStats && B.wordStats[w as string];
    return x && x.n >= 30 && x.f / x.n >= 0.6 ? Math.round((100 * x.f) / x.n) : null;
  };
  const neg = ps.find((p) => p.cls === 'neg'),
    abs = ps.find((p) => p.cls === 'abs' && st(p.w) !== null) || ps.find((p) => p.cls === 'abs'),
    p = (neg || abs) as MarkPiece;
  return { word: p.w as string, cls: p.cls as string, gloss: GLOSS[p.w as string] || '', pct: p.cls === 'abs' ? st(p.w) : null };
}

/** "Marked words: non, sempre" for a statement, or null. */
export const markLegend = (text: string | null | undefined): string | null => {
  const ws: string[] = [];
  markSplit(String(text || ''), 'it').forEach((p) => {
    if (p.cls && ws.indexOf(p.w as string) < 0) ws.push(p.w as string);
  });
  return ws.length ? 'Marked words: ' + ws.join(', ') : null;
};

/** Element factory: (tag, props, ...kids). The UI passes React.createElement; tests pass a plain-object builder. */
export type HFn = (tag: any, props: any, ...kids: any[]) => any;
/** Default factory: plain objects {tag, props, kids}, no DOM or React. */
export const plainH: HFn = (tag, props, ...kids) => ({ tag, props, kids });

/** The statement with its trap words wrapped in <mark>. mode "off" returns the text. find: the Reading block
 *  (every word a tappable span; picked holds unit indexes). Same output shape as the app's markText; h builds elements. */
export function markText(
  text: any,
  mode: string,
  shown: boolean,
  lang?: string,
  find?: { picked?: Set<number>; toggle?: (i: number) => void } | null,
  h: HFn = plainH,
): any {
  if (mode === 'off' || text == null) return text;
  text = String(text);
  let nm = 0;
  const dl = () => ({ transitionDelay: 30 * Math.min(5, nm++) + 'ms' }); // the marks colour in 30 ms apart, at most 5 steps
  if (!find)
    return markSplit(text, lang).map((p, i) =>
      p.cls ? h('mark', { key: i, className: 'mk ' + p.cls + (shown ? ' on' : ''), style: dl() }, p.t) : p.t,
    );
  return markUnits(text).map((u, k) => {
    if (u.i === undefined) return u.t;
    const pk = !!(find.picked && find.picked.has(u.i));
    const w = h(
      'span',
      { key: u.cls ? 'w' : k, className: 'w' + (pk ? ' pick' : ''), onClick: find.toggle ? () => find.toggle!(u.i as number) : undefined },
      u.t,
    );
    return u.cls
      ? h('mark', { key: k, className: 'mk ' + u.cls + (shown ? ' on' : '') + (shown && pk ? ' found' : ''), style: dl() }, w)
      : w;
  });
}
