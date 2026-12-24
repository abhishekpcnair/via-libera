// Pure builders behind the Stats page (D-72, docs/stories/stats-and-back.md). No store, no DOM, no clock: days come
// in as strings, the day of a timestamp through a function. Every result is rounded for the screen.

/** A snapshot of one day, kept under the settings key `statsDaily` (one entry a day, the latest SNAPSHOT_DAYS). */
export interface Snapshot {
  mid: number;
  lo: number;
  hi: number;
  pass: number;
  open: number;
}
export type Snapshots = Record<string, Snapshot>;
export const SNAPSHOT_DAYS = 365;

/** The snapshots map from a stored value: anything that is not a well-formed entry is left out. */
export function readSnapshots(v: unknown): Snapshots {
  const out: Snapshots = {};
  if (!v || typeof v !== 'object' || Array.isArray(v)) return out;
  for (const [day, s] of Object.entries(v as Record<string, unknown>)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !s || typeof s !== 'object') continue;
    const r = s as Record<string, unknown>;
    const n = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) ? x : null);
    const mid = n(r.mid),
      lo = n(r.lo),
      hi = n(r.hi),
      pass = n(r.pass),
      open = n(r.open);
    if (mid === null || lo === null || hi === null) continue;
    out[day] = { mid, lo, hi, pass: pass ?? 0, open: open ?? 0 };
  }
  return out;
}

/**
 * The settings patch that adds today's snapshot (a map merges key by key, so a restore merges the copy's days), and
 * removes the oldest days beyond `cap` (null removes a key). Null when today is already kept: once a day at most.
 */
export function snapshotPatch(cur: unknown, day: string, row: Snapshot, cap = SNAPSHOT_DAYS): Record<string, Snapshot | null> | null {
  const have = readSnapshots(cur);
  if (have[day]) return null;
  const patch: Record<string, Snapshot | null> = { [day]: row };
  const days = [...Object.keys(have), day].sort();
  for (const d of days.slice(0, Math.max(0, days.length - cap))) patch[d] = null;
  return patch;
}

/** The smallest error count whose cumulative probability reaches q (as the Result's range). */
export function countQuantile(dist: number[], q: number): number {
  let acc = 0;
  for (let k = 0; k < dist.length; k++) {
    acc += dist[k] as number;
    if (acc >= q - 1e-9) return k;
  }
  return dist.length - 1;
}

/** Expected errors in a mock as the Result shows them: E rounded, and the 10th to 90th percentile of the error count. */
export function errorsRange(mid: number, dist: number[]): { mid: number; lo: number; hi: number } {
  const m = Math.round(mid);
  return { mid: m, lo: Math.min(countQuantile(dist, 0.1), m), hi: Math.max(countQuantile(dist, 0.9), m) };
}

/** The shown pass count stays within 1 to 9 of 10: "10 of 10" reads as a certainty and "0 of 10" as hopeless (D-75).
 *  The screen says "9 or more" at the top and "1 or fewer" at the bottom. */
export const PASS_MIN = 1;
export const PASS_MAX = 9;
const clampPass = (x: number) => Math.min(PASS_MAX, Math.max(PASS_MIN, x));

/** The pass chance as "about n of 10 mocks", with its range; integers, 1 <= lo <= n <= hi <= 9 (D-75).
 *  `top` / `bottom` mark the clamped ends from the unclamped count: round(10 x pass) is 10 / 0 (D-76). */
export function passOf10(pass: number, lo = pass, hi = pass): { n: number; lo: number; hi: number; top: boolean; bottom: boolean } {
  const raw = Math.round(10 * pass);
  const n = clampPass(raw);
  return {
    n,
    lo: Math.min(n, clampPass(Math.round(10 * lo))),
    hi: Math.max(n, clampPass(Math.round(10 * hi))),
    top: raw >= 10,
    bottom: raw <= 0,
  };
}

