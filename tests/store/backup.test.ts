import { describe, expect, it } from 'vitest';
import {
  BackupError,
  backupFileName,
  exportBackup,
  importBackup,
  parseBackup,
  previewBackup,
  serializeBackup,
  type BackupFile,
} from '../../src/store/backup';
import { BACKUP_FORMAT, migrateBackup } from '../../src/store/migrate';
import type { Store } from '../../src/store/db';
import { T0, batch, ev, freshStore } from './helpers';

async function seed(s: Store) {
  await s.appendSession(batch('s1', '2026-03-03', [ev('q1', 1, T0), ev('q2', 0, T0 + 1000, { changed: 1 }), ev('q3', 0, T0 + 2000, { dk: 1 })]));
  await s.appendSession(batch('s2', '2026-03-04', [ev('q2', 1, T0 + 86_400_000)], { mode: 'x', testId: 't1' }));
  await s.appendSession(batch('rev-1', '2026-03-04', [], { mode: 'rev', start: T0 + 90_000_000 }));
  await s.saveTest({ id: 't1', date: '2026-03-04', errors: 2, secs: 900, order: 0 });
  await s.savePrefs({ minutes: 30, hidden: { a: 1 }, lang: 'it' });
  await s.saveWord('mai', { n: 2, q: ['q2'], d: '2026-03-03' });
  await s.putItemState([{ qid: 'q1', b: 0.3 }]);
}

const strip = (f: BackupFile) => ({ ...f, exportedAt: 0 });

describe('export / import', () => {
  it('round trip: export, clear, import gives the same data', async () => {
    const a = await freshStore();
    await seed(a);
    const file = await exportBackup(a, 123);
    expect(file).toMatchObject({ app: 'via-libera', format: BACKUP_FORMAT, exportedAt: 123 });
    expect(file.data.sessions[0]!.events[2]).toEqual(['q3', 0, 4000, 0, 'p', T0 + 2000, 1]);
    expect(JSON.stringify(file)).not.toContain('itemState');

    const evBefore = await a.getEventsSince(0);
    await a.resetAll();
    const rep = await importBackup(a, serializeBackup(file));
    expect(rep).toMatchObject({ sessionsAdded: 3, answersAdded: 4, testsAdded: 1, wordsAdded: 1, prefsMerged: 1, problems: [] });

    const evAfter = await a.getEventsSince(0);
    const norm = (xs: typeof evBefore) => xs.map(({ id: _id, ...r }) => r);
    expect(norm(evAfter)).toEqual(norm(evBefore));
    expect(strip(await exportBackup(a, 999))).toEqual(strip(file));
    expect(await a.getAllItemState()).toEqual([]); // cache cleared for replay
  });

  it('importing the same file twice changes nothing', async () => {
    const a = await freshStore();
    await seed(a);
    const file = await exportBackup(a);
    const b = await freshStore();
    await importBackup(b, file);
    const once = strip(await exportBackup(b));
    const rep = await importBackup(b, file);
    expect(rep).toMatchObject({ sessionsAdded: 0, sessionsSkipped: 3, sessionsUnreadable: 0, answersAdded: 0, testsAdded: 0, testsKept: 1 });
    expect(strip(await exportBackup(b))).toEqual(once);
    expect(await b.countEvents()).toBe(4);
  });

  it('merges into existing data without losing anything on the device', async () => {
    const src = await freshStore();
    await seed(src);
    const file = await exportBackup(src);

    const dst = await freshStore();
    await dst.appendSession(batch('local', '2026-03-05', [ev('q9', 1, T0 + 2 * 86_400_000)]));
    await dst.appendSession(batch('s1', '2026-03-03', [ev('q1', 1, T0)])); // cut short by a crash
    await dst.saveTest({ id: 't1', date: '2026-03-04', errors: 1 }); // local copy is kept
    await dst.savePrefs({ minutes: 45, hidden: { b: 1 }, theme: 'dark' });
    await dst.saveWord('mai', { n: 5, q: ['q7'], d: '2026-03-01', own: 'never' });

    const rep = await importBackup(dst, file);
    expect(rep).toMatchObject({ sessionsAdded: 2, sessionsReplaced: 1, testsKept: 1, wordsMerged: 1 });
    expect(await dst.countEvents()).toBe(5); // local 1 + s1 (3, replacing 1) + s2 (1)
    expect((await dst.getSession('local'))?.n).toBe(1);
    expect((await dst.getSession('s1'))?.n).toBe(3);
    expect((await dst.getTests())[0]!.errors).toBe(1);
    expect(await dst.getPrefs()).toEqual({ id: 'me', minutes: 30, hidden: { a: 1, b: 1 }, theme: 'dark', lang: 'it' });
    expect(await dst.getWords()).toEqual([{ word: 'mai', n: 5, q: ['q7', 'q2'], d: '2026-03-03', own: 'never' }]);
  });

  it('null in a file never deletes a setting on the device', async () => {
    const dst = await freshStore();
    await dst.savePrefs({ minutes: 45, hidden: { a: 1 } });
    await importBackup(dst, { app: 'via-libera', format: 1, exportedAt: 1, data: { prefs: [{ id: 'me', minutes: null, hidden: { a: null } }] } });
    expect(await dst.getPrefs()).toEqual({ id: 'me', minutes: 45, hidden: { a: 1 } });
  });

  it('preview is a dry run that says what the file holds', async () => {
    const src = await freshStore();
    await seed(src);
    const file = await exportBackup(src, 77);
    const dst = await freshStore();
    await dst.appendSession(batch('s2', '2026-03-04', [ev('q2', 1, T0 + 86_400_000)]));
    const sum = await previewBackup(dst, serializeBackup(file));
    expect(sum).toMatchObject({
      legacy: false,
      exportedAt: 77,
      sessions: 3,
      sessionsNew: 2,
      answers: 4,
      answersNew: 3,
      tests: 1,
      testsNew: 1,
      words: 1,
      wordsNew: 1,
      firstDay: '2026-03-03',
      lastDay: '2026-03-04',
      lastAnswerTs: T0 + 86_400_000,
      problems: [],
    });
    expect(await dst.countEvents()).toBe(1);
    expect(await dst.getTests()).toEqual([]);
  });

  it('file name has the date', () => {
    expect(backupFileName(new Date(2027, 2, 3, 12).getTime())).toBe('via-libera-progress-2027-03-03.json');
  });
});

