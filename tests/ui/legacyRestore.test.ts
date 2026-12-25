// @vitest-environment happy-dom
// V6 and V5 of the replay review: a learner who restores an old-app history (60 answers or more) before the check
// gets the check marked done, so Today plans a mock and does not reserve the check's slots; paper tests imported with
// it are never booking mocks.
/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { createEngine } from '../../src/model/engine';
import { bank, priors } from '../model/engine/fixture';
import { endHarness, freshApi, type ApiModule } from './apiHarness';

afterEach(endHarness);

const DAY = 864e5;
const T0 = Date.UTC(2027, 2, 10, 7, 0, 0);
const E = createEngine(bank, priors).eb;

function legacyDb(n: number) {
  const t = T0 - 2 * DAY,
    day = new Date(t).toISOString().slice(0, 10);
  const evs = E.qid.slice(0, n).map((q, i) => [q, i % 5 ? 1 : 0, 6000, 0, 'p', t + i * 7000, 'p1']);
  const paper = E.qid.slice(n, n + 30).map((q, i) => [q, i % 4 ? 1 : 0, 0, 0, 'sd', t - 30 * DAY + i * 1000, 'paper-A1']);
  return {
    version: 12, cards: {}, prefs: { me: { id: 'me', budget: 30 } },
    tests: { A1: { id: 'A1', date: new Date(t - 30 * DAY).toISOString().slice(0, 10), errors: 2, order: 0 } },
    log: { ['d-' + day]: { id: 'd-' + day, day, sessions: { p1: { id: 'p1', start: t, mode: 'p' } }, events: [...paper, ...evs] } },
  };
}

describe('restore of an old-app history before the check', () => {
  it('60 answers or more: the check is done, Today has a mock and no check step, paper tests do not count', async () => {
    const m = await freshApi(T0, 'en');
    expect(m.api.prefs.get().checkState).toBe('none');
    await m.api.backup.restore(JSON.stringify(legacyDb(80)));
    expect(m.api.prefs.get().checkState).toBe('done');
    const today = await m.api.getToday();
    expect(today.steps.some((s) => s.kind === 'mock')).toBe(true);
    expect(today.steps.some((s) => s.kind === 'check')).toBe(false);
    const prog = await m.api.getProgress();
    // no booking or M4 mock from the imported paper test
    const check = (stop: string, key: string) => prog.stops.find((x) => x.id === stop)?.checks?.find((c) => c.key === key)?.have;
    expect(check('M5', 'bookDays')).toBe(0);
    expect(check('M4', 'mocksTaken')).toBe(0);
  });

  it('fewer than 60 answers: the check stays to do', async () => {
    const m = await freshApi(T0, 'en');
    await m.api.backup.restore(JSON.stringify(legacyDb(20)));
    expect(m.api.prefs.get().checkState).toBe('none');
  });
});

describe('restore marks the copy saved (M-11)', () => {
  it("after a restore the backup reminder counts from today", async () => {
    const m = await freshApi(T0, 'en');
    await m.api.backup.restore(JSON.stringify(legacyDb(80)));
    const today = new Date(T0).toISOString().slice(0, 10);
    expect((await m.api.backup.save()).text).toContain(`"lastBackup":"${today}"`);
  });
});

const ROOT = process.cwd();
const quiz = JSON.parse(readFileSync(join(ROOT, 'content', 'quiz.json'), 'utf8')) as { chapters: { subs: string[] }[] };
const meaningEn = JSON.parse(readFileSync(join(ROOT, 'content', 'lang', 'en', 'meaning.json'), 'utf8')) as Record<string, string>;

/** A mock handed in blank: every statement is an error. */
async function blankMock(m: ApiModule): Promise<string> {
  const s = await m.api.startSession({ kind: 'mock' });
  await m.api.finishSession(s.id, 'handIn');
  return s.id;
}

describe('debrief rows carry the English meaning, as practice does (M-05)', () => {
  it('EN: each row has the meaning from meaning.json; IT: none', async () => {
    const en = await freshApi(T0, 'en');
    const d = await en.getMockDebrief(await blankMock(en));
    expect(d!.wrong).toHaveLength(30);
    for (const w of d!.wrong) expect(w.meaning).toBe(meaningEn[w.item.qid] ?? null);
    expect(d!.wrong.some((w) => typeof w.meaning === 'string' && w.meaning.length > 0)).toBe(true);
    endHarness();
    const it = await freshApi(T0, 'it');
    const di = await it.getMockDebrief(await blankMock(it));
    expect(di!.wrong.every((w) => w.meaning === null)).toBe(true);
  });
});

describe('rule display names from content/lang/{lang}/rules.json (M-08)', () => {
  /** Serve a rules.json for EN (listed in the manifest), then re-init and switch to EN. */
  async function withRules(rules: unknown): Promise<ApiModule> {
    const m = await freshApi(T0, 'it');
    const base = globalThis.fetch;
    vi.stubGlobal('fetch', async (url: string | URL) => {
      const u = String(url);
      if (u.endsWith('content/lang/en/rules.json')) return new Response(JSON.stringify(rules), { status: 200 });
      if (u.endsWith('content/manifest.json')) {
        const man = (await (await base(url)).json()) as { files: { path: string }[] };
        man.files.push({ path: 'lang/en/rules.json' });
        return new Response(JSON.stringify(man), { status: 200 });
      }
      return base(url);
    });
    await m.api.init();
    await m.api.prefs.set({ lang: 'en' });
    return m;
  }
  const keys = quiz.chapters.flatMap((c, ci) => c.subs.map((_, si) => `${ci}:${si}`));
  // the shipped Italian names: the EN interface shows "EN gloss (IT name)" (D-84)
  const itNames = (JSON.parse(readFileSync(join(ROOT, 'content', 'lang', 'it', 'rules.json'), 'utf8')) as { names: Record<string, string | null> }).names;
  const enShown = (k: string): string => {
    const [c, si] = k.split(':').map(Number) as [number, number];
    return `Rule ${k} (${itNames[k] ?? quiz.chapters[c]!.subs[si]})`;
  };
  it('a display name replaces the bank name, with the Italian name in brackets in EN; null falls back to the topic', async () => {
    const m = await withRules(Object.fromEntries(keys.map((k, n) => [k, n % 2 ? null : `Rule ${k}`])));
    const d = await m.getMockDebrief(await blankMock(m));
    expect(d!.weakRules.length).toBeGreaterThan(0);
    for (const r of d!.weakRules) expect(r.name).toBe(keys.indexOf(r.key) % 2 ? null : enShown(r.key));
    // the statement's rule line reads the same names
    expect(d!.wrong.every((w) => w.item.sub === null || w.item.sub.startsWith('Rule '))).toBe(true);
  });
  it('reads the shipped file shape { version, lang, note, names } (D-84)', async () => {
    const m = await withRules({ version: 1, lang: 'en', note: 'test', names: Object.fromEntries(keys.map((k) => [k, `Rule ${k}`])) });
    const d = await m.getMockDebrief(await blankMock(m));
    expect(d!.weakRules.length).toBeGreaterThan(0);
    for (const r of d!.weakRules) expect(r.name).toBe(enShown(r.key));
  });
  it('without the file, or for a key it does not hold, the bank name stays', async () => {
    const m = await withRules({});
    const d = await m.getMockDebrief(await blankMock(m));
    for (const r of d!.weakRules) {
      const [c, si] = r.key.split(':').map(Number) as [number, number];
      const bankName = quiz.chapters[c]!.subs[si];
      expect(r.name).toBe(bankName && bankName.trim() ? bankName : null);
    }
  });
});
