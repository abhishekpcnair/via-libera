// Backup to a versioned JSON file and restore from it (merge only; nothing on the device is lost).
//
// File: { app: "via-libera", format: 1, exportedAt, data: { sessions, tests, prefs, words } }
// Each session carries its answers as tuples [qid, ok, ms, changed, mode, ts, dk], in order.
// No derived data (itemState) is written; it is rebuilt from the log after an import.
//
// Faults:
// - file level (not JSON, not ours, newer format, no data): the whole file is refused, nothing is written;
// - item level (a session with a bad answer, a bad test/word/prefs row): that item is skipped and reported.
import {
  type EventInput,
  type EventRow,
  type PrefsDoc,
  type Store,
  type TestRow,
  type WordRow,
  batchProblem,
  isNum,
  mergePrefs,
} from './db';
import { BACKUP_APP, BACKUP_FORMAT, BackupError, migrateBackup } from './migrate';
import { isLegacyDb, legacyToBackup } from './legacy';

export { BackupError } from './migrate';

/** [qid, ok, ms, changed, mode, ts, dk] */
export type EventTuple = [string, 0 | 1, number, 0 | 1 | 2, string, number, 0 | 1];

/** A session row without `n` (recomputed on import), with its answers in order. */
export interface BackupSession {
  id: string;
  day: string;
  start: number;
  end?: number;
  activeMs: number;
  mode?: string;
  testId?: string;
  events: EventTuple[];
  [extra: string]: unknown;
}

export interface BackupData {
  sessions: BackupSession[];
  tests: TestRow[];
  prefs: PrefsDoc[];
  words: WordRow[];
}

export interface BackupFile {
  app: typeof BACKUP_APP;
  format: number;
  exportedAt: number;
  data: BackupData;
}

export interface Problem {
  kind: 'session' | 'test' | 'word' | 'prefs';
  id: string;
  error: string;
}

export interface ParsedBackup {
  file: BackupFile;
  problems: Problem[];
  legacy: boolean;
}

export interface BackupSummary {
  legacy: boolean;
  exportedAt: number;
  sessions: number;
  sessionsNew: number;
  answers: number;
  answersNew: number;
  tests: number;
  testsNew: number;
  words: number;
  wordsNew: number;
  firstDay: string | null;
  lastDay: string | null;
  lastAnswerTs: number | null;
  problems: Problem[];
}

export interface ImportReport {
  sessionsAdded: number;
  sessionsReplaced: number;
  /** Sessions already on this device (same id, not longer): kept as they are. Not a failure. */
  sessionsSkipped: number;
  /** Sessions that failed to parse or validate and were left out. */
  sessionsUnreadable: number;
  answersAdded: number;
  testsAdded: number;
  testsKept: number;
  wordsAdded: number;
  wordsMerged: number;
  prefsMerged: number;
  problems: Problem[];
  /** itemState was cleared; the engine must replay the log. */
  cacheCleared: true;
}

// ---------- export ----------

