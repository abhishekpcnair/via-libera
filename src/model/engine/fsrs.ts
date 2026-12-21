// FSRS-5 memory model (TECH-DESIGN-BE 4.3), ported formulas with the default weights and target retention 0.9.
// Grades: 1 Again (wrong), 2 Hard (right but changed or slow), 3 Good (right). Easy is never given.
import { clamp, DAY_MS, type Clock, type Ev } from './types';

export type FsrsParams = number[];
/** FSRS-5 default weights (w0..w18). */
export const FSRS5_DEFAULT: FsrsParams = [
  0.40255, 1.18385, 3.173, 15.69105, 7.1949, 0.5345, 1.4604, 0.0046, 1.54575, 0.1192, 1.01925, 1.9395, 0.11, 0.29605, 2.2698, 0.2315,
  2.9898, 0.51655, 0.6621,
];
export const DECAY = -0.5;
export const FACTOR = 19 / 81;
export const RETENTION = 0.9;
const S_MIN = 0.01,
  S_MAX = 36500;

export interface Mem {
  s: number;
  d: number;
  last: number;
  due: number;
  reps: number;
  lapses: number;
}
export type Grade = 1 | 2 | 3 | 4;

/** Recall probability after t days at stability s. */
export const forgetting = (t: number, s: number): number => 1 / Math.sqrt(1 + (FACTOR * Math.max(0, t)) / s); // = (…)^DECAY; sqrt is much faster than pow
/** Days until recall falls to r. */
export const intervalFor = (s: number, r = RETENTION): number => (s / FACTOR) * (Math.pow(r, 1 / DECAY) - 1);
const initS = (g: Grade, w: FsrsParams): number => Math.max(S_MIN, w[g - 1]!);
const initD = (g: Grade, w: FsrsParams): number => clamp(w[4]! - Math.exp(w[5]! * (g - 1)) + 1, 1, 10);
function nextD(d: number, g: Grade, w: FsrsParams): number {
  const delta = -w[6]! * (g - 3),
    damped = d + (delta * (10 - d)) / 9;
  return clamp(w[7]! * initD(4, w) + (1 - w[7]!) * damped, 1, 10);
}
function recallS(d: number, s: number, r: number, g: Grade, w: FsrsParams): number {
  const hard = g === 2 ? w[15]! : 1,
    easy = g === 4 ? w[16]! : 1;
  return s * (1 + Math.exp(w[8]!) * (11 - d) * Math.pow(s, -w[9]!) * (Math.exp(w[10]! * (1 - r)) - 1) * hard * easy);
}
function forgetS(d: number, s: number, r: number, w: FsrsParams): number {
  return Math.min(s, w[11]! * Math.pow(d, -w[12]!) * (Math.pow(s + 1, w[13]!) - 1) * Math.exp(w[14]! * (1 - r)));
}
const shortS = (s: number, g: Grade, w: FsrsParams): number => s * Math.exp(w[17]! * (g - 3 + w[18]!));

/** One review at clock.now. A first review starts the card; a same-day review uses the short-term formula. */
export function review(m: Mem | null, g: Grade, clock: Pick<Clock, 'now'>, w: FsrsParams = FSRS5_DEFAULT): Mem {
  const now = clock.now;
  let s: number, d: number;
  if (!m) {
    s = initS(g, w);
    d = initD(g, w);
  } else {
    const t = Math.max(0, now - m.last) / DAY_MS;
    if (t < 1) s = shortS(m.s, g, w);
    else {
      const r = forgetting(t, m.s);
      s = g === 1 ? forgetS(m.d, m.s, r, w) : recallS(m.d, m.s, r, g, w);
    }
    d = nextD(m.d, g, w);
  }
  s = clamp(s, S_MIN, S_MAX);
  const ivl = Math.max(1, Math.round(intervalFor(s)));
  return {
    s,
    d,
    last: now,
    due: now + ivl * DAY_MS,
    reps: (m ? m.reps : 0) + 1,
    lapses: (m ? m.lapses : 0) + (g === 1 && m ? 1 : 0),
  };
}

export function retrievability(m: Mem, clock: Pick<Clock, 'now'>): number {
  return forgetting(Math.max(0, clock.now - m.last) / DAY_MS, m.s);
}

