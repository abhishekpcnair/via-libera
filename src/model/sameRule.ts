// "True, on the same rule" (D-56, amended by D-60): which VERO statement of the missed statement's subtopic the card
// shows. A subtopic can hold many unrelated rules ("Psicologia traffico", "Guida veicolo"), so a sibling of the same
// subtopic qualifies only when it shows the same figure, or shares content words with the missed statement as
// sameRuleLink says (w5-r3-sme M1: a lone predicate word such as "indica" or "vietato" is not enough). Words of the subtopic's own name do not count (every sibling has them), nor do Italian function words
// or the bank's set phrases ("Il segnale raffigurato", "Chi guida un veicolo"). No qualifying sibling: no card.
import { stems } from './notes';

/**
 * Stems (first 5 letters, accents dropped, words of 4+ letters: see stems()) that say nothing about the rule: Italian
 * function words and verbs every statement uses, and the bank's set phrases. NOTE_STOP (inside stems()) already drops
 * "segnale", "strada", "veicolo", "conducente" and a few more.
 */
export const SAME_RULE_STOP = new Set([
  // function words, auxiliaries and fillers
  'anche', 'alla', 'alle', 'agli', 'allo', 'dalla', 'dalle', 'dagli', 'dallo', 'nella', 'nelle', 'negli', 'nello',
  'sulla', 'sulle', 'sugli', 'sullo', 'dell', 'dall', 'nell', 'sull', 'come', 'cosi', 'caso', 'casi', 'deve', 'devon',
  'esser', 'esse', 'esso', 'essa', 'sono', 'stato', 'stati', 'viene', 'vengo', 'posso', 'puoi', 'ogni', 'tutti', 'tutte',
  'tutto', 'tutta', 'loro', 'molto', 'molti', 'modo', 'tale', 'tali', 'altri', 'altro', 'altre', 'altra', 'mentr',
  'oppur', 'perch', 'quale', 'quali', 'quant', 'solo', 'solta', 'comun', 'sempr', 'fino', 'dove', 'cioe',
  'qualv', 'norma', 'tipo', 'salvo',
  // the bank's set phrases
  'raffi', 'rappr', 'figur', 'prean', 'guida',
]);

/**
 * Predicate stems (w5-r3-sme M1): words that carry the claim, not the rule ("indica", "consentito", "vietato",
 * "bisogna", ...), and two 5-letter collisions ("prest": prestazioni, prestare; "propr": proprio, proprietario). One of
 * these shared alone does not make two statements the same rule. "atten", "veloc", "massi", "dista" and "sosta" are
 * not here: in this bank they name the rule.
 */
export const PREDICATE_STEMS = new Set([
  'indic', 'conse', 'vieta', 'dispo', 'oppor', 'bisog', 'occor', 'compo', 'circo', 'effet', 'inten', 'azion', 'usare',
  'vuole', 'neces', 'obbli', 'tener', 'prest', 'propr', 'possi', 'perme', 'prese',
]);

/**
 * Whether a sibling is on the missed statement's rule (w5-r3-sme M1): the same figure; or, when the missed statement
 * has no figure, one shared stem that is not a predicate stem, or two shared stems of any kind; or, when the missed
 * statement has a figure and the sibling another one or none, two shared stems that are not predicate stems.
 */
export function sameRuleLink(missedFigure: number | null, siblingFigure: number | null, shared: readonly string[]): boolean {
  if (missedFigure != null && siblingFigure === missedFigure) return true;
  const plain = shared.filter((w) => !PREDICATE_STEMS.has(w)).length;
  // "two of any kind" does not count the 5-letter collisions: "prestazioni" and "prestampati" are not one word
  const any = shared.filter((w) => !COLLISION_STEMS.has(w)).length;
  if (missedFigure == null) return plain >= 1 || any >= 2;
  return plain >= 2;
}

/** Predicate stems that are also 5-letter collisions of unrelated words (w5-r3-sme M1). */
export const COLLISION_STEMS = new Set(['prest', 'propr']);

/** The content stems of a statement, less the stems of its subtopic's name and the stop stems. */
export function contentStems(text: string, topic: string): Set<string> {
  const off = new Set(stems(topic));
  return new Set(stems(text).filter((w) => !off.has(w) && !SAME_RULE_STOP.has(w)));
}

export interface SameRuleCandidate {
  qid: string;
  text: string;
  /** Figure number, or null. */
  figure: number | null;
  /** Answered before (any mode): an unseen sibling is preferred among equally good ones. */
  seen: boolean;
}

/**
 * The sibling to show, or null. `cands` are the VERO siblings the caller allows: not the missed statement, not this
 * session's or today's plan, no open mistake and no reading shown in the last 14 days (D-60). Among the qualifying
 * ones: the same figure first, then the most shared content words, then unseen; ties at random.
 */
export function pickSameRule(
  missed: { text: string; figure: number | null },
  topic: string,
  cands: readonly SameRuleCandidate[],
  rnd: () => number = Math.random,
): string | null {
  const want = contentStems(missed.text, topic);
  let best: { q: string; k: number }[] = [];
  let top = -1;
  for (const c of cands) {
    const fig = missed.figure != null && c.figure === missed.figure;
    const common = [...contentStems(c.text, topic)].filter((w) => want.has(w));
    const shared = common.length;
    if (!sameRuleLink(missed.figure, c.figure, common)) continue;
    // same figure outranks any word count; unseen breaks a tie (statements are short: fewer than 100 shared stems)
    const k = (fig ? 1e4 : 0) + shared * 10 + (c.seen ? 0 : 1);
    if (k > top) {
      top = k;
      best = [];
    }
    if (k === top) best.push({ q: c.qid, k });
  }
  if (!best.length) return null;
  return best[Math.min(best.length - 1, Math.floor(rnd() * best.length))]!.q;
}

/** What the learner's history says about a sibling (the engine's item state, or nothing when never answered). */
export interface SiblingHistory {
  tracked: boolean;
  closed: boolean;
}

/**
 * The card's sibling for a missed statement (D-60), or null. `siblings` are the other VERO statements of its subtopic.
 * Left out: `busy` (this session and today's plan), `shown` (readings of the last 14 days) and open mistakes, tracked
 * and not closed, whose answer the card would give away before their spaced right answers (D-06). Nothing else falls
 * back in: when none is left, or none of the rest is on the same rule, there is no card.
 */
export function sameRuleFrom(
  missed: { text: string; figure: number | null },
  topic: string,
  siblings: readonly { qid: string; text: string; figure: number | null }[],
  ctx: { busy: ReadonlySet<string>; shown: Readonly<Record<string, unknown>>; history: (qid: string) => SiblingHistory | undefined },
  rnd: () => number = Math.random,
): string | null {
  const cands: SameRuleCandidate[] = [];
  for (const s of siblings) {
    if (ctx.busy.has(s.qid) || Object.prototype.hasOwnProperty.call(ctx.shown, s.qid)) continue;
    const h = ctx.history(s.qid);
    if (h && h.tracked && !h.closed) continue;
    cands.push({ ...s, seen: !!h });
  }
  return cands.length ? pickSameRule(missed, topic, cands, rnd) : null;
}
