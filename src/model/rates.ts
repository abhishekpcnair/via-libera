/* eslint-disable @typescript-eslint/no-explicit-any */
// Estimates: decayed error rates per chapter and subtopic, expected exam errors E, pass chance (Poisson-binomial), trend slope.
import { BASE_RATE, EXAM_MAX, EXTRA, HALF_DAYS, K_CH, K_SUB, subKey, type Bank } from './bank';

export interface SubRate {
  N: number;
  W: number;
  raw: number;
  bad: number;
  p?: number;
}
export interface Rates {
  pg: number;
  pc: number[];
  Nc: number[];
  rawC: number[];
  sub: Record<string, SubRate>;
  E: number;
  raw: number;
}

/** Decayed error rates per chapter and subtopic; ev: estimation events only. */
export function chapterRates(B: Bank, ev: any[], now: number): Rates {
  const C = B.chapters.length,
    Nc: number[] = new Array(C).fill(0),
    Wc: number[] = new Array(C).fill(0),
    rawC: number[] = new Array(C).fill(0),
    sub: Record<string, SubRate> = {};
  let N = 0,
    W = 0,
    raw = 0;
  for (const e of ev) {
    const qi = B.byQid[e[0]];
    if (qi === undefined || e[5] > now) continue;
    const q = B.q[qi];
    // SIDA imports are a hint: they shape the rates, never the answer counts
    const w = Math.pow(0.5, (now - e[5]) / 864e5 / HALF_DAYS),
      bad = e[1] ? 0 : 1,
      fresh = e[4] !== 'sd' ? 1 : 0;
    Nc[q[0]]! += w;
    Wc[q[0]]! += w * bad;
    rawC[q[0]]! += fresh;
    N += w;
    W += w * bad;
    raw += fresh;
    const k = subKey(q[0], q[4]),
      s = sub[k] || (sub[k] = { N: 0, W: 0, raw: 0, bad: 0 });
    s.N += w;
    s.W += w * bad;
    s.raw += fresh;
    s.bad += bad * fresh;
  }
  const pg = (W + BASE_RATE * 30) / (N + 30); // your overall rate moves only once there are dozens of answers
  const pc = Nc.map((n, c) => (Wc[c]! + K_CH * pg) / (n + K_CH));
  for (const k in sub) {
    const c = +(k.split(':')[0] as string),
      s = sub[k]!;
    s.p = (s.W + K_SUB * pc[c]!) / (s.N + K_SUB);
  }
  const E = pc.reduce((a, p, c) => a + B.quota[c] * p, 0);
  return { pg, pc, Nc, rawC, sub, E, raw };
}

/** Chance of 3 errors or fewer: one question per chapter, five more at the size-weighted rate (Poisson-binomial). */
export function passChance(B: Bank, pc: number[]): number {
  const ps = pc.slice(),
    avg = pc.reduce((a, p, c) => a + p * B.chapters[c].n, 0) / B.N;
  for (let i = 0; i < EXTRA; i++) ps.push(avg);
  let d: number[] = [1];
  ps.forEach((p) => {
    const nx: number[] = new Array(d.length + 1).fill(0);
    d.forEach((v, k) => {
      nx[k]! += v * (1 - p);
      nx[k + 1]! += v * p;
    });
    d = nx;
  });
  return d.slice(0, EXAM_MAX + 1).reduce((a, b) => a + b, 0);
}

export const subRate = (R: Rates, c: number, s: number): number => {
  const x = R.sub[subKey(c, s)];
  return x ? (x.p as number) : (R.pc[c] as number);
};

/** Median of pairwise slopes; pts: [x, y, …]. null with fewer than 2 distinct x. */
export function theilSen(pts: any[][]): number | null {
  const sl: number[] = [];
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[j]![0] - pts[i]![0];
      if (dx > 1e-6) sl.push((pts[j]![1] - pts[i]![1]) / dx);
    }
  if (!sl.length) return null;
  sl.sort((a, b) => a - b);
  return sl[Math.floor(sl.length / 2)] as number;
}
