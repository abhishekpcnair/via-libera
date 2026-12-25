// Rule display names (M-08, D-84) and the w9 SME content fixes (M-15, M-16, m-31).
// The shipped files are checked as they are; the build-content checks are run on a small synthetic bank.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

type Quiz = { chapters: { name: string; subs: string[] }[]; q: [number, string, number, unknown, number, string, number][] };
type Rules = { version: number; lang: string; names: Record<string, string | null> };
const read = <T>(f: string): T => JSON.parse(readFileSync(join(process.cwd(), 'content', f), 'utf8')) as T;
const quiz = read<Quiz>('quiz.json');
const keys = quiz.chapters.flatMap((c, ch) => c.subs.map((_, i) => `${ch}:${i}`));
const FIGURE = /^Figura \d+$/;

describe('rule display names (M-08)', () => {
  const it_ = read<Rules>('lang/it/rules.json');
  const en = read<Rules>('lang/en/rules.json');

  it('one entry per chapter:sub key of quiz.json in both files, in key order', () => {
    expect(keys.length).toBe(656);
    expect(Object.keys(it_.names)).toEqual(keys);
    expect(Object.keys(en.names)).toEqual(keys);
    expect([it_.version, it_.lang, en.version, en.lang]).toEqual([1, 'it', 1, 'en']);
  });

  it('every statement resolves to a key, and quiz.json sub strings are unchanged keys', () => {
    const used = new Set(quiz.q.map((r) => `${r[0]}:${r[4]}`));
    expect([...used].filter((k) => !(k in it_.names))).toEqual([]);
    expect(quiz.chapters[0]?.subs[37]).toBe('Gare velocita');
  });

  it('figure-number labels are null in both files (the topic name is used), and only they are', () => {
    const subOf = (k: string) => { const [c = 0, s = 0] = k.split(':').map(Number); return quiz.chapters[c]?.subs[s] ?? ''; };
    const fig = keys.filter((k) => FIGURE.test(subOf(k)));
    expect(fig).toHaveLength(43);
    expect(keys.filter((k) => it_.names[k] === null)).toEqual(fig);
    expect(keys.filter((k) => en.names[k] === null)).toEqual(fig);
  });

  it('Italian names keep their accents and fix the source typos', () => {
    const all = Object.values(it_.names).filter((v): v is string => v !== null);
    expect(all.filter((v) => /\b(velocita|idoneita|responsabilita|proprieta|prossimita|pericolosita|validita|attivita|transitabilita|necessita|visibilita|profondita|eta)\b/i.test(v))).toEqual([]);
    expect(it_.names['0:37']).toBe('Gare velocità');
    expect(it_.names['21:2']).toBe('Idoneità alla guida');
    expect(it_.names['10:4']).toBe('Limiti velocità età');
    expect(it_.names['1:9']).toBe("Croce di Sant'Andrea");
    expect(it_.names['6:20']).toBe('Fischietto');
    expect(it_.names['19:6']).toBe('Patente categoria A');
  });

  it('every named rule has an English gloss with no Italian accents, distinct within its chapter', () => {
    for (const k of keys) {
      if (it_.names[k] === null) continue;
      expect(typeof en.names[k]).toBe('string');
      expect(en.names[k]).not.toMatch(/[àèéìòù]/i);
    }
    quiz.chapters.forEach((c, ch) => {
      for (const names of [it_.names, en.names]) {
        const own = c.subs.map((_, i) => names[`${ch}:${i}`]).filter((v): v is string => v !== null).map((v) => v.toLowerCase());
        expect(new Set(own).size).toBe(own.length);
      }
    });
    expect(en.names['0:20']).toBe('Refuge island');
  });

  it('the manifest lists both files', () => {
    const files = read<{ files: { path: string }[] }>('manifest.json').files.map((f) => f.path);
    expect(files).toEqual(expect.arrayContaining(['lang/it/rules.json', 'lang/en/rules.json']));
  });
});

describe('SME content fixes (M-15, M-16, m-31)', () => {
  const why = read<Record<string, string>>('lang/en/why.json');
  const meaning = read<Record<string, string>>('lang/en/meaning.json');
  const gloss = read<Record<string, string>>('lang/en/gloss.json');

  it('M-15: the bend-sign why allows nothing and never crosses a continuous line', () => {
    expect(why['0353210082']).toBe('The bend sign allows nothing. A continuous line may never be crossed, not even to overtake a motorcycle.');
  });

  it('M-16: salvagente keeps the refuge island and the life belt apart', () => {
    expect(gloss.salvagente).toMatch(/^refuge island \(raised; .*\) \/ life belt$/);
    expect(gloss.salvagente).not.toMatch(/traffic island/);
  });

  it('m-31: "file parallele" is one term, "parallel lines of traffic"', () => {
    const rows = quiz.q.filter((r) => /file parallel/i.test(r[1])).map((r) => r[5]);
    expect(rows.length).toBe(34);
    for (const id of rows) {
      expect(meaning[id]).toMatch(/parallel lines of traffic/);
      expect(meaning[id]).not.toMatch(/parallel (queues|lanes)/);
    }
  });

  it('m-31: delineators are complementary signs, not supplementary panels', () => {
    const rows = quiz.q.filter((r) => /segnal[ei] complementar/i.test(r[1])).map((r) => r[5]);
    expect(rows.length).toBeGreaterThan(0);
    for (const id of rows) {
      expect(meaning[id]).toMatch(/complementary sign/);
      expect(why[id]).toMatch(/complementary sign/);
    }
  });

  it('m-31: notes rule 27 says complementary, rule 38 has the traffic-officer case in IT and EN', () => {
    const en = read<{ rules: { title: string; html: string }[] }>('lang/en/notes.json').rules;
    const itn = read<{ rules: { title: string; html: string }[] }>('lang/it/notes.json').rules;
    expect(en[27]?.html).toMatch(/<b>complementary<\/b> signs \(segnali complementari\)/);
    expect(en[38]?.html).toMatch(/also allowed whenever <b>traffic officers<\/b> authorise them/);
    expect(itn[38]?.html).toMatch(/anche quando le autorizzano gli <b>agenti del traffico<\/b>/);
  });

  it('m-31: glossary words read in context', () => {
    expect(gloss.indifferentemente).not.toBe('indifferently');
    expect(gloss.cesareo).toMatch(/San Cesareo/);
    expect(gloss.inviti).not.toBe('invitations');
    expect(gloss.disimpegnare).toMatch(/clear/);
    expect(gloss.scalzamenti).toMatch(/boots coming off/);
  });
});

