// Release guards on the content pack (the same check fails the Vite build): one distinct English name per chapter
// (D-18) and no statement that starts with a lower-case letter (a lost first word).
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { checkContent } from '../../vite.content';

function pack(names: unknown, texts: string[]): string {
  const dir = mkdtempSync(join(tmpdir(), 'vl-content-'));
  mkdirSync(join(dir, 'lang', 'en'), { recursive: true });
  writeFileSync(join(dir, 'quiz.json'), JSON.stringify({ chapters: [{ name: 'A' }, { name: 'B' }], q: texts.map((t, i) => [0, t, 1, '', 0, `q${i}`, 1]) }));
  if (names !== undefined) writeFileSync(join(dir, 'lang', 'en', 'topics.json'), JSON.stringify(names));
  return dir;
}

describe('content pack guards', () => {
  it('passes the shipped content', () => {
    expect(checkContent()).toBeNull();
  });

  it('fails when a chapter has no English name, or two share one', () => {
    expect(checkContent(pack(undefined, ['Il valore']))).toMatch(/topics\.json/);
    expect(checkContent(pack(['Signs'], ['Il valore']))).toMatch(/topics\.json/);
    expect(checkContent(pack(['Signs', 'signs'], ['Il valore']))).toMatch(/topics\.json/);
    expect(checkContent(pack(['Danger signs', ''], ['Il valore']))).toMatch(/topics\.json/);
  });

  it('fails on a statement that starts with a lower-case letter', () => {
    expect(checkContent(pack(['Danger signs', 'Speed limits'], ['valore della distanza']))).toMatch(/lower-case.*q0/);
    expect(checkContent(pack(['Danger signs', 'Speed limits'], ['Il valore della distanza']))).toBeNull();
  });
});
