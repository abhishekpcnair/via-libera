/// <reference types="node" />
// "Another statement on the same rule" (D-60, w5-r2-sme B1 and B2): which sibling the card may show. On the real bank: the two
// round 1 examples never get the unrelated sibling, a sibling with the same figure comes first, no sibling that shares
// nothing means no card, and no open mistake or recent reading is ever shown, with nothing falling back in.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { contentStems, pickSameRule, sameRuleFrom, sameRuleLink, type SiblingHistory } from '../../src/model/sameRule';

type Row = [number, string, number, number, number, string, number];
const bank = JSON.parse(readFileSync(join(process.cwd(), 'content', 'quiz.json'), 'utf8')) as {
  chapters: { subs: string[] }[];
  q: Row[];
};
const row = (qid: string): Row => {
  const r = bank.q.find((q) => q[5] === qid);
  if (!r) throw new Error(`no ${qid} in the bank`);
  return r;
};
const topicOf = (r: Row) => bank.chapters[r[0]]!.subs[r[4]] ?? '';
const view = (r: Row) => ({ qid: r[5], text: r[1], figure: r[3] ? r[3] : null });
/** The checked VERO statements of a row's subtopic, the row left out (the pool sameRuleFor draws from). */
const siblingsOf = (r: Row) => bank.q.filter((q) => q[6] && q[2] === 1 && q[0] === r[0] && q[4] === r[4] && q[5] !== r[5]).map(view);
type Ctx = Parameters<typeof sameRuleFrom>[3];
const none: Ctx = { busy: new Set<string>(), shown: {}, history: () => undefined };
/** A seeded stream for the random tie-break, so every tie is tried. */
const seq = (n: number) => {
  let k = 0;
  return () => ((k++ % n) + 0.5) / n;
};
const allPicks = (r: Row, ctx: Ctx = none) => {
  const s = siblingsOf(r);
  const out = new Set<string | null>();
  for (let k = 0; k < 4 * s.length + 4; k++) out.add(sameRuleFrom(view(r), topicOf(r), s, ctx, seq(4 * s.length + 4)));
  return out;
};

// round 1 examples (w5-r1-sme.md, pairing check)
const LIMIT_60 = '555db4b68d'; // "... il limite massimo di velocità nei centri abitati è di 60 km/h ..." (FALSO)
const CROSSWIND = '63f0a3fe3e'; // "La velocità deve essere diminuita in caso di forte vento laterale"
const HORN = '1be27cc776'; // "Chi guida un veicolo deve usare il clacson nei centri abitati ..." (FALSO)
const KEEP_RIGHT = /margine destro della carreggiata, quando effettua una svolta a destra/;

describe('same-rule card: the sibling is on the same rule (D-60, w5-r2-sme B1)', () => {
  it('60 km/h in towns: never the crosswind statement; the speed-limit one, which shares "limiti massimi"', () => {
    const r = row(LIMIT_60);
    expect(siblingsOf(r).map((s) => s.qid)).toContain(CROSSWIND); // the old pool could draw it
    const picks = allPicks(r);
    expect(picks.has(CROSSWIND)).toBe(false);
    expect(picks.size).toBe(1);
    const [only] = [...picks];
    expect(only).not.toBeNull();
    expect(row(only!)[1]).toMatch(/limiti massimi/);
  });

  it('the horn in towns: no sibling shares a content word, so no card (never the keep-right statement)', () => {
    const r = row(HORN);
    const keepRight = siblingsOf(r).find((s) => KEEP_RIGHT.test(s.text));
    expect(keepRight).toBeDefined(); // the old pool could draw it
    expect([...allPicks(r)]).toEqual([null]);
  });

  it('the subtopic name and the set phrases are not content words', () => {
    expect([...contentStems('La velocità deve essere diminuita in caso di forte vento laterale', 'Diminuzione velocita')].sort()).toEqual(
      ['forte', 'later', 'vento'],
    );
    expect(contentStems('Chi guida un veicolo, anche se ad elevate prestazioni, deve dare la precedenza', 'Guida veicolo').has('guida')).toBe(false);
    expect(contentStems('Il segnale raffigurato preannuncia una curva', '').has('raffi')).toBe(false);
  });

  it('the same figure comes first, before any shared word', () => {
    const missed = { text: 'Il segnale raffigurato vieta la sosta ai veicoli', figure: 7 };
    const cands = [
      { qid: 'words', text: 'La sosta è vietata ai veicoli sul lato destro', figure: 9, seen: false },
      { qid: 'figure', text: 'Il segnale raffigurato vale fino al successivo incrocio', figure: 7, seen: true },
    ];
    for (let k = 0; k < 10; k++) expect(pickSameRule(missed, 'Divieto sosta', cands, seq(10))).toBe('figure');
  });

  it('more shared words beat fewer; an unseen sibling beats a seen one only at equal words', () => {
    const missed = { text: 'Il limite massimo di velocità in autostrada è di 130 km/h per le autovetture', figure: null };
    const cands = [
      { qid: 'one', text: 'In autostrada è vietata la retromarcia', figure: null, seen: false },
      { qid: 'two', text: 'Il limite massimo in autostrada può essere ridotto a 110 km/h con la pioggia', figure: null, seen: true },
      { qid: 'twoUnseen', text: 'Il limite massimo di velocità in autostrada vale anche di notte', figure: null, seen: false },
    ];
    for (let k = 0; k < 10; k++) expect(pickSameRule(missed, 'Limiti velocita', cands, seq(10))).toBe('twoUnseen');
  });

  it('over the bank: every card shares the figure or a content word with the missed statement', () => {
    let cards = 0;
    for (const r of bank.q) {
      if (!r[6] || r[2] !== 0) continue;
      const s = siblingsOf(r);
      const pick = sameRuleFrom(view(r), topicOf(r), s, none, () => 0.5);
      if (!pick) continue;
      cards++;
      const sib = s.find((x) => x.qid === pick)!;
      const want = contentStems(r[1], topicOf(r));
      const shared = [...contentStems(sib.text, topicOf(r))].filter((w) => want.has(w));
      expect(sameRuleLink(r[3] || null, sib.figure, shared), `${r[5]} -> ${pick}`).toBe(true);
    }
    expect(cards).toBeGreaterThan(3150); // most misses still get a card (3,218 of 3,485 on this bank, w5-r3-sme M1)
  });
});

