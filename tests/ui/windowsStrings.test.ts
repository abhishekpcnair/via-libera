// The Windows smoke (tests/windows) runs only in release.yml, on the installed app. A copy change that renames a
// button there is caught only after a tag is pushed (v0.9.0: the Welcome restore link, D-86). This test reads the
// names and texts those specs look for and checks that each still matches an English string of the app.
/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = join(__dirname, '..', '..');
const DIR = join(ROOT, 'tests', 'windows');
const en = JSON.parse(readFileSync(join(ROOT, 'src', 'i18n', 'en.json'), 'utf8')) as Record<string, string>;
// a placeholder becomes a value like the one the app shows
const SAMPLE: Record<string, string> = { file: 'via-libera-progress-2026-12-25.json', word: 'RESET' };
const shown = Object.values(en).map((v) => v.replace(/\{(\w+)\}/g, (_, k: string) => SAMPLE[k] ?? 'X'));
// not app strings: the product name
const OUTSIDE = new Set(['Via Libera']);

const LOCATOR = /(?:getByRole\([^)]*?name:\s*|getByText\(|getByLabel\()\s*(?:'((?:[^'\\]|\\.)+)'|\/((?:[^/\\\n]|\\.)+)\/)/g;

function wanted(): Array<{ file: string; text?: string; rx?: string }> {
  const out: Array<{ file: string; text?: string; rx?: string }> = [];
  for (const file of readdirSync(DIR).filter((f) => f.endsWith('.ts'))) {
    const src = readFileSync(join(DIR, file), 'utf8');
    for (const m of src.matchAll(LOCATOR)) out.push(m[1] ? { file, text: m[1] } : { file, rx: m[2] });
  }
  return out;
}

describe('Windows smoke locators', () => {
  const all = wanted();
  it('finds the locators of the Windows specs', () => {
    expect(all.length).toBeGreaterThan(5);
  });
  it.each(all.map((w) => [`${w.file}: ${w.text ?? `/${w.rx}/`}`, w] as const))('%s is an app string', (_, w) => {
    if (w.text) {
      if (OUTSIDE.has(w.text)) return;
      expect(shown.some((s) => s.includes(w.text!))).toBe(true);
    } else {
      const rx = new RegExp(w.rx!);
      expect(shown.some((s) => rx.test(s))).toBe(true);
    }
  });
});
