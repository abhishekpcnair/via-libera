// Polarity guard on the Italian Why texts (DEF-19): a Why that names a verdict ("la frase è falsa", "VERO",
// "la parola 'solo' rende falsa la frase") must agree with the answer key. Any flag fails the build unless it is
// listed in REVIEWED with the reason the SME kept it (none so far; see docs/audits/why-it-2026-12-22.md).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const SAYS_FALSE: RegExp[] = [
  /\bFALS[OA]\b/,
  /\brend\w* (?:fals[ao] (?:la frase|l'affermazione)|(?:la frase|l'affermazione) fals[ao])/i,
  /(?:la frase|l'affermazione)[^.]{0,40}? (?:è|risulta) (?:fals[ao]|sbagliat[ao]|errat[ao])\b/i,
  /\bquindi (?:è|risulta) (?:fals[ao]|sbagliat[ao])\b/i,
  /\bed è (?:fals[ao]|sbagliat[ao])\b/i,
  /["'«][^"'»]{1,40}["'»] è (?:sbagliat[ao]|errat[ao])\b/i,
  /(?:^|[.;:!?]\s+)(?:quindi\s+)?non è vero\b/i,
  /(?:la frase|l'affermazione) non è (?:ver[ao]|giust[ao]|corrett[ao])\b/i,
];

const SAYS_TRUE: RegExp[] = [
  /\bVER[OA]\b/,
  /\brend\w* (?:ver[ao] (?:la frase|l'affermazione)|(?:la frase|l'affermazione) ver[ao])/i,
  /(?:la frase|l'affermazione)[^.]{0,40}? (?:è|risulta) (?:ver[ao]|giust[ao]|corrett[ao]|esatt[ao])\b/i,
  /\bquindi (?:è|risulta) (?:ver[ao]|giust[ao]|corrett[ao])\b/i,
  /(?:la frase|l'affermazione) non è (?:fals[ao]|sbagliat[ao])\b/i,
];

/** The verdict a Why text states, if any: 1 = true, 0 = false, 'both' = contradicts itself, null = none. */
function verdict(text: string): 0 | 1 | 'both' | null {
  const f = SAYS_FALSE.some((r) => r.test(text));
  const t = SAYS_TRUE.some((r) => r.test(text));
  return f && t ? 'both' : f ? 0 : t ? 1 : null;
}

// qid -> reason the SME kept a flagged text. Empty: no flag has been raised.
const REVIEWED: Record<string, string> = {};

describe('Italian Why polarity (DEF-19)', () => {
  it('reads the verdict words', () => {
    expect(verdict('La parola "solo" rende falsa la frase.')).toBe(0);
    expect(verdict('Le parole "in ogni caso" rendono la frase falsa.')).toBe(0);
    expect(verdict('La frase parla della discesa, quindi è falsa.')).toBe(0);
    expect(verdict('Perché "in ogni caso" è sbagliato.')).toBe(0);
    expect(verdict('Anche un urto può ferire. Non è vero che non si corrono rischi.')).toBe(0);
    expect(verdict('Il motociclo ha due ruote. Per questo l\'affermazione è giusta.')).toBe(1);
    expect(verdict('La risposta è VERO.')).toBe(1);
    expect(verdict('Perché è un vero segnale di pericolo.')).toBeNull();
    expect(verdict('Una pressione sbagliata riduce la sicurezza.')).toBeNull();
  });

  it('no Why states a verdict against its answer', () => {
    const read = (f: string) => JSON.parse(readFileSync(join(process.cwd(), 'content', f), 'utf8'));
    const quiz = read('quiz.json') as { q: [number, string, number, unknown, number, string, number][] };
    const why = read('lang/it/why.json') as Record<string, string>;
    const answer = new Map(quiz.q.filter((r) => r[6] === 1).map((r) => [r[5], r[2]]));
    const flags = Object.entries(why)
      .filter(([id, text]) => {
        const v = verdict(text);
        return v === 'both' || (v !== null && v !== answer.get(id));
      })
      .map(([id]) => id)
      .filter((id) => !(id in REVIEWED));
    expect(flags).toEqual([]);
    expect(Object.keys(REVIEWED).filter((id) => !(id in why))).toEqual([]);
  });
});
