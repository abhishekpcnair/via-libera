import { IDBFactory, IDBKeyRange } from 'fake-indexeddb';
import { openStore, type EventInput, type SessionBatch, type Store } from '../../src/store/db';

let n = 0;
/** A fresh database per test. */
export async function freshStore(): Promise<Store> {
  n += 1;
  // A new in-memory IndexedDB per test, passed explicitly so import order does not matter.
  return openStore(`test-${n}`, { indexedDB: new IDBFactory(), IDBKeyRange });
}

export const T0 = Date.UTC(2026, 2, 3, 9, 0, 0); // 3 March 2026

export function ev(qid: string, ok: 0 | 1, ts: number, extra: Partial<EventInput> = {}): EventInput {
  return { qid, ok, ms: 4000, changed: 0, mode: 'p', ts, ...extra };
}

export function batch(id: string, day: string, events: EventInput[], extra: Record<string, unknown> = {}): SessionBatch {
  return { day, session: { id, start: events[0]?.ts ?? T0, activeMs: 60000, mode: 'p', ...extra }, events };
}