/** A chance right (0 to 1) and its range as whole numbers out of 10, lo <= mid <= hi. */
export function of10(p: number, lo: number, hi: number): { mid: number; lo: number; hi: number } {
  const mid = Math.round(10 * p);
  return { mid, lo: Math.min(mid, Math.round(10 * lo)), hi: Math.max(mid, Math.round(10 * hi)) };
}

/** Fewer answers than this and a topic or rule has no estimate on screen (as Progress, D-45). */
export const FEW_ANSWERS = 3;

/** "How sure", from the width of the range out of 10: 2 or less fairly sure, 3 to 5 not sure yet, wider (or under 3
 *  answers) too few answers yet. */
export function howSure(r: { lo: number; hi: number }, answers: number): 'fair' | 'unsure' | 'few' {
  if (answers < FEW_ANSWERS) return 'few';
  const w = r.hi - r.lo;
  return w <= 2 ? 'fair' : w <= 5 ? 'unsure' : 'few';
}

/** The `n` days ending on `today`, oldest first. */
export function lastDays(today: string, n: number, addDay: (d: string, k: number) => string): string[] {
  return Array.from({ length: n }, (_, k) => addDay(today, k - n + 1));
}

export interface AnswerRow {
  ts: number;
  mode: string;
  ok: 0 | 1;
  ms: number;
  dk?: 0 | 1;
}

/** Per day of `days`: every answer (the check included), minutes, and right of answered outside the check. */
export function dayRows(evs: AnswerRow[], days: string[], dayOf: (ts: number) => string): { day: string; answers: number; minutes: number; answered: number; right: number }[] {
  const at = new Map(days.map((d) => [d, { day: d, answers: 0, ms: 0, answered: 0, right: 0 }]));
  for (const e of evs) {
    if (typeof e.ts !== 'number' || !Number.isFinite(e.ts)) continue;
    const r = at.get(dayOf(e.ts));
    if (!r) continue;
    r.answers++;
    r.ms += typeof e.ms === 'number' && Number.isFinite(e.ms) ? Math.min(120000, Math.max(0, e.ms)) : 0;
    if (e.mode === 'c') continue;
    r.answered++;
    if (e.ok && !e.dk) r.right++;
  }
  return days.map((d) => {
    const r = at.get(d)!;
    return { day: d, answers: r.answers, minutes: Math.round(r.ms / 60000), answered: r.answered, right: r.right };
  });
}

/** Weeks of 7 days ending today (the last `n`, oldest first), from day rows. */
export function weekRows(rows: { day: string; answered: number; right: number }[], n: number): { start: string; answered: number; right: number }[] {
  const out: { start: string; answered: number; right: number }[] = [];
  for (let w = 0; w < n; w++) {
    const end = rows.length - w * 7;
    const part = rows.slice(Math.max(0, end - 7), end);
    if (!part.length) break;
    out.unshift({ start: part[0]!.day, answered: part.reduce((a, r) => a + r.answered, 0), right: part.reduce((a, r) => a + r.right, 0) });
  }
  return out;
}

/** The median of a list of whole numbers, rounded; 0 for none. */
export function medianOf(xs: number[]): number {
  if (!xs.length) return 0;
  const s = xs.slice().sort((a, b) => a - b),
    m = s.length >> 1;
  return Math.round(s.length % 2 ? s[m]! : (s[m - 1]! + s[m]!) / 2);
}

/**
 * The day-by-day expected errors: `series` is the engine's [answers, E at the end of the study day] for the last day
 * boundaries, one per study day but the last (the study days of the log are in order, so the k-th from the end of the
 * series is the study day k + 1 from the end). Today's value of the day closes the line. The range comes from the
 * snapshots only.
 */