describe('build-content checks rules.json (M-08)', () => {
  // a two-chapter bank: chapter 1 has a figure-number sub, as chapter 13 does in the real bank
  function bank(itNames: Record<string, string | null>, enNames: Record<string, string | null>) {
    const root = mkdtempSync(join(tmpdir(), 'vl-rules-'));
    const b = join(root, 'bank');
    const out = join(root, 'content');
    mkdirSync(b, { recursive: true });
    for (const d of ['lang/en', 'lang/it']) mkdirSync(join(out, d), { recursive: true });
    const q = [[0, 'Velocità alta', 1, '', 0, 'a1', 1], [0, 'Strada', 0, '', 1, 'a2', 1], [1, 'Incrocio', 1, '', 0, 'a3', 1]];
    const w = (p: string, v: unknown) => writeFileSync(p, JSON.stringify(v));
    w(join(b, 'quiz.json'), { chapters: [{ name: 'Uno', subs: ['Gare velocita', 'Strada'] }, { name: 'Due', subs: ['Figura 642'] }], q });
    const ids = { a1: 'x', a2: 'y', a3: 'z' };
    w(join(b, 'en.json'), ids);
    w(join(b, 'why.json'), ids);
    w(join(b, 'gloss.json'), { velocità: 'speed' });
    writeFileSync(join(b, 'LICENSE-QuizPatenteB'), 'MIT');
    w(join(out, 'lang/en/topics.json'), ['One', 'Two']);
    w(join(out, 'lang/it/why.json'), ids);
    const notes = { rules: [{ title: 't', html: 'h', ch: [0, 1] }] };
    const traps = { classes: { a: {} } };
    for (const l of ['it', 'en']) { w(join(out, `lang/${l}/notes.json`), notes); w(join(out, `lang/${l}/traps.json`), traps); }
    w(join(out, 'lang/it/rules.json'), { version: 1, lang: 'it', note: '', names: itNames });
    w(join(out, 'lang/en/rules.json'), { version: 1, lang: 'en', note: '', names: enNames });
    return { b, out };
  }
  function run(itNames: Record<string, string | null>, enNames: Record<string, string | null>) {
    const { b, out } = bank(itNames, enNames);
    try {
      execFileSync(process.execPath, [join(process.cwd(), 'tools', 'build-content.mjs')], {
        env: { ...process.env, VIA_LIBERA_BANK: b, VIA_LIBERA_CONTENT: out },
        stdio: 'pipe',
      });
      return { ok: true, out, err: '' };
    } catch (e) {
      return { ok: false, out, err: String((e as { stderr?: Buffer }).stderr ?? e) };
    }
  }
  const goodIt = { '0:1': 'Strada', '0:0': 'Gare velocità', '1:0': null };
  const goodEn = { '0:0': 'Speed races', '0:1': 'Road', '1:0': null };

  it('accepts a complete pair and writes it back in key order', () => {
    const r = run(goodIt, goodEn);
    expect(r.err).toBe('');
    expect(r.ok).toBe(true);
    const back = JSON.parse(readFileSync(join(r.out, 'lang/it/rules.json'), 'utf8')) as Rules;
    expect(Object.keys(back.names)).toEqual(['0:0', '0:1', '1:0']);
  });

  it('fails on a missing key, an unknown key, a lost accent, a named figure label or a missing gloss', () => {
    expect(run({ '0:0': 'Gare velocità', '1:0': null }, goodEn).err).toMatch(/lang\/it\/rules.json: 1 rule keys have no entry: 0:1/);
    expect(run({ ...goodIt, '2:0': 'X' }, goodEn).err).toMatch(/keys are not rules in quiz.json: 2:0/);
    expect(run({ ...goodIt, '0:0': 'Gare velocita' }, goodEn).err).toMatch(/lost an accent: 0:0 "velocita"/);
    expect(run({ ...goodIt, '1:0': 'Figura 642' }, goodEn).err).toMatch(/null is only for the figure-number labels/);
    expect(run(goodIt, { ...goodEn, '0:1': null }).err).toMatch(/lang\/en\/rules.json: null is only for the figure-number labels/);
    expect(run(goodIt, { ...goodEn, '0:1': 'Strada già' }).err).toMatch(/English gloss holds Italian text/);
    expect(run({ ...goodIt, '0:1': 'Gare velocità' }, goodEn).err).toMatch(/repeated within a chapter: 0:1/);
  });
});
