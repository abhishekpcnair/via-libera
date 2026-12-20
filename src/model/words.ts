/* eslint-disable @typescript-eslint/no-explicit-any */
// Words you did not understand: prefs.words {word:{n,q:[qid…],d,own}}; meanings from the glossary content file.
// The glossary (gl) was a global loaded on first use in the app; here it is a parameter.
import { GLOSS, markUnits } from './marks';

export const wkey = (t: any): string =>
  String(t || '')
    .toLowerCase()
    .replace(/’/g, "'")
    .replace(/\s+/g, ' ')
    .trim();

/** Your own meaning first, then the trap-word list, then the glossary; "l'auto" joins "the" and "car". */
export function glossOf(w: string, words: any, gl: Record<string, string> | null | undefined): string {
  const e = words && words[w];
  if (e && e.own) return e.own;
  if (GLOSS[w]) return GLOSS[w];
  if (!gl) return '';
  if (gl[w]) return gl[w];
  const ps = w.split(/['\s]+/).filter(Boolean);
  return ps.length > 1 ? ps.map((x) => GLOSS[x] || gl[x] || x).join(' ') : '';
}

/** The words of your list that occur in a statement, each once, in order. */
export const wordsIn = (text: any, words: any): string[] => {
  if (!text || !words) return [];
  const out: string[] = [],
    seen = new Set<string>();
  markUnits(String(text)).forEach((u) => {
    if (u.i === undefined) return;
    const k = wkey(u.w || u.t);
    if (words[k] && !seen.has(k)) {
      seen.add(k);
      out.push(k);
    }
  });
  return out;
};

/** A regex that finds a saved word as a whole word (either apostrophe). */
export const wordRe = (w: string): RegExp =>
  new RegExp('(^|[^\\p{L}])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/'/g, "['’]") + '(?![\\p{L}])', 'iu');
