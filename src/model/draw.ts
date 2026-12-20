/* eslint-disable @typescript-eslint/no-explicit-any */
// Drawing questions: the mock exam by the ministry table, related questions, weak subtopics, Practice.
import { EXAM_N, subKey, type Bank } from './bank';
import { subRate, type Rates } from './rates';
import { shuffle } from './util';

/** qids answered in the last `days` days. */
export const recentlyAnswered = (m: any, days: number): Set<string> => {
  const s = new Set<string>(),
    t = m.now - days * 864e5;
  for (const e of m.ev) if (e[5] >= t) s.add(e[0]);
  return s;
};

/** A mock: checked questions only, by the ministry table: one per chapter, two for the five DOUBLE chapters. No figure twice. */
export function examDraw(B: Bank): number[] {
  const by: number[][] = B.chapters.map(() => []);
  B.checked.forEach((i: number) => by[B.q[i][0]]!.push(i));
  const pick = new Set<number>(),
    figs = new Set<string>();
  const add = (i: number) => {
    const f = B.q[i][3];
    if (pick.has(i) || (f && figs.has(f))) return false;
    pick.add(i);
    if (f) figs.add(f);
    return true;
  };
  by.forEach((a, c) => {
    const want = Math.round(B.quota[c]);
    let got = 0;
    for (let k = 0; k < 40 && a.length && got < want; k++) if (add(a[Math.floor(Math.random() * a.length)] as number)) got++;
  });
  for (let k = 0; pick.size < EXAM_N && k < 5000; k++) add(B.checked[Math.floor(Math.random() * B.checked.length)]);
  return shuffle(Array.from(pick)).slice(0, EXAM_N);
}

/** prefer: qids already answered (they go last, never-answered first); avoid: qids answered lately. */
export function pickFrom(B: Bank, pool: number[], n: number, avoid: Set<string>, prefer: Set<string>): number[] {
  const a = shuffle(pool.filter((i) => !avoid.has(B.q[i][5])));
  const fresh = a.filter((i) => !prefer.has(B.q[i][5])),
    old = a.filter((i) => prefer.has(B.q[i][5]));
  return fresh.concat(old).slice(0, n);
}

/** Questions on the same rule, at least one with the other answer. */
export function siblings(B: Bank, qi: number, n: number, avoid: Set<string>, _answered?: Set<string>): number[] {
  const q = B.q[qi],
    pool = ((B.bySub[subKey(q[0], q[4])] || []) as number[]).filter((i) => i !== qi && B.q[i][6] && !avoid.has(B.q[i][5]));
  const other = shuffle(pool.filter((i) => B.q[i][2] !== q[2])),
    same = shuffle(pool.filter((i) => B.q[i][2] === q[2]));
  const out: number[] = [];
  if (other.length) out.push(other[0] as number);
  for (const i of same.concat(other.slice(1))) {
    if (out.length >= n) break;
    if (out.indexOf(i) < 0) out.push(i);
  }
  return out;
}

/** What working on a subtopic is worth: its share of the exam times its error rate above 5%, plus an exploration bonus. */
export function subGain(B: Bank, R: Rates, c: number, s: number): number {
  const x = R.sub[subKey(c, s)],
    n = (B.bySub[subKey(c, s)] || []).length;
  return B.quota[c] * (n / B.chapters[c].n) * (subRate(R, c, s) - 0.05) + 0.25 / Math.sqrt((x ? x.raw : 0) + 1);
}

export function weakSubs(B: Bank, m: any, count: number, skip?: Set<string>): { c: number; s: number; k: string; g: number }[] {
  const R = m.R,
    all: { c: number; s: number; k: string; g: number }[] = [];
  for (const k in B.bySub) {
    const [c, s] = k.split(':').map(Number) as [number, number];
    if (skip && skip.has(k)) continue;
    all.push({ c, s, k, g: subGain(B, R, c, s) });
  }
  all.sort((a, b) => b.g - a.g);
  const out: typeof all = [],
    chs = new Set<number>();
  for (const x of all) {
    if (out.length >= count) break;
    if (chs.has(x.c) && all.length > count * 3) continue;
    out.push(x);
    chs.add(x.c);
  }
  return out;
}

/** Practice: ci<0 any chapter, weak ones more often; else that chapter, weakest subtopics first. */
export function smartDraw(B: Bank, m: any, ci: number, n: number): number[] {
  const avoid = recentlyAnswered(m, 1),
    known = new Set<string>(m.ev.map((e: any) => e[0])),
    out: number[] = [];
  if (ci >= 0) {
    const subs = B.chapters[ci].subs.map((_: any, s: number) => ({ s, g: subGain(B, m.R, ci, s) })).sort((a: any, b: any) => b.g - a.g);
    let k = 0;
    while (out.length < n && k < n * 4) {
      const s = subs[k % subs.length].s;
      const got = pickFrom(B, B.bySub[subKey(ci, s)] || [], 1, new Set([...avoid, ...out.map((i) => B.q[i][5])]), known);
      if (got.length) out.push(got[0] as number);
      k++;
    }
    return shuffle(out);
  }
  const subs = weakSubs(B, m, 12);
  let k = 0;
  while (out.length < n && k < n * 4) {
    const x = subs[Math.floor(Math.pow(Math.random(), 1.6) * subs.length)]!;
    const got = pickFrom(
      B,
      (B.bySub[x.k] || []).filter((i: number) => B.q[i][6]),
      1,
      new Set([...avoid, ...out.map((i) => B.q[i][5])]),
      known,
    );
    if (got.length) out.push(got[0] as number);
    k++;
  }
  return shuffle(out);
}
