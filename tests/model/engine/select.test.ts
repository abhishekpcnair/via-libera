/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  BLOCK_MAX, buildPlan, CONTRAST_SHARE, SIGN_CHAPTERS, drawExam, gain, nextCheckItem, REASON_KEY, REPEAT_N, REPEAT_SUBS, replay, seededRng, TUNE, type EngineState, type Ev,
} from '../../../src/model/engine';
import { clockAt, DAY, eb, ev, T0, TZ } from './fixture';

const E = eb();

/** A learner after the check and 4 days of practice, with many open mistakes. */
function learner(seed: number): EngineState {
  const r = seededRng(seed),
    evs: Ev[] = [],
    asked: string[] = [];
  let st = replay(E, [], TZ),
    t = T0;
  for (let k = 0; k < 60; k++) {
    const q = nextCheckItem(E, st.a, asked, r)!;
    asked.push(q);
    evs.push(ev(q, r() < 0.7 ? 1 : 0, (t += 25000), 'c'));
  }
  for (let d = 1; d <= 4; d++) {
    t = T0 + d * DAY;
    for (let k = 0; k < 80; k++) {
      const i = Math.floor(r() * E.n);
      evs.push(ev(E.qid[i]!, r() < 0.6 ? 1 : 0, (t += 25000), 'w'));
    }
  }
  st = replay(E, evs, TZ);
  return st;
}

describe('select: plan caps', () => {
  for (const seed of [11, 12, 13]) {
    it(`caps hold on a seeded plan (seed ${seed})`, () => {
      const st = learner(seed),
        clock = clockAt(T0 + 12 * DAY),
        plan = buildPlan(E, st, { minutes: 45, checkState: 'done' }, clock, seededRng(seed));
      const all = plan.blocks.flatMap((b) => b.items);
      expect(new Set(all).size).toBe(all.length); // no qid twice
      const reviews = plan.blocks.filter((b) => b.mode === 'r').reduce((a, b) => a + b.items.length, 0);
      expect(reviews).toBeGreaterThan(0);
      expect(reviews).toBeLessThanOrEqual(0.4 * plan.slots);
      for (const b of plan.blocks) {
        if (b.exam) {
          expect(b.items.length).toBe(30);
          continue;
        }
        expect(b.items.length).toBeLessThanOrEqual(BLOCK_MAX);
        // no figure twice in a block, except a sign chapter's own sign inside its subtopic
        const seenFig = new Map<number, string>();
        for (const q of b.items) {
          const i = E.idx.get(q)!,
            f = E.fig[i]!;
          if (!f) continue;
          const prev = seenFig.get(f);
          if (prev !== undefined) expect(SIGN_CHAPTERS.has(E.ch[i]!) && prev === E.key[i]).toBe(true);
          seenFig.set(f, E.key[i]!);
        }
        if (b.mode === 'w' || b.mode === 'f') {
          const subs = new Set(b.items.map((q) => E.key[E.idx.get(q)!]));
          const chs = new Set(b.items.map((q) => E.ch[E.idx.get(q)!]));
          expect(chs.size).toBe(1); // a block stays in one chapter
          expect(b.chapter).toBe([...chs][0]);
          // new items from at most 2 subtopics; more only through the same-chapter fill when those run out
          if (subs.size > 2) {
            const top = [...subs].map((k) => ({ k, n: b.items.filter((q) => E.key[E.idx.get(q)!] === k).length })).sort((x, y) => y.n - x.n);
            const left = top
              .slice(0, 2)
              .reduce((a, x) => a + E.bySub.get(x.k!)!.filter((i) => !b.items.includes(E.qid[i]!) && !st.items.has(E.qid[i]!)).length, 0);
            expect(left, `block ${b.id} spreads over ${subs.size} subtopics while its first two still have items`).toBe(0);
          }
          expect(b.rank).toBeGreaterThanOrEqual(1);
        }
        expect(b.reasonKey).toMatch(/^reason\./);
      }
    });
  }
  it('the same seed gives the same plan', () => {
    const st = learner(21),
      c = clockAt(T0 + 12 * DAY);
    expect(buildPlan(E, st, { minutes: 30, checkState: 'done' }, c)).toEqual(buildPlan(E, st, { minutes: 30, checkState: 'done' }, c));
  });
  it('contrast: blocks with false items also carry a true one from the same subtopic', () => {
    const st = learner(31),
      plan = buildPlan(E, st, { minutes: 60, checkState: 'done' }, clockAt(T0 + 12 * DAY), seededRng(3));
    expect(Math.floor(BLOCK_MAX * CONTRAST_SHARE)).toBe(2);
    let withFalse = 0,
      paired = 0;
    for (const b of plan.blocks.filter((x) => x.mode === 'w' || x.mode === 'f')) {
      const idx = b.items.map((q) => E.idx.get(q)!);
      if (!idx.some((i) => !E.ans[i])) continue;
      withFalse++;
      if (idx.some((i) => !E.ans[i] && idx.some((j) => E.ans[j] && E.key[j] === E.key[i]))) paired++;
    }
    expect(paired).toBe(withFalse);
  });
  it('a partial check is step 1', () => {
    const st = replay(E, [], TZ),
      plan = buildPlan(E, st, { minutes: 30, checkState: 'partial' }, clockAt(T0), seededRng(1));
    expect(plan.blocks[0]!.reason).toBe('check');
  });
  it('gain peaks inside the range and scales with the learning rate', () => {
    expect(gain(0.5)).toBeGreaterThan(gain(0.95));
    expect(gain(0.5, 2)).toBeCloseTo(2 * gain(0.5), 12);
  });
});

