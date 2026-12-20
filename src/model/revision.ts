/* eslint-disable @typescript-eslint/no-explicit-any */
// Revision suggestions: subtopics or chapters worth re-reading, from your errors, and the next chapter never tried.
import { subKey, type Bank } from './bank';
import { subGain } from './draw';
import { daysBetween } from './util';

export function hiddenNow(pr: any, key: string, today_: string): boolean {
  const v = pr.hidden && pr.hidden[key];
  return v === 'never' || !!(v && v > today_);
}
export function revisedRecently(pr: any, key: string, today_: string, days: number): boolean {
  const d = pr.revised && pr.revised[key];
  return !!(d && daysBetween(d, today_) < days);
}

export function revisionSuggestions(B: Bank, m: any): any[] {
  const pr = m.prefs;
  if (pr.revise === false) return [];
  const R = m.R,
    out: any[] = [],
    t = m.today;
  // from errors: subtopics with 2 or more open mistakes, or twice as bad as their chapter
  const bySub: Record<string, any[]> = {};
  m.open.forEach((it: any) => {
    if (it.ch < 0) return;
    const k = subKey(it.ch, it.sub >= 0 ? it.sub : -1);
    (bySub[k] || (bySub[k] = [])).push(it);
  });
  const cand: Record<string, any> = {};
  for (const k in R.sub) {
    const x = R.sub[k],
      c = +(k.split(':')[0] as string);
    if (x.raw >= 3 && x.p >= 2 * R.pc[c] && !cand[k]) cand[k] = { k, c, subs: [+(k.split(':')[1] as string)], mist: [] };
  }
  for (const k in bySub) {
    if (bySub[k]!.length >= 2) {
      const [c, s] = k.split(':').map(Number) as [number, number];
      (cand[k] || (cand[k] = { k, c, subs: s >= 0 ? [s] : [], mist: [] })).mist = bySub[k];
    }
  }
  const byCh: Record<string, any[]> = {};
  Object.values(cand).forEach((x: any) => {
    (byCh[x.c] || (byCh[x.c] = [])).push(x);
  });
  const list: any[] = [];
  for (const c in byCh) {
    const xs = byCh[c]!,
      ch = +c;
    const g = xs.reduce((a, x) => a + (x.subs.length ? subGain(B, R, ch, x.subs[0]) : B.quota[ch] * R.pc[ch]), 0);
    const mist = xs.reduce((a: any[], x) => a.concat(x.mist || []), []);
    const key = xs.length >= 2 ? 'ch:' + ch : 'sub:' + xs[0].k;
    const subs: number[] = xs.length >= 2 ? xs.reduce((a: number[], x) => a.concat(x.subs), []) : xs[0].subs;
    const name = xs.length >= 2 || !subs.length ? B.chapters[ch].name : B.chapters[ch].subs[subs[0] as number];
    const sx = subs.map((s) => R.sub[subKey(ch, s)]).filter(Boolean),
      n = sx.reduce((a: number, x: any) => a + x.raw, 0),
      w = sx.reduce((a: number, x: any) => a + x.bad, 0);
    const why =
      mist.length >= 2
        ? mist.length + ' open mistakes here' + (n ? ' · ' + w + ' of your ' + n + ' answers wrong' : '')
        : w + ' of your ' + n + ' answers wrong, twice your rate in ' + B.chapters[ch].name;
    list.push({ kind: 'errors', key, ch, subs, name, why, g, mist });
  }
  list.sort((a, b) => b.g - a.g);
  for (const x of list) {
    if (out.length >= 2) break;
    if (hiddenNow(pr, x.key, t) || revisedRecently(pr, x.key, t, 3) || revisedRecently(pr, 'ch:' + x.ch, t, 3)) continue;
    out.push(x);
  }
  // next chapter never tried, biggest in the exam first
  const untried = B.chapters
    .map((_c: any, i: number) => i)
    .filter((i: number) => R.rawC[i] < 5 && !(pr.revised && pr.revised['ch:' + i]))
    .sort((a: number, b: number) => B.quota[b] - B.quota[a]);
  const nx = untried.find((i: number) => !hiddenNow(pr, 'first:' + i, t));
  if (nx !== undefined)
    out.push({
      kind: 'first', key: 'first:' + nx, ch: nx, subs: [], name: B.chapters[nx].name,
      why: 'not tried yet · about ' + B.quota[nx].toFixed(1) + ' questions of every exam', g: 0,
    });
  return out;
}

export const needsFirstRevision = (m: any, ch: number): boolean =>
  m.prefs.revise !== false && m.R.rawC[ch] < 5 && !(m.prefs.revised && m.prefs.revised['ch:' + ch]);