export function seriesRows(
  activeDays: string[],
  series: [number, number][],
  today: { day: string; mid: number; lo: number; hi: number },
  snaps: Snapshots,
  mocks: { day: string; errors: number }[],
  max = 60,
): { day: string; mid: number; lo: number | null; hi: number | null; mockErrors: number[] }[] {
  const past = activeDays.filter((d) => d < today.day);
  // the boundaries the series saw are between consecutive active days, so the series ends on the last active day
  // before the newest one
  const closed = activeDays.slice(0, -1);
  const pts = new Map<string, number>();
  const k0 = closed.length - series.length;
  series.forEach(([, e], k) => {
    const d = closed[k0 + k];
    if (d) pts.set(d, e);
  });
  // the last active day before today has no boundary yet when today has no answers: it takes its snapshot, if any
  const rows = past
    .filter((d) => pts.has(d) || snaps[d])
    .map((d) => ({ day: d, mid: pts.get(d) ?? snaps[d]!.mid }))
    .slice(-(max - 1));
  rows.push({ day: today.day, mid: today.mid });
  return rows.map((r) => {
    const s = r.day === today.day ? { lo: today.lo, hi: today.hi } : snaps[r.day];
    const mid = Math.round(r.mid * 10) / 10;
    return {
      day: r.day,
      mid,
      lo: s ? Math.min(s.lo, mid) : null,
      hi: s ? Math.max(s.hi, mid) : null,
      mockErrors: mocks.filter((m) => m.day === r.day).map((m) => m.errors),
    };
  });
}

/** The answers the calibration card needs before it shows, and the least answers a group needs to be shown. */
export const CALIBRATION_GATE = 300;
export const CALIBRATION_MIN_GROUP = 30;
/** Predictions kept for the card (a ring of the latest). */
export const CALIBRATION_KEEP = 3000;

/**
 * The engine's guesses against what happened: groups by the guess rounded (under 5, 5, 6, 7, 8, 9 in 10), each with at least
 * `minGroup` answers; the gap is the answer-weighted mean of (actual − expected) over the groups shown, out of 10.
 * Null before `gate` answers.
 */
export function calibration(
  preds: { p: number; ok: boolean }[],
  total = preds.length,
  gate = CALIBRATION_GATE,
  minGroup = CALIBRATION_MIN_GROUP,
): { bins: { group: number; n: number; expected: number; actual: number; x: number; y: number }[]; gap: number | null; verdict: 'match' | 'hopeful' | 'careful' | null } | null {
  if (total < gate) return null;
  const g = new Map<number, { n: number; p: number; right: number }>();
  for (const x of preds) {
    // the group is the guess rounded out of 10, so a group's name and its mean guess agree
    const k = Math.max(4, Math.min(9, Math.round(x.p * 10)));
    const b = g.get(k) ?? { n: 0, p: 0, right: 0 };
    b.n++;
    b.p += x.p;
    if (x.ok) b.right++;
    g.set(k, b);
  }
  const shown = [...g.entries()].filter(([, b]) => b.n >= minGroup).sort((a, b) => a[0] - b[0]);
  const n = shown.reduce((a, [, b]) => a + b.n, 0);
  const gap = n ? shown.reduce((a, [, b]) => a + (b.right - b.p), 0) / n * 10 : null;
  const verdict = gap === null ? null : Math.abs(gap) <= 0.5 ? 'match' : gap < 0 ? 'hopeful' : 'careful';
  return {
    bins: shown.map(([group, b]) => ({
      group, n: b.n, expected: Math.round((b.p / b.n) * 10), actual: Math.round((b.right / b.n) * 10), x: (b.p / b.n) * 10, y: (b.right / b.n) * 10,
    })),
    gap: gap === null ? null : Math.round(gap * 10) / 10,
    verdict,
  };
}

/** Words that never show on the Stats page (D-72): model terms. */
export const STATS_BANNED = ['theta', 'irt', 'fsrs', 'posterior', 'logit', 'calibration', 'brier', 'model', 'algorithm', 'calibrazione', 'modello', 'algoritmo'];
