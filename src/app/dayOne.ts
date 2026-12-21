// The day of the check: Result names the weak topics and Today starts with the same ones, in the same order (D-44).
// The engine picks its blocks with a random draw, so on its own it may leave out the topics Result has just named.
// Pure functions, no store: the facade passes the engine in as `make`.

/** What the plan needs to know about a block here; the facade's StoredBlock has more. */
export interface DayBlock {
  id: string;
  ch: number | null;
  exam: boolean;
  mode: string;
  qids: string[];
  modes: string[];
  reason: string;
  minutes: number;
  rank?: number;
}

/** Fewest statements worth a step (the engine stops at the same size). */
const MIN_STEP = 3;

export const isTopicBlock = (b: DayBlock): boolean => !b.exam && b.mode !== 'r' && b.ch !== null;

/** The first n statements of a block, with the minutes in proportion. */
function cut<B extends DayBlock>(b: B, n: number): B {
  if (b.qids.length <= n) return b;
  return { ...b, qids: b.qids.slice(0, n), modes: b.modes.slice(0, n), minutes: (b.minutes * n) / b.qids.length };
}

/**
 * Day-one blocks: the weak topics of the check first, in Result's order, named as the weakest; then the engine's other
 * topics. The number of statements stays what the engine planned for the day. `make` builds a block for a topic the
 * engine left out (null when it has nothing for it).
 * A topic without a clear weakness in the check is never called weak: it says "we have not seen enough of this yet".
 */
export function dayOneBlocks<B extends DayBlock>(blocks: B[], weak: readonly number[], make: (ch: number) => B | null): B[] {
  let left = blocks.filter(isTopicBlock).reduce((n, b) => n + b.qids.length, 0);
  const first = new Map<number, B>();
  for (const b of blocks) if (isTopicBlock(b) && b.ch !== null && !first.has(b.ch)) first.set(b.ch, b);
  const topics: B[] = [];
  const add = (b: B | null | undefined, over: Partial<DayBlock>) => {
    if (!b || !b.qids.length || left < MIN_STEP) return;
    const step = { ...cut(b, left), ...over };
    topics.push(step);
    left -= step.qids.length;
  };
  weak.forEach((ch, i) => {
    if (left >= MIN_STEP) add(first.get(ch) ?? make(ch), { rank: i + 1, reason: i === 0 ? 'shareTop' : 'shareRank' });
  });
  for (const [ch, b] of first) {
    if (weak.includes(ch)) continue;
    const claimsWeak = b.reason === 'shareTop' || b.reason === 'shareRank' || b.reason === 'share';
    add(b, claimsWeak ? { reason: 'explore' } : {});
  }
  return [...topics, ...blocks.filter((b) => !isTopicBlock(b))];
}