export function localDay(ts: number): string {
  const d = new Date(ts);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function backupFileName(now: number = Date.now()): string {
  return `via-libera-progress-${localDay(now)}.json`;
}

const toTuple = (e: EventRow): EventTuple => [e.qid, e.ok, e.ms, e.changed, e.mode, e.ts, e.dk === 1 ? 1 : 0];

export async function exportBackup(store: Store, now: number = Date.now()): Promise<BackupFile> {
  const { db } = store;
  return db.transaction('r', [db.sessions, db.events, db.tests, db.prefs, db.words], async () => {
    const [sessions, events, tests, prefs, words] = await Promise.all([
      db.sessions.orderBy('start').toArray(),
      db.events.toArray(),
      db.tests.toArray(),
      db.prefs.toArray(),
      db.words.toArray(),
    ]);
    const bySid = new Map<string, EventRow[]>();
    for (const e of events) {
      const a = bySid.get(e.sid);
      if (a) a.push(e);
      else bySid.set(e.sid, [e]);
    }
    const out: BackupSession[] = [];
    for (const s of sessions) {
      const { n: _n, ...rest } = s;
      const evs = (bySid.get(s.id) ?? []).sort((a, b) => a.seq - b.seq);
      bySid.delete(s.id);
      out.push({ ...rest, events: evs.map(toTuple) });
    }
    // Answers whose session row is missing are still exported, under a rebuilt session.
    for (const [sid, evs] of bySid) {
      evs.sort((a, b) => a.seq - b.seq);
      out.push({ id: sid, day: localDay(evs[0]!.ts), start: evs[0]!.ts, activeMs: 0, events: evs.map(toTuple) });
    }
    tests.sort((a, b) => String(a.id).localeCompare(String(b.id)));
    prefs.sort((a, b) => a.id.localeCompare(b.id));
    words.sort((a, b) => a.word.localeCompare(b.word));
    return { app: BACKUP_APP, format: BACKUP_FORMAT, exportedAt: now, data: { sessions: out, tests, prefs, words } };
  });
}

export function serializeBackup(file: BackupFile): string {
  return JSON.stringify(file);
}

// ---------- parse and validate ----------

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

function listOf(data: Record<string, unknown>, key: string): unknown[] {
  const v = data[key];
  if (v === undefined) return [];
  if (!Array.isArray(v)) throw new BackupError('bad-data', `"${key}" must be a list`);
  return v;
}

function tupleToInput(t: unknown): EventInput | unknown {
  if (!Array.isArray(t) || t.length < 6) return t; // batchProblem reports it
  const [qid, ok, ms, changed, mode, ts, dk] = t as unknown[];
  // a negative time (the clock stepped back while a statement was open, before v0.5.0) reads as 0, so the session is kept
  const e: Record<string, unknown> = { qid, ok, ms: typeof ms === 'number' && ms < 0 ? 0 : ms, changed, mode, ts };
  if (dk !== undefined && dk !== 0) e.dk = dk;
  return e;
}

/**
 * Read a file's text (or already parsed JSON). Accepts a Via Libera backup or a legacy db.json.
 * Throws BackupError for file-level faults; item-level faults are returned in `problems`.
 */
export function parseBackup(input: string | unknown): ParsedBackup {
  let raw: unknown = input;
  if (typeof input === 'string') {
    try {
      raw = JSON.parse((input.charCodeAt(0) === 0xfeff ? input.slice(1) : input));
    } catch {
      throw new BackupError('not-json', 'the file is not readable (not JSON, or cut short)');
    }
  }
  const legacy = isLegacyDb(raw);
  const env = migrateBackup(legacy ? legacyToBackup(raw) : raw);
  const problems: Problem[] = [];

  const sessions: BackupSession[] = [];
  const seen = new Set<string>();
  for (const s of listOf(env.data, 'sessions')) {
    const id = isObj(s) && (typeof s.id === 'string' || typeof s.id === 'number') ? String(s.id) : '?';
    if (!isObj(s)) {
      problems.push({ kind: 'session', id, error: 'a session must be an object' });
      continue;
    }
    const events = Array.isArray(s.events) ? s.events.map(tupleToInput) : s.events;
    const { events: _e, day, ...session } = s;
    const err = batchProblem({ day, session, events });
    if (err) {
      problems.push({ kind: 'session', id, error: err });
      continue;
    }
    if (seen.has(id)) {
      problems.push({ kind: 'session', id, error: 'the same session appears twice in the file' });
      continue;
    }
    seen.add(id);
    const evs = (events as EventInput[]).map(
      (e): EventTuple => [e.qid, e.ok, e.ms, e.changed, e.mode, e.ts, e.dk === 1 ? 1 : 0],
    );
    sessions.push({
      ...session,
      id,
      day: day as string,
      start: isNum(session.start) ? session.start : (evs[0]?.[5] ?? 0),
      activeMs: isNum(session.activeMs) ? session.activeMs : 0,
      events: evs,
    } as BackupSession);
  }

  const tests: TestRow[] = [];
  for (const t of listOf(env.data, 'tests')) {
    if (!isObj(t) || typeof t.id !== 'string' || !t.id || !(typeof t.date === 'string' || isNum(t.date)) || !isNum(t.errors) || t.errors < 0) {
      problems.push({ kind: 'test', id: isObj(t) ? String(t.id ?? '?') : '?', error: 'a test needs id, date and errors' });
      continue;
    }
    tests.push(t as TestRow);
  }

  const words: WordRow[] = [];
  for (const w of listOf(env.data, 'words')) {
    if (!isObj(w) || typeof w.word !== 'string' || !w.word || !isNum(w.n) || !Array.isArray(w.q) || !w.q.every((q) => typeof q === 'string')) {
      problems.push({ kind: 'word', id: isObj(w) ? String(w.word ?? '?') : '?', error: 'a word needs word, n and a list of qids' });
      continue;
    }
    words.push(w as WordRow);
  }

  const prefs: PrefsDoc[] = [];
  for (const p of listOf(env.data, 'prefs')) {
    if (!isObj(p) || typeof p.id !== 'string' || !p.id) {
      problems.push({ kind: 'prefs', id: '?', error: 'a settings document needs an id' });
      continue;
    }
    prefs.push(p as PrefsDoc);
  }

  return {
    file: { app: BACKUP_APP, format: BACKUP_FORMAT, exportedAt: env.exportedAt, data: { sessions, tests, prefs, words } },
    problems,
    legacy,
  };
}

// ---------- dry run ----------

/** What the file holds and what an import would add. Writes nothing. */
export async function previewBackup(store: Store, input: string | unknown): Promise<BackupSummary> {
  const { file, problems, legacy } = parseBackup(input);
  const { db } = store;
  const { sessions, tests, words } = file.data;
  const [haveS, haveT, haveW] = await Promise.all([
    db.sessions.bulkGet(sessions.map((s) => s.id)),
    db.tests.bulkGet(tests.map((t) => t.id)),
    db.words.bulkGet(words.map((w) => w.word)),
  ]);
  let sessionsNew = 0;
  let answers = 0;
  let answersNew = 0;
  let lastAnswerTs: number | null = null;
  let firstDay: string | null = null;
  let lastDay: string | null = null;
  sessions.forEach((s, i) => {
    const n = s.events.length;
    answers += n;
    const old = haveS[i];
    if (!old) {
      sessionsNew++;
      answersNew += n;
    } else if (n > (old.n ?? 0)) answersNew += n - (old.n ?? 0);
    for (const e of s.events) if (lastAnswerTs === null || e[5] > lastAnswerTs) lastAnswerTs = e[5];
    if (firstDay === null || s.day < firstDay) firstDay = s.day;
    if (lastDay === null || s.day > lastDay) lastDay = s.day;
  });
  return {
    legacy,
    exportedAt: file.exportedAt,
    sessions: sessions.length,
    sessionsNew,
    answers,
    answersNew,
    tests: tests.length,
    testsNew: haveT.filter((x) => !x).length,
    words: words.length,
    wordsNew: haveW.filter((x) => !x).length,
    firstDay,
    lastDay,
    lastAnswerTs,
    problems,
  };
}

// ---------- import (merge) ----------

function stripNulls(doc: PrefsDoc): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(doc)) {
    if (k === 'id' || v === null) continue;
    if (isObj(v)) out[k] = Object.fromEntries(Object.entries(v).filter(([, vv]) => vv !== null));
    else out[k] = v;
  }
  return out;
}

