/// <reference types="node" />
// The real facade (src/app/api.ts) over an in-memory IndexedDB and the repo's content/ folder, for tests that need
// the app's own sessions, plan and answer log (D-55, D-56, D-57). The clock is the Date mock: setNow moves it.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import Dexie from 'dexie';
import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { vi } from 'vitest';

const ROOT = process.cwd();

function serveContent(): void {
  vi.stubGlobal('fetch', async (url: string | URL) => {
    // the app fetches under its base path (VITE_BASE, e.g. /via-libera/ in CI): serve from the repo's content/ folder
    const raw = String(url).replace(/^https?:\/\/[^/]+/, '').replace(/^\/+/, '');
    const at = raw.indexOf('content/');
    const path = at >= 0 ? raw.slice(at) : raw;
    try {
      const body = readFileSync(join(ROOT, path), 'utf8');
      return new Response(body, { status: 200, headers: { 'content-type': 'application/json' } });
    } catch {
      return new Response('', { status: 404 });
    }
  });
}

export type ApiModule = typeof import('../../src/app/api');

/** A fresh facade on an empty store, started at `now` (ms), with the interface language set. */
export async function freshApi(now: number, lang: 'it' | 'en' = 'it'): Promise<ApiModule> {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(now);
  const idb = new IDBFactory();
  vi.stubGlobal('indexedDB', idb);
  vi.stubGlobal('IDBKeyRange', IDBKeyRange);
  // Dexie is not reset with the app modules and keeps the factory it saw first: give it this test's empty one
  Dexie.dependencies.indexedDB = idb;
  Dexie.dependencies.IDBKeyRange = IDBKeyRange;
  serveContent();
  vi.resetModules();
  const m = (await import('../../src/app/api')) as ApiModule;
  await m.api.init();
  await m.api.prefs.set({ lang, setupDone: true, minutes: 30 });
  return m;
}

export function setNow(ts: number): void {
  vi.setSystemTime(ts);
}

export function endHarness(): void {
  vi.useRealTimers();
  vi.unstubAllGlobals();
}

const bank = JSON.parse(readFileSync(join(ROOT, 'content', 'quiz.json'), 'utf8')) as { q: unknown[][] };
const answerOf = new Map(bank.q.map((q) => [String(q[5]), q[2] === 1]));

/** The choice that answers a statement right (or wrong), from the bank file. */
export function choiceFor(qid: string, right: boolean): 'V' | 'F' {
  const isTrue = answerOf.get(qid);
  if (isTrue === undefined) throw new Error(`unknown statement ${qid}`);
  return isTrue === right ? 'V' : 'F';
}
