import { describe, expect, it } from 'vitest';
import {
  applyEvent, decay, DEFAULT_OPTS, GUESS, initAbility, initState, NEW_LEARNER_PWRONG, pCorrect, PRIOR, pSkill, replay, sampleTheta,
  seededRng, update, type Ev,
} from '../../../src/model/engine';
import { DAY, eb, ev, T0, TZ } from './fixture';

const E = eb();
const first = (pred: (i: number) => boolean) => {
  for (let i = 0; i < E.n; i++) if (pred(i)) return i;
  throw new Error('no item');
};
const plain = first((i) => !E.trap[i]),
  trapped = first((i) => !!E.trap[i]);

describe('ability: start and P(correct)', () => {
  it('a new learner has mean P(wrong) of NEW_LEARNER_PWRONG (0.3) over the bank', () => {
    const a = initAbility(E);
    let w = 0;
    for (let i = 0; i < E.n; i++) w += 1 - pSkill(a, E, i);
    expect(w / E.n).toBeCloseTo(NEW_LEARNER_PWRONG, 2);
  });
  it('P(correct) is clamped to [0.02, 0.98]', () => {
    const a = initAbility(E);
    a.g = { mu: 50, v: 0 };
    expect(pSkill(a, E, plain)).toBe(0.98);
    a.g = { mu: -50, v: 0 };
    // guessing model (DEF-08): a learner who does not know still guesses right half the time
    expect(pSkill(a, E, plain)).toBe(GUESS);
    expect(pSkill(a, E, plain, undefined, { ...DEFAULT_OPTS, guess: false })).toBe(0.02);
  });
});

describe('ability: one update', () => {
  const a0 = initAbility(E),
    d0 = { mu: 0, v: PRIOR.delta };
  it('a right answer raises P and a wrong one lowers it, on the same subtopic', () => {
    const up = update(a0, d0, E, plain, { ok: 1, mode: 'c', changed: 0 }),
      dn = update(a0, d0, E, plain, { ok: 0, mode: 'c', changed: 0 });
    const p0 = pSkill(a0, E, plain);
    expect(pSkill(up.a, E, plain, up.item)).toBeGreaterThan(p0);
    expect(pSkill(dn.a, E, plain, dn.item)).toBeLessThan(p0);
  });
  it('variances shrink after a check answer', () => {
    const { a } = update(a0, d0, E, plain, { ok: 1, mode: 'c', changed: 0 });
    expect(a.g.v).toBeLessThan(a0.g.v);
    expect(a.sub[E.key[plain]!]!.v).toBeLessThan(PRIOR.sub);
  });
  it('review answers move item difficulty only, never skill', () => {
    const r = update(a0, d0, E, plain, { ok: 0, mode: 'r', changed: 0 });
    expect(r.a.g).toEqual(a0.g);
    expect(r.a.ch[E.ch[plain]!]!.mu).toBe(a0.ch[E.ch[plain]!]!.mu);
    expect(r.item.mu).toBeGreaterThan(0);
  });
  it('"Non lo so" is never a reading slip', () => {
    const r = update(a0, d0, E, trapped, { ok: 0, mode: 'c', changed: 0, dk: 1 });
    expect(r.a.read).toEqual(a0.read);
  });
  it('a trap-word item answered wrong lowers the reading skill; a changed-to-wrong answer lowers it more', () => {
    const w = update(a0, d0, E, trapped, { ok: 0, mode: 'c', changed: 0 }),
      wc = update(a0, d0, E, trapped, { ok: 0, mode: 'c', changed: 1 });
    expect(w.a.read.mu).toBeLessThan(a0.read.mu);
    expect(wc.a.read.mu).toBeLessThan(w.a.read.mu);
  });
});

describe('ability: decay and sampling', () => {
  it('idle days widen variances up to the prior and keep the means', () => {
    let a = initAbility(E);
    for (let k = 0; k < 30; k++) a = update(a, { mu: 0, v: PRIOR.delta }, E, plain, { ok: 1, mode: 'c', changed: 0 }).a;
    const d = decay(a, 10),
      far = decay(a, 100000);
    expect(d.g.v).toBeGreaterThan(a.g.v);
    expect(d.g.mu).toBe(a.g.mu);
    expect(far.g.v).toBe(PRIOR.g);
    expect(far.sub[E.key[plain]!]!.v).toBe(PRIOR.sub);
  });
  it('sampleTheta is seeded and has zero variance', () => {
    const a = initAbility(E),
      s1 = sampleTheta(a, E, seededRng(5)),
      s2 = sampleTheta(a, E, seededRng(5));
    expect(s1).toEqual(s2);
    expect(s1.g.v).toBe(0);
  });
});

/** A random log over a few subtopics and modes, with skipped days. */
function randomLog(seed: number, n: number): Ev[] {
  const r = seededRng(seed),
    modes = ['c', 'p', 'w', 'f', 'x', 'r', 's', 'd'],
    out: Ev[] = [];
  let t = T0;
  for (let k = 0; k < n; k++) {
    t += Math.floor(r() * 0.15 * DAY);
    const i = Math.floor(r() * 400) * 17 % E.n;
    out.push(ev(E.qid[i]!, r() < 0.7 ? 1 : 0, t, modes[Math.floor(r() * modes.length)]!, { changed: r() < 0.1 ? 1 : 0, dk: r() < 0.05 ? 1 : 0 }));
  }
  return out;
}

describe('ability: replay is the only truth (property)', () => {
  for (const seed of [1, 2, 3, 4, 5]) {
    it(`live updates equal a replay of the log, in any input order (seed ${seed})`, () => {
      const log = randomLog(seed, 300);
      const live = initState(E);
      for (const e of log) applyEvent(live, E, e, TZ);
      const r = seededRng(seed + 100),
        shuffled = log.slice().sort(() => r() - 0.5);
      const rep = replay(E, shuffled, TZ);
      expect(rep.a).toEqual(live.a);
      expect(rep.n).toBe(live.n);
      expect([...rep.items.entries()]).toEqual([...live.items.entries()]);
    });
  }
  it('unknown qids and modes are kept out of the state', () => {
    const st = replay(E, [ev('zzzzzzzzzz', 1, T0), ev(E.qid[0]!, 1, T0 + 1, 'q')], TZ);
    expect(st.n).toBe(0);
  });
  it('a wrong answer tracks the item and gives it a due date', () => {
    const q = E.qid[plain]!,
      st = replay(E, [ev(q, 0, T0)], TZ),
      it = st.items.get(q)!;
    expect(it.tracked).toBe(true);
    expect(it.mem!.due).toBeGreaterThan(T0);
  });
  it('pCorrect stays inside (0, 1) for every item after a long random log', () => {
    const st = replay(E, randomLog(9, 800), TZ);
    for (let i = 0; i < E.n; i += 37) {
      const p = pCorrect(st.a, E, i, st.items.get(E.qid[i]!), { now: T0 + 60 * DAY }, DEFAULT_OPTS);
      expect(p).toBeGreaterThanOrEqual(0.02);
      expect(p).toBeLessThanOrEqual(0.98);
    }
  });
});