describe('select: rules missed in 2 of the last 5 mocks (ruling #7)', () => {
  const pickSubs = (st: EngineState) => {
    // three subtopics with enough statements, from two chapters
    const big = [...E.bySub.entries()].filter(([, l]) => l.length >= 12).map(([k]) => k);
    return [big[0]!, big[1]!, big.find((k) => k.split(':')[0] !== big[0]!.split(':')[0])!].filter((k) => !!k && st);
  };
  it('one block of at most 10 new statements, only from those rules, none recent, with both answers', () => {
    for (const seed of [31, 32, 33]) {
      const st = learner(seed),
        clock = clockAt(T0 + 12 * DAY),
        subs = pickSubs(st),
        plan = buildPlan(E, st, { minutes: 45, checkState: 'done', repeatSubs: subs }, clock, seededRng(seed));
      const b = plan.blocks.find((x) => x.id === 'repeat')!;
      expect(b).toBeTruthy();
      expect(b.reason).toBe('repeat');
      expect(b.reasonKey).toBe(REASON_KEY.repeat);
      expect(b.items.length).toBeGreaterThan(0);
      expect(b.items.length).toBeLessThanOrEqual(REPEAT_N);
      for (const q of b.items) {
        expect(subs).toContain(E.key[E.idx.get(q)!]);
        const it = st.items.get(q);
        expect(!it || clock.now - it.last >= 3 * DAY).toBe(true);
      }
      expect(new Set(b.items.map((q) => E.ans[E.idx.get(q)!])).size).toBe(2);
      // every rule gets its share
      expect(new Set(b.items.map((q) => E.key[E.idx.get(q)!])).size).toBe(Math.min(subs.length, REPEAT_SUBS));
      const all = plan.blocks.flatMap((x) => x.items);
      expect(new Set(all).size).toBe(all.length);
    }
  });
  it('no block when the app holds it (repeatBlock false), when there is none, or with the flag off', () => {
    const st = learner(34),
      clock = clockAt(T0 + 12 * DAY),
      subs = pickSubs(st);
    expect(buildPlan(E, st, { minutes: 45, checkState: 'done', repeatSubs: subs, repeatBlock: false }, clock, seededRng(1)).blocks.some((b) => b.id === 'repeat')).toBe(false);
    expect(buildPlan(E, st, { minutes: 45, checkState: 'done', repeatSubs: [] }, clock, seededRng(1)).blocks.some((b) => b.id === 'repeat')).toBe(false);
    TUNE.repeatRules = false;
    try {
      const off = buildPlan(E, st, { minutes: 45, checkState: 'done', repeatSubs: subs }, clock, seededRng(1)),
        none = buildPlan(E, st, { minutes: 45, checkState: 'done' }, clock, seededRng(1));
      expect(off.blocks).toEqual(none.blocks);
    } finally {
      TUNE.repeatRules = true;
    }
  });
  it('the boost: with the block held, the other blocks lean toward those rules', () => {
    let withB = 0,
      without = 0;
    for (const seed of [41, 42, 43, 44, 45]) {
      const st = learner(seed),
        clock = clockAt(T0 + 12 * DAY),
        subs = new Set(pickSubs(st)),
        count = (p: ReturnType<typeof buildPlan>) => p.blocks.flatMap((b) => b.items).filter((q) => subs.has(E.key[E.idx.get(q)!]!)).length;
      withB += count(buildPlan(E, st, { minutes: 60, checkState: 'done', repeatSubs: [...subs], repeatBlock: false }, clock, seededRng(seed)));
      without += count(buildPlan(E, st, { minutes: 60, checkState: 'done' }, clock, seededRng(seed)));
    }
    expect(withB).toBeGreaterThanOrEqual(without);
  });
});

