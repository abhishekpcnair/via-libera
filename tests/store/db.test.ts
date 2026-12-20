import { describe, expect, it } from 'vitest';
import { batchProblem, isDay, mergePrefs, requestPersistentStorage } from '../../src/store/db';
import { SCHEMA_VERSION } from '../../src/store/migrate';
import { T0, batch, ev, freshStore } from './helpers';

describe('appendSession (append_log rules)', () => {
  it('stores a session and its answers with seq and sid', async () => {
    const s = await freshStore();
    const r = await s.appendSession(batch('s1', '2026-03-03', [ev('aaaa000001', 1, T0), ev('aaaa000002', 0, T0 + 1000, { dk: 1 })]));
    expect(r).toEqual({ ok: true, dup: false, replaced: false, sid: 's1', n: 2 });
    const evs = await s.getEventsSince(0);
    expect(evs.map((e) => [e.sid, e.seq, e.qid, e.ok, e.dk])).toEqual([
      ['s1', 0, 'aaaa000001', 1, undefined],
      ['s1', 1, 'aaaa000002', 0, 1],
    ]);
    expect((await s.getSession('s1'))?.n).toBe(2);
    expect(s.db.verno).toBe(SCHEMA_VERSION);
  });

  it('does not add a session id twice', async () => {
    const s = await freshStore();
    const b = batch('s1', '2026-03-03', [ev('q1', 1, T0)]);
    await s.appendSession(b);
    const r = await s.appendSession(b);
    expect(r).toMatchObject({ ok: true, dup: true });
    expect(await s.countEvents()).toBe(1);
  });

  it('a duplicate with more answers is still skipped unless replaceIfLonger', async () => {
    const s = await freshStore();
    await s.appendSession(batch('s1', '2026-03-03', [ev('q1', 1, T0)]));
    const longer = batch('s1', '2026-03-03', [ev('q1', 1, T0), ev('q2', 0, T0 + 5)]);
    expect(await s.appendSession(longer)).toMatchObject({ dup: true, replaced: false });
    expect(await s.countEvents()).toBe(1);
    expect(await s.appendSession(longer, { replaceIfLonger: true })).toMatchObject({ dup: true, replaced: true, n: 2 });
    expect(await s.countEvents()).toBe(2);
    // a shorter copy never replaces
    expect(await s.appendSession(batch('s1', '2026-03-03', [ev('q9', 1, T0)]), { replaceIfLonger: true })).toMatchObject({ replaced: false });
    expect((await s.getEventsSince(0)).map((e) => e.qid)).toEqual(['q1', 'q2']);
  });

  it('truncates the session id to 80 characters, like the server', async () => {
    const s = await freshStore();
    const id = 'x'.repeat(100);
    const r = await s.appendSession(batch(id, '2026-03-03', [ev('q1', 1, T0)]));
    expect(r).toMatchObject({ sid: 'x'.repeat(80) });
  });

  it.each([
    ['bad day', { day: '2026-02-30' }],
    ['no session id', { session: { activeMs: 1 } }],
    ['events not a list', { events: 'nope' }],
    ['activeMs not a number', { session: { id: 's', activeMs: '5' } }],
  ])('refuses a batch: %s', async (_n, patch) => {
    const s = await freshStore();
    const b = { ...batch('s1', '2026-03-03', [ev('q1', 1, T0)]), ...patch };
    const r = await s.appendSession(b as never);
    expect(r.ok).toBe(false);
    expect(await s.countEvents()).toBe(0);
  });

  it.each([
    ['empty qid', { qid: '' }],
    ['long qid', { qid: 'q'.repeat(41) }],
    ['ok 2', { ok: 2 }],
    ['negative ms', { ms: -1 }],
    ['NaN ms', { ms: NaN }],
    ['changed 3', { changed: 3 }],
    ['long mode', { mode: 'abcde' }],
    ['ts 0', { ts: 0 }],
    ['dk 2', { dk: 2 }],
  ])('refuses a bad event: %s', (_n, patch) => {
    expect(batchProblem(batch('s1', '2026-03-03', [{ ...ev('q1', 1, T0), ...patch } as never]))).not.toBeNull();
  });

  it('isDay checks a real calendar date', () => {
    expect(isDay('2024-02-29')).toBe(true);
    expect(isDay('2023-02-29')).toBe(false);
    expect(isDay('2026-3-3')).toBe(false);
  });

  it('getEventsSince returns answers after a timestamp in log order', async () => {
    const s = await freshStore();
    await s.appendSession(batch('b', '2026-03-03', [ev('q3', 1, T0 + 20), ev('q4', 1, T0 + 30)]));
    await s.appendSession(batch('a', '2026-03-03', [ev('q1', 1, T0), ev('q2', 1, T0 + 20)]));
    expect((await s.getEventsSince(T0)).map((e) => e.qid)).toEqual(['q2', 'q3', 'q4']);
    expect((await s.getEventsForQid('q3')).length).toBe(1);
    expect((await s.getSessions()).map((x) => x.id)).toEqual(['a', 'b']);
  });

  it('resetAll empties every table', async () => {
    const s = await freshStore();
    await s.appendSession(batch('a', '2026-03-03', [ev('q1', 1, T0)]));
    await s.savePrefs({ minutes: 30 });
    await s.saveTest({ id: 't1', date: '2026-03-03', errors: 2 });
    await s.saveWord('mai', { n: 1, q: ['q1'] });
    await s.putItemState([{ qid: 'q1', b: 0.2 }]);
    await s.resetAll();
    expect(await s.countEvents()).toBe(0);
    expect(await s.getTests()).toEqual([]);
    expect(await s.getWords()).toEqual([]);
    expect(await s.getAllItemState()).toEqual([]);
    expect(await s.getPrefs()).toEqual({ id: 'me' });
  });
});

