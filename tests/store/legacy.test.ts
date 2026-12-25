// Legacy db.json import on a small synthetic sample (no real learner data).
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { importBackup, previewBackup } from '../../src/store/backup';
import { isLegacyDb, legacyToBackup, upgradeLegacyRows } from '../../src/store/legacy';
import type { EventRow, SessionRow, TestRow } from '../../src/store/db';
import { T0, freshStore } from './helpers';

const DAY = 86_400_000;

function sample() {
  return {
    version: 12,
    logVersion: 4,
    cards: {
      c1: { id: 'c1', qid: 'aaaa000001', answer: 'F', wrong: 2, created: T0 - DAY, text: 'synthetic card text', img: 'data:image/png;base64,AAAA' },
      c2: { id: 'c2', qid: 'aaaa000001', answer: 'F', wrong: 1, created: T0 },
      c3: { id: 'c3', answer: 'V', text: 'a card with no question id' },
      c4: { id: 'c4', qid: 'aaaa000009', answer: '?' },
    },
    tests: {
      t1: { id: 't1', date: '2026-03-03', errors: 4, secs: 1100, order: 0, extra: 'dropped' },
    },
    chapters: { 'CH-1': { id: 'CH-1', errors: 3 } },
    seen: { x: { id: 'x' } },
    log: {
      'd-2026-03-04': {
        id: 'd-2026-03-04',
        day: '2026-03-04',
        sessions: { s2: { id: 's2', start: T0 + DAY, end: T0 + DAY + 60000, activeMs: 50000, mode: 'p', n: 1, title: 'Practice' } },
        events: [['aaaa000003', 1, 3000, 0, 'p', T0 + DAY, 's2']],
      },
      'd-2026-03-03': {
        id: 'd-2026-03-03',
        day: '2026-03-03',
        sessions: {
          s1: { id: 's1', start: T0, activeMs: 90000, mode: 'x', n: 2 },
          'rev-1': { id: 'rev-1', start: T0 + 5000, activeMs: 8000, mode: 'rev', n: 0 },
        },
        events: [
          ['aaaa000001', 0, 5000, 1, 'x', T0, 's1'],
          ['aaaa000002', 1, 4000, 0, 'x', T0 + 1000, 's1'],
          ['aaaa000004', 1, 4000, 0, 'p', T0 + 2000], // very old event without a session id
        ],
      },
    },
    prefs: {
      me: {
        id: 'me',
        budget: 40,
        hidden: { k1: 1 },
        words: { mai: { n: 2, q: ['aaaa000001'], d: '2026-03-03', own: 'never' }, sempre: { n: 1, q: ['aaaa000002'] } },
      },
    },
  };
}

