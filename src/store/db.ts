// Dexie store: the answer log, sessions, mock tests, settings, words and the item cache.
// Merge and dedupe rules are copied from the source app's server.py (merge_prefs, append_log).
import Dexie, { type Table } from 'dexie';
import { defineSchema } from './migrate';

export const DB_NAME = 'via-libera';

// ---------- rows ----------

/** One answer. `seq` is its position within the session; `dk` = "Non lo so". */
export interface EventRow {
  id?: number;
  sid: string;
  seq: number;
  qid: string;
  ok: 0 | 1;
  ms: number;
  changed: 0 | 1 | 2;
  mode: string;
  ts: number;
  dk?: 1;
}

/** An answer as the UI hands it over, before it has a session and position. */
export interface EventInput {
  qid: string;
  ok: 0 | 1;
  ms: number;
  changed: 0 | 1 | 2;
  mode: string;
  ts: number;
  dk?: 0 | 1;
}

export interface SessionRow {
  id: string;
  day: string; // YYYY-MM-DD, local day of the session
  start: number;
  end?: number;
  activeMs: number;
  mode?: string;
  n: number; // number of answers stored for this session
  testId?: string;
  [extra: string]: unknown;
}

export interface TestRow {
  id: string;
  date: string | number;
  errors: number;
  secs?: number;
  aided?: boolean;
  order?: number;
  /** Mocks from v0.6.0 (D-56): at least 70% of its statements were not answered in the 14 days before it. A row
   *  without it counts as fresh. "Book the exam" needs the last 3 counted mocks fresh (ruling #9). */
  fresh?: boolean;
  /** Mocks from v0.6.0 (D-56): the `chapter:subtopic` keys of its wrong and blank statements, each once. */
  missedSubs?: string[];
  [extra: string]: unknown;
}

/** One settings document. The app uses id "me". */
export interface PrefsDoc {
  id: string;
  [key: string]: unknown;
}

/** A word the learner marked: count, question ids, last day, own note. */
export interface WordData {
  n: number;
  q: string[];
  d?: string;
  own?: string;
  [extra: string]: unknown;
}

export interface WordRow extends WordData {
  word: string;
}

/** Derived per-item cache (difficulty offset, FSRS memory). Rebuilt by replay; never exported. */
export interface ItemStateRow {
  qid: string;
  [key: string]: unknown;
}

/** What appendSession takes: the same shape the source app posted to /api/log. */
export interface SessionBatch {
  day: string;
  session: { id: string; activeMs?: number; start?: number; [k: string]: unknown };
  events: EventInput[];
}

export type AppendResult =
  | { ok: true; dup: boolean; replaced: boolean; sid: string; n: number }
  | { ok: false; error: string };

// ---------- database ----------

export class ViaLiberaDb extends Dexie {
  events!: Table<EventRow, number>;
  sessions!: Table<SessionRow, string>;
  tests!: Table<TestRow, string>;
  prefs!: Table<PrefsDoc, string>;
  words!: Table<WordRow, string>;
  itemState!: Table<ItemStateRow, string>;

  constructor(name: string = DB_NAME, options?: ConstructorParameters<typeof Dexie>[1]) {
    super(name, options);
    defineSchema(this);
  }
}

// ---------- validation (same limits as append_log) ----------

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isNum(x: unknown): x is number {
  return typeof x === 'number' && Number.isFinite(x);
}

