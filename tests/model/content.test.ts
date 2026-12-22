// Release guards on the content pack (the same check fails the Vite build): one distinct English name per chapter
// (D-18) and no statement that starts with a lower-case letter (a lost first word).
import { createHash } from 'node:crypto';
import { existsSync, mkdtempSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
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

describe('Italian help pack (D-14)', () => {
  const read = (f: string) => JSON.parse(readFileSync(join(process.cwd(), 'content', f), 'utf8'));
  const quiz = read('quiz.json') as { chapters: unknown[]; q: [number, string, number, unknown, number, string, number][] };

  it('why.json covers every v1 statement and no other id', () => {
    const why = read('lang/it/why.json') as Record<string, string>;
    const v1 = new Set(quiz.q.filter((r) => r[6] === 1).map((r) => r[5]));
    expect(v1.size).toBe(6984);
    expect([...v1].filter((id) => !why[id]?.trim())).toEqual([]);
    expect(Object.keys(why).filter((id) => !v1.has(id))).toEqual([]);
  });

  it('the notes cover every chapter, and the manifest lists the three files', () => {
    const notes = read('lang/it/notes.json') as { rules: { ch: number[] }[] };
    expect(new Set(notes.rules.flatMap((r) => r.ch)).size).toBe(quiz.chapters.length);
    const files = (read('manifest.json') as { files: { path: string }[] }).files.map((f) => f.path);
    expect(files).toEqual(expect.arrayContaining(['lang/it/why.json', 'lang/it/notes.json', 'lang/it/traps.json']));
  });
});

describe('no learner data in the pack (D-18, DEF-18)', () => {
  it('ships no English notes copied from the source app', () => {
    // The English notes and traps are rewritten for the project (DEF-21). The file the source app shipped (one
    // learner's own notes) is known only by its hash, from the manifest before DEF-18; it must never come back.
    const SOURCE_APP_NOTES_SHA256 = 'eaede9fd29afa714c8ef4a88983d4bd244d95418aae41616fc0fbf273778ef67';
    const manifest = JSON.parse(readFileSync(join(process.cwd(), 'content', 'manifest.json'), 'utf8')) as { files: { path: string; sha256: string }[] };
    expect(manifest.files.map((f) => f.sha256)).not.toContain(SOURCE_APP_NOTES_SHA256);
    for (const n of ['notes', 'traps']) {
      const p = join(process.cwd(), 'content', 'lang', 'en', `${n}.json`);
      expect(existsSync(p)).toBe(true);
      const text = readFileSync(p, 'utf8');
      expect(createHash('sha256').update(text).digest('hex')).not.toBe(SOURCE_APP_NOTES_SHA256);
      expect(text).not.toMatch(/you missed|\bin [A-Z]\d{1,2} alone\b|→\s*[A-Z]\d{1,2}\b/i);
      expect(manifest.files.map((f) => f.path)).toContain(`lang/en/${n}.json`);
    }
  });

  it('no content file holds a learner\'s own mock references', () => {
    const walk = (d: string): string[] =>
      readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : e.name.endsWith('.json') ? [join(d, e.name)] : []));
    const bad = walk(join(process.cwd(), 'content')).filter((f) => /you missed this|\bin [A-Z]\d{1,2} alone\b/i.test(readFileSync(f, 'utf8')));
    expect(bad).toEqual([]);
  });
});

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