function mergeWord(local: WordRow, incoming: WordRow): WordRow {
  const q = [...local.q];
  for (const x of incoming.q) if (!q.includes(x)) q.push(x);
  const merged: WordRow = { ...incoming, ...local, word: local.word, n: Math.max(local.n, incoming.n), q };
  const d = [local.d, incoming.d].filter((x): x is string => typeof x === 'string').sort().pop();
  if (d !== undefined) merged.d = d;
  const own = local.own ?? incoming.own;
  if (own !== undefined) merged.own = own;
  return merged;
}

/**
 * Merge a backup into this device, in one transaction:
 * - sessions: a stored id is skipped (append_log), unless the file's copy has more answers;
 * - tests: added when missing, a stored one is kept;
 * - words: added when missing, else counts and qids are combined;
 * - prefs: merged key by key (merge_prefs) with the file's values; null never deletes here.
 * Then the derived cache is cleared so the engine replays the log.
 */
export async function importBackup(store: Store, input: string | unknown): Promise<ImportReport> {
  const { file, problems } = parseBackup(input);
  const { db } = store;
  const report: ImportReport = {
    sessionsAdded: 0,
    sessionsReplaced: 0,
    sessionsSkipped: 0,
    sessionsUnreadable: 0,
    answersAdded: 0,
    testsAdded: 0,
    testsKept: 0,
    wordsAdded: 0,
    wordsMerged: 0,
    prefsMerged: 0,
    problems,
    cacheCleared: true,
  };
  await db.transaction('rw', [db.sessions, db.events, db.tests, db.prefs, db.words, db.itemState], async () => {
    for (const s of file.data.sessions) {
      const { events, day, ...session } = s;
      const batchEvents: EventInput[] = events.map(([qid, ok, ms, changed, mode, ts, dk]) => ({ qid, ok, ms, changed, mode, ts, dk }));
      const r = await store.appendSession({ day, session, events: batchEvents }, { replaceIfLonger: true });
      if (!r.ok) {
        problems.push({ kind: 'session', id: s.id, error: r.error });
      } else if (r.replaced) {
        report.sessionsReplaced++;
        report.answersAdded += batchEvents.length;
      } else if (r.dup) {
        report.sessionsSkipped++;
      } else {
        report.sessionsAdded++;
        report.answersAdded += batchEvents.length;
      }
    }
    for (const t of file.data.tests) {
      if (await db.tests.get(t.id)) report.testsKept++;
      else {
        await db.tests.add(t);
        report.testsAdded++;
      }
    }
    for (const w of file.data.words) {
      const local = await db.words.get(w.word);
      if (local) {
        await db.words.put(mergeWord(local, w));
        report.wordsMerged++;
      } else {
        await db.words.add(w);
        report.wordsAdded++;
      }
    }
    for (const p of file.data.prefs) {
      await db.prefs.put(mergePrefs(await db.prefs.get(p.id), stripNulls(p), p.id));
      report.prefsMerged++;
    }
    await db.itemState.clear();
  });
  report.sessionsUnreadable = problems.filter((p) => p.kind === 'session').length;
  return report;
}
