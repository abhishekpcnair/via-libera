// Versioning for the Dexie schema and for the backup file format.
// Rules: schema changes are additive (no table or field is dropped); every backup format
// change adds one pure step v(n) -> v(n+1) to BACKUP_STEPS and a fixture test in tests/store/.
import type Dexie from 'dexie';

/** Dexie schema history. Append a new entry for a change; never edit an old one. */
export const SCHEMA_VERSIONS: ReadonlyArray<{ version: number; stores: Record<string, string> }> = [
  {
    version: 1,
    stores: {
      events: '++id, qid, ts, sid, [qid+ts]',
      sessions: 'id, start',
      tests: 'id, date',
      prefs: 'id',
      words: 'word',
      itemState: 'qid',
    },
  },
];

export const SCHEMA_VERSION = SCHEMA_VERSIONS[SCHEMA_VERSIONS.length - 1]!.version;

export function defineSchema(db: Dexie): void {
  for (const s of SCHEMA_VERSIONS) db.version(s.version).stores(s.stores);
}

// ---------- backup format ----------

export const BACKUP_APP = 'via-libera';
export const BACKUP_FORMAT = 1;

export type BackupErrorCode = 'not-json' | 'not-backup' | 'newer-format' | 'bad-format' | 'bad-data';

/** A file-level fault: the whole file is refused and nothing is written. */
export class BackupError extends Error {
  constructor(
    readonly code: BackupErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'BackupError';
  }
}

type Envelope = { app: string; format: number; exportedAt: number; data: Record<string, unknown> };

/** Pure upgrade steps, keyed by the format they upgrade from. None yet: format 1 is the first. */
const BACKUP_STEPS: Record<number, (f: Envelope) => Envelope> = {};

/**
 * Check the envelope and bring it to the current format.
 * Refuses (throws BackupError) a file that is not ours, is from a newer app, or has no data.
 */
export function migrateBackup(raw: unknown): Envelope {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new BackupError('not-backup', 'not a Via Libera backup file');
  const f = raw as Record<string, unknown>;
  if (f.app !== BACKUP_APP) throw new BackupError('not-backup', 'not a Via Libera backup file');
  if (typeof f.format !== 'number' || !Number.isInteger(f.format) || f.format < 1)
    throw new BackupError('bad-format', 'the backup format number is missing or invalid');
  if (f.format > BACKUP_FORMAT) throw new BackupError('newer-format', 'this file comes from a newer version of the app');
  if (!f.data || typeof f.data !== 'object' || Array.isArray(f.data)) throw new BackupError('bad-data', 'the backup has no data');
  let env: Envelope = {
    app: BACKUP_APP,
    format: f.format,
    exportedAt: typeof f.exportedAt === 'number' ? f.exportedAt : 0,
    data: f.data as Record<string, unknown>,
  };
  while (env.format < BACKUP_FORMAT) {
    const step = BACKUP_STEPS[env.format];
    if (!step) throw new BackupError('bad-format', `no upgrade path from backup format ${env.format}`);
    env = step(env);
  }
  return env;
}
