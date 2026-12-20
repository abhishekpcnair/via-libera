/* eslint-disable @typescript-eslint/no-explicit-any */
// Small helpers the model uses: shuffling, local days, formatting, which tests are mocks.
// Ported as-is from patente-web.html (shuffle, MONTHS, lday, addDays, daysBetween, pct, isChapter, examTests, scoredTests).

export function shuffle<T>(a: T[]): T[] {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const t = a[i] as T;
    a[i] = a[j] as T;
    a[j] = t;
  }
  return a;
}

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function fmtDay(iso: string | null | undefined): string {
  if (!iso) return 'undated';
  const [, m, d] = iso.split('-');
  return +(d as string) + ' ' + MONTHS[+(m as string) - 1];
}

export const pad2 = (n: number): string => String(n).padStart(2, '0');
/** Local calendar day (YYYY-MM-DD) of a timestamp. */
export const lday = (t: number = Date.now()): string => {
  const d = new Date(t);
  return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate());
};
export const addDays = (iso: string, n: number): string => {
  const d = new Date(iso + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return lday(d.getTime());
};
export const daysBetween = (a: string, b: string): number =>
  Math.round((Date.parse(b + 'T12:00:00') - Date.parse(a + 'T12:00:00')) / 864e5);
export const pct = (x: number): string => Math.round(100 * x) + '%';
export const mmss = (s: number): string => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
export const fmtDate = (iso: string): string => {
  const [, m, d] = iso.split('-');
  return +(d as string) + ' ' + MONTHS[+(m as string) - 1];
};
export const fmtHours = (h: number): string =>
  h < 1 ? Math.round(h * 60) + ' min' : (h < 10 ? h.toFixed(1) : Math.round(h)) + ' h';

/** A chapter test (id CH-…) is not a mock exam. */
export const isChapter = (t: any): boolean => /^CH[-_ ]/i.test(t.id || '');
export const examTests = (ts: any[]): any[] => ts.filter((t) => !isChapter(t));
/** Mocks that count: exam tests without English help. An "aided" mock still counts as practice and for the gap to the next mock. */
export const scoredTests = (ts: any[]): any[] => examTests(ts).filter((t) => !t.aided);