describe('legacy db.json', () => {
  it('is detected by shape', () => {
    expect(isLegacyDb(sample())).toBe(true);
    expect(isLegacyDb({ app: 'via-libera', format: 1, data: {} })).toBe(false);
    expect(isLegacyDb({ log: {} })).toBe(false);
    expect(() => legacyToBackup({})).toThrow();
  });

  it('converts log, tests, prefs and words; keeps only mistake markers from cards', () => {
    const env = legacyToBackup(sample());
    const data = env.data as Record<string, unknown[]>;
    expect(data.sessions!.map((s) => (s as { id: string }).id)).toEqual(['s1', 'rev-1', 'legacy-2026-03-03', 's2']);
    // t1 has no session with the app's own mock answers: an imported paper test, never a booking mock (V5)
    expect(data.tests).toEqual([{ id: 't1', date: '2026-03-03', errors: 4, secs: 1100, order: 0, imported: true, fresh: false }]);
    expect(data.words).toEqual([
      { word: 'mai', n: 2, q: ['aaaa000001'], d: '2026-03-03', own: 'never' },
      { word: 'sempre', n: 1, q: ['aaaa000002'] },
    ]);
    expect(data.prefs).toEqual([{ id: 'me', budget: 40, hidden: { k1: 1 }, legacyMistakes: { aaaa000001: { ts: T0, wrong: 3 } } }]);
    const text = JSON.stringify(env);
    expect(text).not.toContain('synthetic card text');
    expect(text).not.toContain('data:image');
    expect(text).not.toContain('CH-1');
    expect(text).not.toContain('Practice'); // session titles are not copied
  });

  it("an app mock keeps fresh, missedSubs and timed and is dated by its first answer in the exam's timezone; paper answers become mode 'i'", () => {
    const db = sample() as unknown as { tests: Record<string, unknown>; log: Record<string, { sessions: Record<string, unknown>; events: unknown[][] }> };
    // first answer 2026-03-03 22:30 UTC = 23:30 in Rome; the device stored the next day (its own timezone)
    const t = Date.UTC(2026, 2, 3, 22, 30);
    db.tests.m1 = { id: 'm1', date: '2026-03-04', errors: 2, secs: 900, fresh: true, missedSubs: ['1:2'], timed: true };
    db.log['d-2026-03-03']!.sessions.mk = { id: 'mk', start: t, mode: 'x', testId: 'm1' };
    db.log['d-2026-03-03']!.events.push(['aaaa000005', 1, 4000, 0, 'x', t, 'mk'], ['aaaa000006', 0, 4000, 0, 'sd', t - DAY, 'paper-A1']);
    const data = legacyToBackup(db).data as Record<string, { id: string; events: unknown[][] }[]>;
    expect(data.tests!.find((x) => x.id === 'm1')).toEqual({ id: 'm1', date: '2026-03-03', errors: 2, secs: 900, fresh: true, missedSubs: ['1:2'], timed: true });
    const paper = data.sessions!.find((x) => x.id === 'paper-A1');
    expect(paper!.events.map((e) => e[4])).toEqual(['i']);
  });

  it('imports through the normal merge path, and twice changes nothing', async () => {
    const s = await freshStore();
    const sum = await previewBackup(s, JSON.stringify(sample()));
    expect(sum).toMatchObject({ legacy: true, sessions: 4, sessionsNew: 4, answers: 4, tests: 1, words: 2, firstDay: '2026-03-03', lastDay: '2026-03-04', problems: [] });

    const rep = await importBackup(s, sample());
    expect(rep).toMatchObject({ sessionsAdded: 4, answersAdded: 4, testsAdded: 1, wordsAdded: 2, prefsMerged: 1, problems: [] });
    const evs = await s.getEventsSince(0);
    expect(evs.map((e) => [e.sid, e.seq, e.qid, e.ok, e.changed, e.mode])).toEqual([
      ['s1', 0, 'aaaa000001', 0, 1, 'x'],
      ['s1', 1, 'aaaa000002', 1, 0, 'x'],
      ['legacy-2026-03-03', 0, 'aaaa000004', 1, 0, 'p'],
      ['s2', 0, 'aaaa000003', 1, 0, 'p'],
    ]);
    expect(await s.getSession('s1')).toMatchObject({ day: '2026-03-03', start: T0, activeMs: 90000, mode: 'x', n: 2 });
    expect(await s.getSession('rev-1')).toMatchObject({ n: 0, activeMs: 8000 });

    const again = await importBackup(s, sample());
    expect(again).toMatchObject({ sessionsAdded: 0, sessionsSkipped: 4, answersAdded: 0 });
    expect(await s.countEvents()).toBe(4);
  });

  // Local-only check against the owner's real db.json. Skipped when absent (always in CI). Writes no fixture.
  const real = `${process.env.HOME ?? ''}/patente-src/data/db.json`;
  it.skipIf(!existsSync(real))('local only: the real db.json parses without problems', async () => {
    const s = await freshStore();
    const sum = await previewBackup(s, readFileSync(real, 'utf8'));
    expect(sum.legacy).toBe(true);
    expect(sum.problems).toEqual([]);
    expect(sum.answers).toBeGreaterThan(0);
  });
});

describe('read-time upgrade of rows from an older restore (M-20, V1, V5)', () => {
  const ev = (sid: string, mode: string, seq = 0): EventRow => ({ sid, seq, qid: 'aaaa000001', ok: 1, ms: 0, changed: 0, mode, ts: T0 + seq });
  it("paper answers in mode 'sd' read as 'i'; a test with no app mock answers reads as imported, not fresh", () => {
    const sessions: SessionRow[] = [
      { id: 'mock-here', day: '2026-03-05', start: T0, activeMs: 0, n: 1 },
      { id: 'legacy-mk', day: '2026-03-04', start: T0, activeMs: 0, n: 1, testId: 'old-app-mock' },
      { id: 'paper-A1', day: '2026-03-01', start: T0, activeMs: 0, n: 1, testId: 'A1' },
    ];
    const events = [ev('mock-here', 'x'), ev('legacy-mk', 'x', 1), ev('paper-A1', 'sd', 2), ev('p1', 'p', 3)];
    const tests: TestRow[] = [
      { id: 'mock-here', date: '2026-03-05', errors: 2, fresh: true },
      { id: 'old-app-mock', date: '2026-03-04', errors: 3 },
      { id: 'A1', date: '2026-03-01', errors: 4, order: 0 },
      { id: 'B2', date: '2026-02-20', errors: 6 },
      { id: 'C3', date: '2026-02-21', errors: 1, imported: true, fresh: false },
    ];
    const out = upgradeLegacyRows(tests, sessions, events);
    expect(events.map((e) => e.mode)).toEqual(['x', 'x', 'i', 'p']);
    expect(out.map((t) => [t.id, t.imported ?? null, t.fresh ?? null])).toEqual([
      ['mock-here', null, true],
      ['old-app-mock', null, null],
      ['A1', true, false],
      ['B2', true, false],
      ['C3', true, false],
    ]);
    // the rows given are not changed, and a second pass changes nothing
    expect(tests[2]!.imported).toBeUndefined();
    expect(upgradeLegacyRows(out, sessions, events)).toEqual(out);
  });
});