describe('prefs merge (merge_prefs rules)', () => {
  it('merges maps key by key and null removes a key', () => {
    const cur = { id: 'me', hidden: { a: 1, b: 1 }, minutes: 30 };
    expect(mergePrefs(cur, { hidden: { b: null, c: 1 } })).toEqual({ id: 'me', hidden: { a: 1, c: 1 }, minutes: 30 });
  });

  it('null at the top removes the setting', () => {
    expect(mergePrefs({ id: 'me', examDate: '2026-04-01', minutes: 30 }, { examDate: null })).toEqual({ id: 'me', minutes: 30 });
  });

  it('scalars, arrays and maps over non-maps replace', () => {
    const cur = { id: 'me', minutes: 30, list: [1, 2], tags: 'x' };
    expect(mergePrefs(cur, { minutes: 45, list: [3], tags: { q1: 'k' } })).toEqual({ id: 'me', minutes: 45, list: [3], tags: { q1: 'k' } });
  });

  it('a map replaced by a scalar, and a new map, are set as given', () => {
    expect(mergePrefs({ id: 'me', seen: { intro: 1 } }, { seen: 5, revised: { 'ch:3': '2026-03-03' } })).toEqual({
      id: 'me',
      seen: 5,
      revised: { 'ch:3': '2026-03-03' },
    });
  });

  it('never changes id, and does not mutate its input', () => {
    const cur = { id: 'me', hidden: { a: 1 } };
    const out = mergePrefs(cur, { id: 'other', hidden: { a: null } });
    expect(out).toEqual({ id: 'me', hidden: {} });
    expect(cur).toEqual({ id: 'me', hidden: { a: 1 } });
  });

  it('savePrefs persists the merge', async () => {
    const s = await freshStore();
    await s.savePrefs({ hidden: { a: 1 }, minutes: 30 });
    await s.savePrefs({ hidden: { b: 1 } });
    const p = await s.savePrefs({ minutes: null, hidden: { a: null } });
    expect(p).toEqual({ id: 'me', hidden: { b: 1 } });
    expect(await s.getPrefs()).toEqual(p);
    await expect(s.savePrefs([] as never)).rejects.toThrow();
  });
});

describe('requestPersistentStorage', () => {
  it('reports unsupported, granted and denied', async () => {
    expect(await requestPersistentStorage(undefined)).toBe('unsupported');
    expect(await requestPersistentStorage({ persisted: async () => true, persist: async () => false })).toBe('granted');
    expect(await requestPersistentStorage({ persisted: async () => false, persist: async () => true })).toBe('granted');
    expect(await requestPersistentStorage({ persisted: async () => false, persist: async () => false })).toBe('denied');
    expect(
      await requestPersistentStorage({
        persisted: async () => false,
        persist: async () => {
          throw new Error('x');
        },
      }),
    ).toBe('denied');
  });
});
