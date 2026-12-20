// Reads a legacy Patente db.json ({version, cards, tests, log, prefs, ...}) into a backup file,
// which then takes the normal validate-and-merge path in backup.ts.
//
// - log: day docs "d-YYYY-MM-DD" = {day, sessions: {sid: session}, events: [[qid, ok, ms, changed, mode, ts, sid]]}
//   become sessions with their answers (seq = position within the session).
// - tests: kept (id, date, errors, secs, aided, order).
// - prefs.me: kept as the "me" settings document, except `words`, which becomes the words table.
// - cards: ignored, except that a card linked to a question id (and with a known answer) is kept as a
//   mistake marker: prefs.me.legacyMistakes[qid] = { ts, wrong }. No card text or image is copied.
// - chapters, seen: ignored.
import { BACKUP_APP, BACKUP_FORMAT } from './migrate';

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v);

/** Collections in db.json are maps keyed by id; /api/state gave lists. Accept both. */
function docs(x: unknown): Obj[] {
  if (Array.isArray(x)) return x.filter(isObj);
  if (isObj(x)) return Object.values(x).filter(isObj);
  return [];
}

/** True for a legacy db.json (or an /api/state snapshot of it). */
export function isLegacyDb(raw: unknown): boolean {
  if (!isObj(raw) || 'app' in raw) return false;
  const coll = (k: string) => isObj(raw[k]) || Array.isArray(raw[k]);
  return coll('log') && (coll('tests') || coll('prefs') || coll('cards'));
}

const SESSION_FIELDS = ['start', 'end', 'activeMs', 'mode', 'testId'] as const;
const TEST_FIELDS = ['id', 'date', 'errors', 'secs', 'aided', 'order'] as const;

function pick(o: Obj, keys: readonly string[]): Obj {
  const out: Obj = {};
  for (const k of keys) if (o[k] !== undefined) out[k] = o[k];
  return out;
}

function cardTs(c: Obj): number {
  for (const k of ['created', 'ts', 'added', 'time', 'last']) {
    const v = c[k];
    if (typeof v === 'number' && Number.isFinite(v) && v > 0) return v;
  }
  return 0;
}

interface LegacySession {
  day: string;
  meta: Obj;
  events: unknown[][];
}

/** Convert a legacy db.json to a (not yet validated) backup envelope. */
export function legacyToBackup(raw: unknown): { app: string; format: number; exportedAt: number; data: Obj } {
  if (!isLegacyDb(raw)) throw new Error('not a legacy db.json');
  const db = raw as Obj;

  // ---- log -> sessions ----
  const bySid = new Map<string, LegacySession>();
  const order: string[] = [];
  const logDocs = docs(db.log).sort((a, b) => String(a.day ?? a.id).localeCompare(String(b.day ?? b.id)));
  for (const doc of logDocs) {
    const day = typeof doc.day === 'string' ? doc.day : String(doc.id ?? '').replace(/^d-/, '');
    const sessions = isObj(doc.sessions) ? doc.sessions : {};
    const get = (sid: string): LegacySession => {
      let s = bySid.get(sid);
      if (!s) {
        s = { day, meta: {}, events: [] };
        bySid.set(sid, s);
        order.push(sid);
      }
      return s;
    };
    for (const [sid, meta] of Object.entries(sessions)) {
      const s = get(sid);
      if (isObj(meta)) s.meta = { ...pick(meta, SESSION_FIELDS), ...s.meta };
    }
    for (const e of Array.isArray(doc.events) ? doc.events : []) {
      if (!Array.isArray(e)) continue;
      const sid = typeof e[6] === 'string' && e[6] ? e[6] : `legacy-${day}`;
      get(sid).events.push(e.slice(0, 6).concat([0]));
    }
  }
  const sessions = order.map((sid) => {
    const s = bySid.get(sid)!;
    return { ...s.meta, id: sid, day: s.day, events: s.events };
  });

  // ---- tests ----
  const tests = docs(db.tests).map((t) => pick(t, TEST_FIELDS));

  // ---- prefs and words ----
  const me = docs(db.prefs).find((p) => p.id === 'me') ?? (isObj(db.prefs) && isObj(db.prefs.me) ? db.prefs.me : undefined);
  const prefs: Obj = { id: 'me' };
  const words: Obj[] = [];
  if (me) {
    for (const [k, v] of Object.entries(me)) {
      if (k === 'id' || k === 'words' || v === null) continue;
      prefs[k] = v;
    }
    if (isObj(me.words)) {
      for (const [word, w] of Object.entries(me.words)) {
        if (!isObj(w)) continue;
        const row: Obj = { word, n: typeof w.n === 'number' ? w.n : 1, q: Array.isArray(w.q) ? w.q.filter((q) => typeof q === 'string') : [] };
        if (typeof w.d === 'string') row.d = w.d;
        if (typeof w.own === 'string' && w.own) row.own = w.own;
        words.push(row);
      }
    }
  }

  // ---- cards -> mistake markers only ----
  const mistakes: Obj = {};
  for (const c of docs(db.cards)) {
    if (typeof c.qid !== 'string' || !c.qid || c.answer === '?') continue;
    const prev = mistakes[c.qid] as { ts: number; wrong: number } | undefined;
    const ts = cardTs(c);
    const wrong = typeof c.wrong === 'number' && c.wrong > 0 ? c.wrong : 1;
    mistakes[c.qid] = prev ? { ts: Math.max(prev.ts, ts), wrong: prev.wrong + wrong } : { ts, wrong };
  }
  if (Object.keys(mistakes).length) prefs.legacyMistakes = mistakes;

  const hasPrefs = Object.keys(prefs).length > 1;
  return {
    app: BACKUP_APP,
    format: BACKUP_FORMAT,
    exportedAt: 0,
    data: { sessions, tests, prefs: hasPrefs ? [prefs] : [], words },
  };
}