describe('corrupt or foreign files', () => {
  const code = (fn: () => unknown) => {
    try {
      fn();
    } catch (e) {
      return e instanceof BackupError ? e.code : 'other';
    }
    return 'none';
  };

  it.each([
    ['not JSON', 'hello', 'not-json'],
    ['cut short', '{"app":"via-libera","format":1,"data":{"sessions":[', 'not-json'],
    ['empty object', '{}', 'not-backup'],
    ['a list', '[]', 'not-backup'],
    ['another app', '{"app":"other","format":1,"data":{}}', 'not-backup'],
    ['newer format', '{"app":"via-libera","format":99,"data":{}}', 'newer-format'],
    ['no format', '{"app":"via-libera","data":{}}', 'bad-format'],
    ['no data', '{"app":"via-libera","format":1}', 'bad-data'],
    ['sessions not a list', '{"app":"via-libera","format":1,"data":{"sessions":{}}}', 'bad-data'],
  ])('refuses the whole file: %s', (_n, text, expected) => {
    expect(code(() => parseBackup(text))).toBe(expected);
  });

  it('a refused file writes nothing', async () => {
    const s = await freshStore();
    await s.appendSession(batch('a', '2026-03-03', [ev('q1', 1, T0)]));
    await expect(importBackup(s, '{"app":"via-libera","format":2}')).rejects.toBeInstanceOf(BackupError);
    expect(await s.countEvents()).toBe(1);
  });

  it('a session with a bad answer is skipped and reported; the rest is imported', async () => {
    const s = await freshStore();
    const file = {
      app: 'via-libera',
      format: 1,
      exportedAt: 1,
      data: {
        sessions: [
          { id: 'good', day: '2026-03-03', start: T0, activeMs: 1, events: [['q1', 1, 10, 0, 'p', T0, 0]] },
          { id: 'bad', day: '2026-03-03', start: T0, activeMs: 1, events: [['q1', 7, 10, 0, 'p', T0, 0]] },
          { id: 'badday', day: '2026-13-01', start: T0, activeMs: 1, events: [] },
          'junk',
          { id: 'good', day: '2026-03-03', start: T0, activeMs: 1, events: [] },
        ],
        tests: [{ id: 't', date: '2026-03-03', errors: 'x' }],
        words: [{ word: 'mai' }],
        prefs: [{ minutes: 3 }],
      },
    };
    const sum = await previewBackup(s, file);
    expect(sum.sessions).toBe(1);
    expect(sum.problems.map((p) => `${p.kind}:${p.id}`)).toEqual(['session:bad', 'session:badday', 'session:?', 'session:good', 'test:t', 'word:mai', 'prefs:?']);
    const rep = await importBackup(s, file);
    expect(rep.sessionsAdded).toBe(1);
    expect(rep.problems).toHaveLength(7);
    expect(await s.countEvents()).toBe(1);
  });

  it('a negative answer time is read as 0 and keeps its session', async () => {
    const s = await freshStore();
    const file = {
      app: 'via-libera',
      format: 1,
      exportedAt: 1,
      data: { sessions: [{ id: 'c', day: '2026-03-03', start: T0, activeMs: 1, events: [['q1', 1, 300, 0, 'c', T0, 0], ['q2', 0, -910, 0, 'c', T0 + 1, 0]] }] },
    };
    const sum = await previewBackup(s, file);
    expect(sum).toMatchObject({ sessions: 1, answers: 2, problems: [] });
    expect(parseBackup(file).file.data.sessions[0]!.events[1]![2]).toBe(0);
    expect((await importBackup(s, file)).sessionsAdded).toBe(1);
    expect(await s.countEvents()).toBe(2);
  });

  it('migrateBackup passes format 1 through', () => {
    const env = migrateBackup({ app: 'via-libera', format: 1, exportedAt: 5, data: { sessions: [] } });
    expect(env).toEqual({ app: 'via-libera', format: 1, exportedAt: 5, data: { sessions: [] } });
  });

  it('accepts a UTF-8 byte order mark', () => {
    expect(parseBackup(String.fromCharCode(0xfeff) + '{"app":"via-libera","format":1,"exportedAt":1,"data":{}}').file.data.sessions).toEqual([]);
  });
});