export interface Pace {
  /** median ms per character of the learner's answers; null before 100 answers */
  msPerChar: number | null;
}
/** wrong = Again; right but changed, or right and slow (over twice the learner's median per character) = Hard; else Good. */
export function grade(ev: Pick<Ev, 'ok' | 'changed' | 'ms' | 'dk'>, pace: Pace, chars = 95): 1 | 2 | 3 {
  if (!ev.ok || ev.dk) return 1;
  if (ev.changed) return 2;
  if (pace.msPerChar !== null && ev.ms / Math.max(20, chars) > 2 * pace.msPerChar) return 2;
  return 3;
}

export interface ReviewLog {
  qid: string;
  ts: number;
  g: Grade;
}
/** Log-loss of the recall predictions of `w` on a review history (first review of each item is not predicted). */
export function recallLoss(reviews: ReviewLog[], w: FsrsParams): { loss: number; n: number } {
  const by = new Map<string, ReviewLog[]>();
  for (const r of reviews) {
    const l = by.get(r.qid);
    if (l) l.push(r);
    else by.set(r.qid, [r]);
  }
  let loss = 0,
    n = 0;
  for (const l of by.values()) {
    l.sort((a, b) => a.ts - b.ts);
    let m: Mem | null = null;
    for (const r of l) {
      if (m && r.ts - m.last >= DAY_MS) {
        const p = clamp(forgetting((r.ts - m.last) / DAY_MS, m.s), 1e-4, 1 - 1e-4),
          y = r.g > 1 ? 1 : 0;
        loss -= y ? Math.log(p) : Math.log(1 - p);
        n++;
      }
      m = review(m, r.g, { now: r.ts }, w);
    }
  }
  return { loss: n ? loss / n : 0, n };
}

/** How well the learner holds on to reviewed items: mean of (remembered − predicted recall) over repeat reviews at
 *  least a day apart. Below 0: forgets faster than the default curve. n = 0 when there is nothing to compare. */
export function retentionGap(reviews: ReviewLog[], w: FsrsParams = FSRS5_DEFAULT): { gap: number; n: number } {
  const mem = new Map<string, Mem>();
  let sum = 0,
    n = 0;
  for (const r of reviews) {
    const m = mem.get(r.qid) ?? null;
    if (m && r.ts - m.last >= DAY_MS / 2) {
      sum += (r.g > 1 ? 1 : 0) - forgetting((r.ts - m.last) / DAY_MS, m.s);
      n++;
    }
    mem.set(r.qid, review(m, r.g, { now: r.ts }, w));
  }
  return { gap: n ? sum / n : 0, n };
}

/** On-device refit: a few finite-difference gradient steps on the recall log-loss, with each weight kept
 *  within ±50% of its default. Returns the defaults when there are fewer than 300 predicted reviews. */
export function refit(reviews: ReviewLog[], p: FsrsParams = FSRS5_DEFAULT, steps = 8, lr = 0.05): FsrsParams {
  const base = recallLoss(reviews, p);
  if (base.n < 300) return p.slice();
  let w = p.slice(),
    cur = base.loss;
  const lo = FSRS5_DEFAULT.map((x) => Math.min(x * 0.5, x * 1.5)),
    hi = FSRS5_DEFAULT.map((x) => Math.max(x * 0.5, x * 1.5));
  const fit = [0, 1, 2, 3, 8, 9, 10, 11, 12, 13, 14];
  for (let k = 0; k < steps; k++) {
    const grad = w.map(() => 0);
    for (const i of fit) {
      const h = Math.max(1e-3, Math.abs(w[i]!) * 0.01),
        wp = w.slice();
      wp[i] = w[i]! + h;
      grad[i] = (recallLoss(reviews, wp).loss - cur) / h;
    }
    const next = w.map((x, i) => (fit.includes(i) ? clamp(x - lr * Math.max(0.05, Math.abs(FSRS5_DEFAULT[i]!)) * Math.sign(grad[i]!) * Math.min(1, Math.abs(grad[i]!) * 10), lo[i]!, hi[i]!) : x));
    const l = recallLoss(reviews, next).loss;
    if (l < cur) {
      w = next;
      cur = l;
    } else lr /= 2;
  }
  return w;
}
