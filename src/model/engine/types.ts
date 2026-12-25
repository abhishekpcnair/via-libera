// Shared types and small pure helpers of the v0.2 engine (TECH-DESIGN-BE sections 1, 2 and 4).
// No DOM, no Date.now(), no Math.random(): time comes in as a Clock, randomness as an rng.

export type Qid = string;
export type Mode = 'c' | 'd' | 'p' | 'w' | 'g' | 'f' | 'x' | 'r' | 's' | 'i';
export interface Ev {
  sid: string;
  seq: number;
  qid: Qid;
  ok: 0 | 1;
  ms: number;
  changed: 0 | 1 | 2;
  mode: Mode | string;
  ts: number;
  dk?: 0 | 1;
}
export interface Gauss {
  mu: number;
  v: number;
}
export interface Clock {
  now: number;
  /** Minutes to add to UTC to get local time (CET = 60). */
  tzOffsetMin: number;
}
export type Rng = () => number;

/** Review modes update memory and item difficulty, not skill. */
export const REVIEW_MODES_V2 = new Set(['r', 's']);
export const KNOWN_MODES = new Set(['c', 'd', 'p', 'w', 'g', 'f', 'x', 'r', 's', 'i']);
/** Answers imported from paper sheets (the old app's 'sd', mapped by store/legacy.ts, V1): level evidence at a reduced
 *  weight, no learning step, no memory card, not a study day. */
export const IMPORT_MODES = new Set(['i']);
export const DAY_MS = 864e5;

/** Local calendar day (YYYY-MM-DD) of a timestamp. The only date function of the engine. */
// replay asks for the day of every answer; most fall on the day before, so the last one is kept
let lastDayN = NaN,
  lastDay = '';
export function dayOf(ts: number, clock: Pick<Clock, 'tzOffsetMin'>): string {
  const local = ts + clock.tzOffsetMin * 60000,
    n = Math.floor(local / DAY_MS);
  if (n !== lastDayN) {
    const s = new Date(local).toISOString().slice(0, 10);
    if (!Number.isFinite(n)) return s; // an invalid time throws in toISOString, as before
    lastDayN = n;
    lastDay = s;
  }
  return lastDay;
}
/** Whole days from day a to day b (ISO dates); never negative. */
export function daysFrom(a: string, b: string): number {
  return Math.max(0, Math.round((Date.parse(b + 'T00:00:00Z') - Date.parse(a + 'T00:00:00Z')) / DAY_MS));
}
export function addDay(iso: string, n: number): string {
  return new Date(Date.parse(iso + 'T00:00:00Z') + n * DAY_MS).toISOString().slice(0, 10);
}

export const sigmoid = (x: number): number => 1 / (1 + Math.exp(-x));
export const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
export const clampP = (p: number): number => clamp(p, 0.02, 0.98);
/** Probit approximation of E[sigmoid(X)] for X ~ N(m, v). */
export const sigmoidMean = (m: number, v: number): number => sigmoid(m / Math.sqrt(1 + (Math.PI * v) / 8));

/** Guessing model (D-06, DEF-08). With it on, the logit is P(the learner knows the rule), k. A forced true/false
 *  answer is right with P = GUESS·(1 − k) + (1 − SLIP)·k: a learner who does not know is right half the time by
 *  luck, and one who knows still slips now and then. "Non lo so" is given only by a learner who does not know. */
export const GUESS = 0.5;
export const SLIP = 0.02;
/** P(correct) of a forced answer from P(knows), clamped to [0.02, 0.98]. */
export const pFromKnow = (k: number): number => clampP(GUESS * (1 - k) + (1 - SLIP) * k);
/** P(knows) behind a forced-answer P(correct): the inverse of pFromKnow, kept inside [0.01, 0.99]. */
export const knowFromP = (p: number): number => clamp((p - GUESS) / (1 - SLIP - GUESS), 0.01, 0.99);

/** mulberry32: a small seeded generator for tests and the simulator. */
export function seededRng(seed: number): Rng {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Standard normal draw (Box-Muller). */
export function normal(rng: Rng): number {
  let u = 0;
  while (u <= 1e-12) u = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * rng());
}
/** A 32-bit hash of a string (FNV-1a), for plan seeds. */
export function hash32(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}
export function quantile(sorted: number[], q: number): number {
  if (!sorted.length) return NaN;
  const pos = (sorted.length - 1) * q,
    lo = Math.floor(pos),
    hi = Math.ceil(pos);
  return (sorted[lo] as number) + ((sorted[hi] as number) - (sorted[lo] as number)) * (pos - lo);
}
export function median(xs: number[]): number {
  return quantile(xs.slice().sort((a, b) => a - b), 0.5);
}
/** Median of pairwise slopes of [x, y] points; null with fewer than 2 distinct x. */
export function theilSenSlope(pts: [number, number][]): number | null {
  const sl: number[] = [];
  for (let i = 0; i < pts.length; i++)
    for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[j]![0] - pts[i]![0];
      if (Math.abs(dx) > 1e-9) sl.push((pts[j]![1] - pts[i]![1]) / dx);
    }
  if (!sl.length) return null;
  sl.sort((a, b) => a - b);
  return sl[Math.floor(sl.length / 2)] as number;
}
