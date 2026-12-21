/* eslint-disable @typescript-eslint/no-explicit-any */
// Difficulty priors (EXAM-AND-CONTENT section 6, the only spec; D-19) and the engine's view of the bank.
// b = r_sub + f_trap + f_len + f_fig + f_tf, centred at 0, clamped to ±1.5. trap = 1 for neg, abs and lim.
import { markSplit } from '../marks';
import { DOUBLE } from '../bank';
import { clamp, type Qid } from './types';

export interface Priors {
  version: number;
  items: Record<Qid, [b0: number, trap: 0 | 1]>;
}
export const PRIORS_VERSION = 1;
/** Sign chapters (0-based): the subtopic rating already covers the figure. */
export const SIGN_CHAPTERS = new Set([1, 2, 3, 4, 7, 8, 9]);
/** Precedenza e incroci (0-based). */
export const CROSSING_CHAPTER = 13;
export const DEFAULT_RATING = 3;
export const B_CLAMP = 1.5;

/** SME starting weights. Signs are under SME veto. */
export const W = {
  rating: 0.4,
  absTrue: 0.5,
  absFalse: -0.15,
  neg: 0.25,
  neg2: 0.15,
  lim: 0.2,
  lenPerSd: 0.15,
  lenCap: 0.3,
  fig: 0.15,
  figCrossing: 0.3,
  tf: 0,
} as const;

export interface Features {
  abs: number;
  neg: number;
  lim: number;
  len: number;
  fig: boolean;
  ans: 0 | 1;
  ch: number;
  trap: 0 | 1;
}
export function featuresOf(text: string, ans: number, fig: unknown, ch: number): Features {
  let abs = 0,
    neg = 0,
    lim = 0;
  for (const p of markSplit(text, 'it')) {
    if (p.cls === 'abs') abs++;
    else if (p.cls === 'neg') neg++;
    else if (p.cls === 'lim') lim++;
  }
  return { abs, neg, lim, len: text.length, fig: !!fig, ans: ans ? 1 : 0, ch, trap: abs + neg + lim > 0 ? 1 : 0 };
}

export interface LenStats {
  median: number;
  sd: number;
}
/** Raw (uncentred) prior difficulty from the features and the subtopic rating. */
export function rawB(f: Features, r: number, len: LenStats): number {
  let b = (r - 3) * W.rating;
  if (f.abs) b += f.ans ? W.absTrue : W.absFalse;
  if (f.neg) b += W.neg + (f.neg >= 2 ? W.neg2 : 0);
  if (f.lim) b += W.lim;
  if (len.sd > 0 && f.len > len.median) b += Math.min(W.lenCap, (W.lenPerSd * (f.len - len.median)) / len.sd);
  if (f.fig && !SIGN_CHAPTERS.has(f.ch)) b += f.ch === CROSSING_CHAPTER ? W.figCrossing : W.fig;
  b += f.ans ? 0 : W.tf;
  return b;
}

// ---------- SME ratings files ----------
export interface RatingEntry {
  r: number;
  r2?: number;
  why?: string;
  name?: string;
}
export interface RatingFile {
  name: string;
  data: Record<string, RatingEntry>;
}
export interface RatingsReport {
  files: { name: string; base: 0 | 1; keys: number; resolved: number; nameMismatch: number }[];
  overlaps: string[];
  unresolved: string[];
  missing: string[];
  rated: number;
  total: number;
}

function resolveKey(subs: string[][], key: string, base: 0 | 1): { c: number; s: number } | null {
  const bar = key.indexOf('|'),
    sep = bar >= 0 ? bar : key.indexOf(':');
  if (sep < 0) return null;
  const c = Number(key.slice(0, sep)) - base,
    rest = key.slice(sep + 1),
    list = subs[c];
  if (!Number.isInteger(c) || !list) return null;
  let s = list.indexOf(rest);
  if (s < 0 && /^\d+$/.test(rest) && +rest < list.length) s = +rest;
  return s < 0 ? null : { c, s };
}

/** Score a reading of one file as 1-based or 0-based chapter numbers: resolved keys, matching `name` fields,
 *  and chapters whose key count equals their subtopic count. The files do not agree on one base. */
function baseScore(subs: string[][], f: RatingFile, base: 0 | 1): { score: number; resolved: number; nameMismatch: number } {
  let score = 0,
    resolved = 0,
    nameMismatch = 0;
  const perCh: Record<number, number> = {};
  for (const [k, v] of Object.entries(f.data)) {
    const at = resolveKey(subs, k, base);
    if (!at) continue;
    resolved++;
    score++;
    perCh[at.c] = (perCh[at.c] || 0) + 1;
    if (v && v.name) {
      if (subs[at.c]![at.s] === v.name) score += 2;
      else {
        score -= 2;
        nameMismatch++;
      }
    }
  }
  for (const c in perCh) if (perCh[c] === subs[+c]!.length) score += 5;
  return { score, resolved, nameMismatch };
}