/** A real calendar date written as YYYY-MM-DD. */
export function isDay(x: unknown): x is string {
  if (typeof x !== 'string' || !DAY_RE.test(x)) return false;
  const [y, m, d] = x.split('-').map(Number) as [number, number, number];
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** Why an event is refused, or null when it is valid. */
export function eventProblem(e: unknown): string | null {
  if (!e || typeof e !== 'object' || Array.isArray(e)) return 'an event must be an object';
  const v = e as Record<string, unknown>;
  if (typeof v.qid !== 'string' || v.qid.length < 1 || v.qid.length > 40) return 'qid must be 1-40 characters';
  if (v.ok !== 0 && v.ok !== 1) return 'ok must be 0 or 1';
  if (!isNum(v.ms) || v.ms < 0) return 'ms must be a number >= 0';
  if (v.changed !== 0 && v.changed !== 1 && v.changed !== 2) return 'changed must be 0, 1 or 2';
  if (typeof v.mode !== 'string' || v.mode.length > 4) return 'mode must be a string of at most 4 characters';
  if (!isNum(v.ts) || v.ts <= 0) return 'ts must be a number > 0';
  if (v.dk !== undefined && v.dk !== 0 && v.dk !== 1) return 'dk must be 0 or 1';
  return null;
}

/** Why a batch is refused, or null when it is valid. */
export function batchProblem(b: unknown): string | null {
  if (!b || typeof b !== 'object' || Array.isArray(b)) return 'batch must be an object';
  const x = b as Record<string, unknown>;
  const sess = x.session as Record<string, unknown> | undefined;
  if (!sess || typeof sess !== 'object' || Array.isArray(sess) || !sess.id || !isDay(x.day) || !Array.isArray(x.events))
    return 'need day (YYYY-MM-DD, a real date), session.id and an events list';
  if (sess.activeMs !== undefined && !isNum(sess.activeMs)) return 'session.activeMs must be a number';
  for (const e of x.events) {
    const p = eventProblem(e);
    if (p) return p;
  }
  return null;
}

// ---------- prefs merge (identical to merge_prefs) ----------

const isMap = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

/**
 * Settings change key by key. A map value merges key by key and null removes that key;
 * null at the top removes the setting; anything else (arrays included) replaces it. "id" is never changed.
 */
export function mergePrefs(cur: PrefsDoc | undefined | null, patch: Record<string, unknown>, id = 'me'): PrefsDoc {
  const out: PrefsDoc = { ...(cur ?? { id }) };
  out.id = cur?.id ?? id;
  for (const [k, v] of Object.entries(patch)) {
    if (k === 'id') continue;
    if (v === null) {
      delete out[k];
    } else if (isMap(v) && isMap(out[k])) {
      const m: Record<string, unknown> = { ...(out[k] as Record<string, unknown>) };
      for (const [kk, vv] of Object.entries(v)) {
        if (vv === null) delete m[kk];
        else m[kk] = vv;
      }
      out[k] = m;
    } else {
      out[k] = v;
    }
  }
  return out;
}

// ---------- repository ----------

export type PersistResult = 'granted' | 'denied' | 'unsupported';

/** Ask the browser to keep our storage when space runs low. Safe to call more than once. */
export async function requestPersistentStorage(
  storage: Pick<StorageManager, 'persist' | 'persisted'> | undefined = globalThis.navigator?.storage,
): Promise<PersistResult> {
  if (!storage || typeof storage.persist !== 'function') return 'unsupported';
  try {
    if (typeof storage.persisted === 'function' && (await storage.persisted())) return 'granted';
    return (await storage.persist()) ? 'granted' : 'denied';
  } catch {
    return 'denied';
  }
}

const byLogOrder = (a: EventRow, b: EventRow) =>
  a.ts - b.ts || (a.sid < b.sid ? -1 : a.sid > b.sid ? 1 : 0) || a.seq - b.seq;

export class Store {
  constructor(readonly db: ViaLiberaDb) {}

  /**
   * Add one study session and its answers, in one transaction.
   * A session id already stored is not added twice (append_log). With `replaceIfLonger`,
   * an incoming copy with more answers replaces the stored one (a crash cut the local copy).
   */
  async appendSession(batch: SessionBatch, opts: { replaceIfLonger?: boolean } = {}): Promise<AppendResult> {
    const problem = batchProblem(batch);
    if (problem) return { ok: false, error: problem };
    const sid = String(batch.session.id).slice(0, 80);
    const events = batch.events;
    const { db } = this;
    return db.transaction('rw', db.sessions, db.events, async () => {
      const old = await db.sessions.get(sid);
      if (old) {
        if (!opts.replaceIfLonger || events.length <= (old.n ?? 0)) return { ok: true, dup: true, replaced: false, sid, n: old.n ?? 0 };
        await db.events.where('sid').equals(sid).delete();
      }
      const row: SessionRow = {
        ...batch.session,
        id: sid,
        day: batch.day,
        start: isNum(batch.session.start) ? batch.session.start : (events[0]?.ts ?? 0),
        activeMs: isNum(batch.session.activeMs) ? batch.session.activeMs : 0,
        n: events.length,
      };
      await db.sessions.put(row);
      await db.events.bulkAdd(events.map((e, seq) => toRow(e, sid, seq)));
      return { ok: true, dup: !!old, replaced: !!old, sid, n: events.length };
    });
  }

  /** Answers with ts strictly after `since`, in log order (ts, sid, seq). */
  async getEventsSince(since = 0): Promise<EventRow[]> {
    const rows = await this.db.events.where('ts').above(since).toArray();
    return rows.sort(byLogOrder);
  }

  async getEventsForQid(qid: string): Promise<EventRow[]> {
    return this.db.events.where('[qid+ts]').between([qid, Dexie.minKey], [qid, Dexie.maxKey]).toArray();
  }

  async getSessions(sinceStart = -Infinity): Promise<SessionRow[]> {
    return this.db.sessions.where('start').above(sinceStart).sortBy('start');
  }

  async getSession(id: string): Promise<SessionRow | undefined> {
    return this.db.sessions.get(id);
  }

  async countEvents(): Promise<number> {
    return this.db.events.count();
  }

  async getTests(): Promise<TestRow[]> {
    return this.db.tests.orderBy('date').toArray();
  }

  async saveTest(t: TestRow): Promise<void> {
    await this.db.tests.put(t);
  }

  async deleteTest(id: string): Promise<void> {
    await this.db.tests.delete(id);
  }

  async getPrefs(id = 'me'): Promise<PrefsDoc> {
    return (await this.db.prefs.get(id)) ?? { id };
  }

  /** Merge a patch into the settings with the merge_prefs rules and return the result. */
  async savePrefs(patch: Record<string, unknown>, id = 'me'): Promise<PrefsDoc> {
    if (!isMap(patch)) throw new Error('prefs patch must be an object');
    const { db } = this;
    return db.transaction('rw', db.prefs, async () => {
      const next = mergePrefs(await db.prefs.get(id), patch, id);
      await db.prefs.put(next);
      return next;
    });
  }

  async getWords(): Promise<WordRow[]> {
    return this.db.words.toArray();
  }

  /** Set a word, or remove it with null. */
  async saveWord(word: string, row: WordData | null): Promise<void> {
    if (row === null) await this.db.words.delete(word);
    else await this.db.words.put({ ...row, word });
  }

  async getItemState(qid: string): Promise<ItemStateRow | undefined> {
    return this.db.itemState.get(qid);
  }

  async getAllItemState(): Promise<ItemStateRow[]> {
    return this.db.itemState.toArray();
  }

  async putItemState(rows: ItemStateRow[]): Promise<void> {
    await this.db.itemState.bulkPut(rows);
  }

  /** Drop the derived cache (after an engine or bank change, or an import). */
  async clearItemState(): Promise<void> {
    await this.db.itemState.clear();
  }

  /** Delete everything on this device. The UI asks for a typed confirmation first. */
  async resetAll(): Promise<void> {
    const { db } = this;
    await db.transaction('rw', [db.events, db.sessions, db.tests, db.prefs, db.words, db.itemState], async () => {
      await Promise.all([db.events.clear(), db.sessions.clear(), db.tests.clear(), db.prefs.clear(), db.words.clear(), db.itemState.clear()]);
    });
  }
}

function toRow(e: EventInput, sid: string, seq: number): EventRow {
  const row: EventRow = { sid, seq, qid: e.qid, ok: e.ok, ms: e.ms, changed: e.changed, mode: e.mode, ts: e.ts };
  if (e.dk === 1) row.dk = 1;
  return row;
}

/** Open (or create) the database and return the repository. */
export async function openStore(name: string = DB_NAME, options?: ConstructorParameters<typeof Dexie>[1]): Promise<Store> {
  const db = new ViaLiberaDb(name, options);
  await db.open();
  return new Store(db);
}