describe('select: interleave inside a block (ruling #29)', () => {
  it('the same statements as without the shuffle, in a mixed order across subtopics', () => {
    let mixed = 0,
      runs = 0;
    for (const seed of [21, 22, 23, 24]) {
      const st = learner(seed),
        clock = clockAt(T0 + 12 * DAY);
      TUNE.mixBlock = false;
      const plain = buildPlan(E, st, { minutes: 45, checkState: 'done' }, clock, seededRng(seed));
      TUNE.mixBlock = true;
      const mix = buildPlan(E, st, { minutes: 45, checkState: 'done' }, clock, seededRng(seed));
      expect(mix.blocks.map((b) => b.id)).toEqual(plain.blocks.map((b) => b.id));
      mix.blocks.forEach((b, k) => {
        const p = plain.blocks[k]!;
        expect(b.items.slice().sort()).toEqual(p.items.slice().sort());
        if (b.mode === 'r' || b.exam || new Set(b.items.map((q) => E.key[E.idx.get(q)!])).size < 2) return;
        // "one subtopic after the other": the number of subtopic switches is the number of subtopics minus 1
        const sw = (l: string[]) => l.slice(1).filter((q, i) => E.key[E.idx.get(q)!] !== E.key[E.idx.get(l[i]!)!]).length;
        runs++;
        if (sw(b.items) > sw(p.items)) mixed++;
      });
    }
    expect(runs).toBeGreaterThan(3);
    expect(mixed / runs).toBeGreaterThan(0.5);
  });
});

describe('select: reasons in plain words, en and it', () => {
  const en = JSON.parse(readFileSync(join(process.cwd(), 'src/i18n/en.json'), 'utf8')),
    it_ = JSON.parse(readFileSync(join(process.cwd(), 'src/i18n/it.json'), 'utf8'));
  it('every reason key, and the rank 1-3 sentences, exist in both languages as one line', () => {
    for (const k of [...Object.values(REASON_KEY), 'reason.shareTop_one', 'reason.shareTop_other', 'reason.shareRank_one', 'reason.shareRank_other']) {
      for (const L of [en, it_]) {
        expect(typeof L[k]).toBe('string');
        expect(L[k]).not.toMatch(/\n/);
      }
    }
  });
});

describe('select: mock draw', () => {
  it('follows the quota exactly; quota-2 chapters use two subtopics; no figure twice', () => {
    for (let s = 0; s < 50; s++) {
      const qs = drawExam(E, seededRng(s)),
        per = new Array(25).fill(0);
      expect(qs.length).toBe(30);
      for (const q of qs) per[E.ch[E.idx.get(q)!]!]++;
      expect(per).toEqual(E.quota);
      const figs = qs.map((q) => E.fig[E.idx.get(q)!]!).filter((f) => f);
      expect(new Set(figs).size).toBe(figs.length);
      for (let c = 0; c < 25; c++)
        if (E.quota[c] === 2) {
          const subs = qs.filter((q) => E.ch[E.idx.get(q)!] === c).map((q) => E.key[E.idx.get(q)!]);
          expect(new Set(subs).size).toBe(2);
        }
    }
  });
});