/** Merge the SME rating files into one rating per subtopic key "c:s" (0-based chapter). Missing subtopics get 3. */
export function resolveRatings(subs: string[][], files: RatingFile[]): { ratings: Record<string, number>; report: RatingsReport } {
  const got: Record<string, number[]> = {},
    report: RatingsReport = { files: [], overlaps: [], unresolved: [], missing: [], rated: 0, total: 0 };
  for (const f of files) {
    const s1 = baseScore(subs, f, 1),
      s0 = baseScore(subs, f, 0),
      base: 0 | 1 = s0.score > s1.score ? 0 : 1,
      pick = base ? s1 : s0;
    report.files.push({ name: f.name, base, keys: Object.keys(f.data).length, resolved: pick.resolved, nameMismatch: pick.nameMismatch });
    for (const [k, v] of Object.entries(f.data)) {
      const at = resolveKey(subs, k, base);
      const r = v && Number(v.r);
      if (!at || !(r >= 1 && r <= 5)) {
        report.unresolved.push(f.name + ':' + k);
        continue;
      }
      (got[at.c + ':' + at.s] || (got[at.c + ':' + at.s] = [])).push(r);
    }
  }
  const ratings: Record<string, number> = {};
  subs.forEach((list, c) =>
    list.forEach((_n, s) => {
      const k = c + ':' + s,
        rs = got[k];
      report.total++;
      if (!rs) {
        report.missing.push(k);
        ratings[k] = DEFAULT_RATING;
        return;
      }
      if (rs.length > 1) report.overlaps.push(k);
      report.rated++;
      ratings[k] = rs.reduce((a, b) => a + b, 0) / rs.length;
    }),
  );
  return { ratings, report };
}

/** priors.json from the bank and the merged ratings. Only verified rows (q[6]) are kept; first row wins on a duplicate qid. */
export function buildPriors(bank: { chapters: { subs: string[] }[]; q: any[] }, ratings: Record<string, number>): Priors {
  const rows = bank.q.filter((q) => q[6]);
  const seen = new Set<string>(),
    uniq = rows.filter((q) => (seen.has(q[5]) ? false : (seen.add(q[5]), true)));
  const lens = uniq.map((q) => String(q[1]).length).sort((a, b) => a - b);
  const med = lens[Math.floor(lens.length / 2)] || 0,
    mean = lens.reduce((a, b) => a + b, 0) / (lens.length || 1),
    sd = Math.sqrt(lens.reduce((a, b) => a + (b - mean) * (b - mean), 0) / (lens.length || 1));
  const raw = uniq.map((q) => {
    const f = featuresOf(String(q[1]), q[2], q[3], q[0]);
    return { qid: q[5] as string, b: rawB(f, ratings[q[0] + ':' + q[4]] ?? DEFAULT_RATING, { median: med, sd }), trap: f.trap };
  });
  const centre = raw.reduce((a, x) => a + x.b, 0) / (raw.length || 1);
  const items: Priors['items'] = {};
  raw
    .slice()
    .sort((a, b) => (a.qid < b.qid ? -1 : a.qid > b.qid ? 1 : 0))
    .forEach((x) => {
      items[x.qid] = [Math.round(clamp(x.b - centre, -B_CLAMP, B_CLAMP) * 1000) / 1000, x.trap];
    });
  return { version: PRIORS_VERSION, items };
}

// ---------- the engine's bank view ----------
/** Flat arrays over the verified, de-duplicated items. Index i is the engine's item index. */
export interface EngineBank {
  n: number;
  qid: Qid[];
  ch: Int16Array;
  sub: Int16Array;
  key: string[];
  b0: Float64Array;
  trap: Uint8Array;
  ans: Uint8Array;
  fig: number[];
  len: Int32Array;
  idx: Map<Qid, number>;
  byCh: number[][];
  bySub: Map<string, number[]>;
  subsOf: string[][];
  quota: number[];
  /** share of the subtopic within its chapter */
  share: Map<string, number>;
  chapters: number;
  lenMedian: number;
}
export function quotaTable(chapters: number): number[] {
  return Array.from({ length: chapters }, (_, c) => (DOUBLE.indexOf(c) > -1 ? 2 : 1));
}
export function engineBank(bank: { chapters: { subs: string[] }[]; q: any[] }, priors: Priors | null): EngineBank {
  const seen = new Set<string>(),
    rows = bank.q.filter((q) => q[6] && !seen.has(q[5]) && (seen.add(q[5]), true));
  const n = rows.length,
    C = bank.chapters.length;
  const eb: EngineBank = {
    n,
    qid: [],
    ch: new Int16Array(n),
    sub: new Int16Array(n),
    key: [],
    b0: new Float64Array(n),
    trap: new Uint8Array(n),
    ans: new Uint8Array(n),
    fig: [],
    len: new Int32Array(n),
    idx: new Map(),
    byCh: Array.from({ length: C }, () => []),
    bySub: new Map(),
    subsOf: Array.from({ length: C }, () => []),
    quota: quotaTable(C),
    share: new Map(),
    chapters: C,
    lenMedian: 0,
  };
  rows.forEach((q, i) => {
    const k = q[0] + ':' + q[4],
      p = priors && priors.items[q[5]];
    eb.qid.push(q[5]);
    eb.ch[i] = q[0];
    eb.sub[i] = q[4];
    eb.key.push(k);
    eb.b0[i] = p ? p[0] : 0;
    eb.trap[i] = p ? p[1] : featuresOf(String(q[1]), q[2], q[3], q[0]).trap;
    eb.ans[i] = q[2] ? 1 : 0;
    eb.fig.push(+q[3] || 0);
    eb.len[i] = String(q[1]).length;
    eb.idx.set(q[5], i);
    eb.byCh[q[0]]!.push(i);
    let l = eb.bySub.get(k);
    if (!l) {
      eb.bySub.set(k, (l = []));
      eb.subsOf[q[0]]!.push(k);
    }
    l.push(i);
  });
  for (const [k, l] of eb.bySub) eb.share.set(k, l.length / eb.byCh[+k.split(':')[0]!]!.length);
  const ls = Array.from(eb.len).sort((a, b) => a - b);
  eb.lenMedian = ls[Math.floor(ls.length / 2)] || 95;
  return eb;
}
