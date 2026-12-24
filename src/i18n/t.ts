// Typed translations (TECH-DESIGN-FE section 6). en.json is the source of the key type:
// a missing or misspelt key fails tsc. Plurals: `x_one` / `x_other`, called as t('x', { count }); a word that
// follows another number in the same string: "{min} {min|minuto|minuti}".
import { useMemo, useSyncExternalStore } from 'react';
import en from './en.json';
import it from './it.json';

export type Lang = 'it' | 'en';
export const LANGS: readonly Lang[] = ['it', 'en'];

type Dict = typeof en;
/** Every key in en.json. */
export type RawKey = keyof Dict;
type PluralBase<K> = K extends `${infer B}_other` ? B : never;
/** A key accepted by t(): a plain key, or the base of a `_one` / `_other` pair. */
export type Key = Exclude<RawKey, `${string}_one` | `${string}_other`> | PluralBase<RawKey>;
export type Params = Record<string, string | number>;

const DICTS: Record<Lang, Record<string, string>> = { en, it };
const STORAGE_KEY = 'vl.lang';

let lang: Lang = readStoredLang() ?? 'it';
const listeners = new Set<() => void>();
const rules: Partial<Record<Lang, Intl.PluralRules>> = {};

function readStoredLang(): Lang | null {
  try {
    const v = globalThis.localStorage?.getItem(STORAGE_KEY);
    return v === 'it' || v === 'en' ? v : null;
  } catch {
    return null;
  }
}

export function isLang(x: unknown): x is Lang {
  return x === 'it' || x === 'en';
}

export function getLang(): Lang {
  return lang;
}

/** Switch the interface language at once (no reload); mirrors it to <html lang> and localStorage. */
export function setLang(next: Lang): void {
  if (typeof document !== 'undefined') document.documentElement.lang = next;
  try {
    globalThis.localStorage?.setItem(STORAGE_KEY, next);
  } catch {
    /* private mode: the store keeps the real value */
  }
  if (next === lang) return;
  lang = next;
  listeners.forEach((cb) => cb());
}

export function subscribeLang(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function plural(l: Lang, n: number): string {
  const r = rules[l] ?? (rules[l] = new Intl.PluralRules(l));
  return r.select(n);
}

/** Italian articles that change before a day number: "l'8", "l'11" (elided), "dell'8", "dell'11"; else "il", "del". */
const IT_ARTICLE: Record<ItArticle, [plain: string, elided: string]> = { il: ['il ', "l'"], del: ['del ', "dell'"], dal: ['dal ', "dall'"] };
export type ItArticle = 'il' | 'del' | 'dal';

/**
 * A formatted Italian date with its article (UI-SPEC 7): "il 12 marzo", "l'8 marzo", "l'11 marzo", "il 1° marzo";
 * "del 12 marzo", "dell'8 marzo", "dell'11 marzo", "del 1° marzo"; "dal" in the same way. Only 8 and 11 start with a
 * vowel sound.
 */
export function itDateWithArticle(article: ItArticle, date: string): string {
  const [plain, elided] = IT_ARTICLE[article]!;
  return (/^(8|11)(?![\d°])/.test(date) ? elided : plain) + date;
}

/** A word form chosen by a named number: "{min|minuto|minuti}" gives "minuto" when params.min is 1, else "minuti". */
const PLURAL_WORD = /\{(\w+)\|([^{}|]*)\|([^{}|]*)\}/g;

// A placeholder may carry an article for Italian dates: "{date:il}", "{lo:del}", "{hi:dal}" (see itDateWithArticle).
// A word may follow any number in params: "circa {min} {min|minuto|minuti}" (see PLURAL_WORD).
function fill(s: string, params: Params | undefined, l: Lang): string {
  if (!params) return s;
  s = s.replace(PLURAL_WORD, (m, name: string, one: string, other: string) => {
    const v = params[name];
    return typeof v === 'number' ? (plural(l, v) === 'one' ? one : other) : m;
  });
  return s.replace(/\{(\w+)(?::(il|del|dal))?\}/g, (m, name: string, article: ItArticle | undefined) => {
    const v = params[name];
    if (v === undefined) return m;
    const text = typeof v === 'number' ? fmtNumber(v, l) : v;
    return article ? itDateWithArticle(article, text) : text;
  });
}

/** Translate `key` in the given language. Falls back to English, then to the key itself. */
export function tIn(l: Lang, key: Key, params?: Params): string {
  const d = DICTS[l];
  let s: string | undefined;
  const count = params?.count;
  if (typeof count === 'number') {
    s = d[`${key}_${plural(l, count)}`] ?? d[`${key}_other`] ?? DICTS.en[`${key}_other`];
  }
  s ??= d[key] ?? DICTS.en[key] ?? key;
  return fill(s, params, l);
}

/** Translate in the current interface language. Components should use useT() so they re-render on a switch. */
export function t(key: Key, params?: Params): string {
  return tIn(lang, key, params);
}

export function fmtNumber(n: number, l: Lang = lang): string {
  return new Intl.NumberFormat(l).format(n);
}

/** Italian writes the first of the month as an ordinal: "1° marzo", not "1 marzo". */
const firstOfMonth = (s: string, l: Lang): string => (l === 'it' ? s.replace(/^1(?=\s)/, '1°') : s);

/** "12 March" / "12 marzo". `day` is YYYY-MM-DD or a timestamp. */
export function fmtDate(day: string | number, l: Lang = lang): string {
  const d = typeof day === 'number' ? new Date(day) : new Date(`${day}T12:00:00`);
  // day first in both languages (UI-SPEC 7): en-GB, not en-US ("16 January", not "January 16")
  return firstOfMonth(new Intl.DateTimeFormat(l === 'en' ? 'en-GB' : l, { day: 'numeric', month: 'long' }).format(d), l);
}

/** "22 December 2026" / "22 dicembre 2026": a date read long after it was written (About's list check, D-17). */
export function fmtDateYear(day: string | number, l: Lang = lang): string {
  const d = typeof day === 'number' ? new Date(day) : new Date(`${day}T12:00:00`);
  return firstOfMonth(new Intl.DateTimeFormat(l === 'en' ? 'en-GB' : l, { day: 'numeric', month: 'long', year: 'numeric' }).format(d), l);
}

export interface Translator {
  t: (key: Key, params?: Params) => string;
  lang: Lang;
  fmtNumber: (n: number) => string;
  fmtDate: (day: string | number) => string;
  fmtDateYear: (day: string | number) => string;
}

/** The translator for the current language (stable until the language changes); the component re-renders on a switch. */
export function useT(): Translator {
  const l = useSyncExternalStore(subscribeLang, getLang, getLang);
  return useMemo(
    () => ({
      t: (key: Key, params?: Params) => tIn(l, key, params),
      lang: l,
      fmtNumber: (n: number) => fmtNumber(n, l),
      fmtDate: (day: string | number) => fmtDate(day, l),
      fmtDateYear: (day: string | number) => fmtDateYear(day, l),
    }),
    [l],
  );
}