describe('same-rule card: a lone predicate word is not the same rule (w5-r3-sme M1)', () => {
  const figureOf = (qid: string | null) => (qid ? row(qid)[3] || null : null);

  it('the "road closed" panel (figure 130) never gets another sign linked only by "indica"', () => {
    const picks = allPicks(row('2aa0726a1b'));
    for (const p of picks) expect([957, 944, 952, 970, 903, 915]).not.toContain(figureOf(p));
    expect([...picks]).toEqual([null]);
  });

  it('the distance panel (figure 901) never gets the length-of-stretch panel linked only by "indica"', () => {
    for (const p of allPicks(row('2b78a036f2'))) expect(figureOf(p)).not.toBe(122);
  });

  it('"migliorare le prestazioni del proprio veicolo" never gets the insurance forms ("prest", "propr" collisions)', () => {
    for (const p of allPicks(row('a52205e141'))) if (p) expect(row(p)[1]).not.toMatch(/assicurazione|moduli/);
  });

  it('"Caso pioggia" still gets a card', () => {
    const rows = bank.q.filter((q) => q[6] && q[2] === 0 && topicOf(q) === 'Caso pioggia');
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.some((r) => sameRuleFrom(view(r), topicOf(r), siblingsOf(r), none, () => 0.5) !== null)).toBe(true);
  });

  it('the rule: same figure; else plain stems, or two of any kind with no figure on the missed statement', () => {
    expect(sameRuleLink(7, 7, [])).toBe(true);
    expect(sameRuleLink(null, null, ['indic'])).toBe(false);
    expect(sameRuleLink(null, null, ['sosta'])).toBe(true);
    expect(sameRuleLink(null, null, ['indic', 'vieta'])).toBe(true);
    expect(sameRuleLink(null, null, ['prest', 'propr'])).toBe(false);
    expect(sameRuleLink(7, 9, ['indic', 'sosta'])).toBe(false);
    expect(sameRuleLink(7, null, ['sosta', 'veloc'])).toBe(true);
  });
});

describe('same-rule card: never an open mistake or a recent reading, no fallback (D-60, w5-r2-sme B2)', () => {
  const r = row(LIMIT_60);
  const sibs = siblingsOf(r);
  const target = [...allPicks(r)][0]!;

  it('with every sibling an open mistake there is no card', () => {
    const open: SiblingHistory = { tracked: true, closed: false };
    expect([...allPicks(r, { ...none, history: () => open })]).toEqual([null]);
  });

  it('an open mistake is left out and nothing unrelated takes its place', () => {
    const ctx = { ...none, history: (q: string) => (q === target ? { tracked: true, closed: false } : undefined) };
    expect([...allPicks(r, ctx)]).toEqual([null]); // the only sibling on this rule is open: no card, not the crosswind one
  });

  it('a closed mistake, or a statement answered right, may be shown', () => {
    expect(allPicks(r, { ...none, history: (q: string) => (q === target ? { tracked: true, closed: true } : undefined) }).has(target)).toBe(true);
    expect(allPicks(r, { ...none, history: (q: string) => (q === target ? { tracked: false, closed: false } : undefined) }).has(target)).toBe(true);
  });

  it('a reading shown in the last 14 days, or a statement of this session or plan, is left out with no fallback', () => {
    expect([...allPicks(r, { ...none, shown: { [target]: '2027-03-01' } })]).toEqual([null]);
    expect([...allPicks(r, { ...none, busy: new Set([target]) })]).toEqual([null]);
  });

  it('with every sibling seen or shown and none open, the card still never repeats a recent reading', () => {
    const shown = Object.fromEntries(sibs.map((s) => [s.qid, '2027-03-01']));
    expect([...allPicks(r, { ...none, shown, history: () => ({ tracked: false, closed: false }) })]).toEqual([null]);
  });
});
