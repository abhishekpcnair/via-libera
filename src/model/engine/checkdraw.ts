// The adaptive knowledge check (60 statements, TECH-DESIGN-BE 4.5 nextCheckItem).
// First one item per chapter in quota order (the five quota-2 chapters first), then the subtopic with the
// largest quota × share × variance of its skill, and in it the item whose difficulty is nearest the learner's θ.
import type { Ability } from './ability';
import type { EngineBank } from './priors';
import type { Qid, Rng } from './types';

export const CHECK_LEN = 60;

/** Chapter order of the opening round: quota descending, then chapter number. */
export function checkChapterOrder(eb: EngineBank): number[] {
  return Array.from({ length: eb.chapters }, (_, c) => c).sort((x, y) => eb.quota[y]! - eb.quota[x]! || x - y);
}

export function nextCheckItem(eb: EngineBank, a: Ability, asked: Qid[], rng: Rng, available?: (q: Qid) => boolean): Qid | null {
  if (asked.length >= CHECK_LEN) return null;
  const seen = new Set(asked),
    okq = (i: number) => !seen.has(eb.qid[i]!) && (!available || available(eb.qid[i]!));
  const askedCh = new Set<number>(),
    askedSub = new Map<string, number>();
  for (const q of asked) {
    const i = eb.idx.get(q);
    if (i === undefined) continue;
    askedCh.add(eb.ch[i]!);
    askedSub.set(eb.key[i]!, (askedSub.get(eb.key[i]!) || 0) + 1);
  }
  const pickNear = (pool: number[]): Qid | null => {
    const c = pool.filter(okq);
    if (!c.length) return null;
    let best = -1,
      bv = Infinity;
    for (const i of c) {
      const th = a.g.mu + a.ch[eb.ch[i]!]!.mu + (a.sub[eb.key[i]!]?.mu ?? 0);
      const v = Math.abs(eb.b0[i]! - th) + 0.3 * rng(); // a little noise so two learners do not see the same check
      if (v < bv) {
        bv = v;
        best = i;
      }
    }
    return eb.qid[best]!;
  };
  for (const c of checkChapterOrder(eb)) {
    if (askedCh.has(c)) continue;
    const q = pickNear(eb.byCh[c]!);
    if (q) return q;
  }
  let bestK: string | null = null,
    bv = -1;
  for (const [k, l] of eb.bySub) {
    const c = +k.split(':')[0]!,
      v = (a.sub[k]?.v ?? 0.25) + a.ch[c]!.v,
      score = (eb.quota[c]! * eb.share.get(k)! * v) / (1 + (askedSub.get(k) || 0));
    if (score > bv && l.some(okq)) {
      bv = score;
      bestK = k;
    }
  }
  return bestK ? pickNear(eb.bySub.get(bestK)!) : null;
}
