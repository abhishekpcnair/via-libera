// Typed translations (TECH-DESIGN-FE section 6). en.json is the source of the key type:
// a missing or misspelt key fails tsc. Plurals: `x_one` / `x_other`, called as t('x', { count }).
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

function fill(s: string, params: Params | undefined, l: Lang): string {
  if (!params) return s;
  return s.replace(/\{(\w+)\}/g, (m, name: string) => {
    const v = params[name];
    if (v === undefined) return m;
    return typeof v === 'number' ? fmtNumber(v, l) : v;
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

/** "12 March" / "12 marzo". `day` is YYYY-MM-DD or a timestamp. */
export function fmtDate(day: string | number, l: Lang = lang): string {
  const d = typeof day === 'number' ? new Date(day) : new Date(`${day}T12:00:00`);
  // day first in both languages (UI-SPEC 7): en-GB, not en-US ("16 January", not "January 16")
  return new Intl.DateTimeFormat(l === 'en' ? 'en-GB' : l, { day: 'numeric', month: 'long' }).format(d);
}

/** "22 December 2026" / "22 dicembre 2026": a date read long after it was written (About's list check, D-17). */
export function fmtDateYear(day: string | number, l: Lang = lang): string {
  const d = typeof day === 'number' ? new Date(day) : new Date(`${day}T12:00:00`);
  return new Intl.DateTimeFormat(l === 'en' ? 'en-GB' : l, { day: 'numeric', month: 'long', year: 'numeric' }).format(d);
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
