// The Windows app's updater (W3, D-54). It asks GitHub at launch and then at most once a day (kv `updateCheckedOn`),
// never while a check, practice or mock session is open, and says nothing when it cannot reach GitHub. "Update" waits
// for the pending answer writes, closes the database, installs per user (NSIS passive) and relaunches.
// On the web nothing of this runs: isWindowsApp() guards the dynamic import of the Tauri plugins, so they stay out of
// the web bundle's initial chunk.
import { useSyncExternalStore } from 'react';
import { closeForUpdate, kvGet, kvSet, localDay, whenReady } from '../app/api';
import { APP_VERSION, isWindowsApp } from './windows';

export type UpdateState =
  | { kind: 'idle' | 'checking' | 'none' | 'offline' | 'installing' | 'failed' }
  | { kind: 'ready'; version: string };

/** kv key: the local day of the last update check (launch, daily or "Check for updates"). */
export const CHECKED_ON_KEY = 'updateCheckedOn';
/**
 * kv key: the version the last check found. A relaunch on the same day makes no new check (once a day), so the
 * notice comes back from this key; "Update" then asks GitHub for that version again.
 */
export const FOUND_KEY = 'updateFound';
/** How often the open app looks whether a new day has started (the once-a-day check). */
const DAY_POLL_MS = 60 * 60 * 1000;

interface Pending {
  version: string;
  download(): Promise<void>;
  install(): Promise<void>;
}

let state: UpdateState = { kind: 'idle' };
let pending: Pending | null = null;
let inSession: () => boolean = () => false;
let started = false;
/** A launch or daily check that found a session open waits here until the session ends. */
let waiting = false;
let running: Promise<UpdateState> | null = null;
const listeners = new Set<() => void>();

function set(next: UpdateState): UpdateState {
  state = next;
  listeners.forEach((cb) => cb());
  return next;
}

async function tauriCheck(): Promise<Pending | null> {
  const { check } = await import('@tauri-apps/plugin-updater');
  const u = await check();
  if (!u) return null;
  return { version: u.version, download: () => u.download(), install: () => u.install() };
}

/** One check against the endpoint. Any failure (offline, a bad manifest, GitHub down) ends in 'offline'. */
function runCheck(): Promise<UpdateState> {
  if (running) return running;
  set({ kind: 'checking' });
  running = (async () => {
    try {
      await kvSet(CHECKED_ON_KEY, localDay()).catch(() => undefined);
      const u = await tauriCheck();
      pending = u;
      await kvSet(FOUND_KEY, u ? u.version : null).catch(() => undefined);
      return set(u ? { kind: 'ready', version: u.version } : { kind: 'none' });
    } catch {
      pending = null;
      return set({ kind: 'offline' });
    } finally {
      running = null;
    }
  })();
  return running;
}

/** The launch and daily check: once per local day, never during a session (it then waits for the session's end). */
async function autoCheck(): Promise<void> {
  if (!started || running || state.kind === 'installing') return;
  if (inSession()) {
    waiting = true;
    return;
  }
  waiting = false;
  if (kvGet(CHECKED_ON_KEY) === localDay()) {
    // checked today already: an update found then is still offered, without asking GitHub again
    const found = kvGet(FOUND_KEY);
    if (typeof found === 'string' && found !== APP_VERSION && state.kind === 'idle') set({ kind: 'ready', version: found });
    return;
  }
  await runCheck();
}

/**
 * Start the launch check and the daily one. Call once, at startup. Does nothing on the web.
 * `inSession` is the app's live-session test (a check, practice or mock is open).
 */
export function startUpdateChecks(o: { inSession: () => boolean }): void {
  if (started || !isWindowsApp()) return;
  started = true;
  inSession = o.inSession;
  void whenReady().then(autoCheck);
  // a check held back by a session runs when the learner leaves it (every session ends on another route)
  window.addEventListener('hashchange', () => {
    if (waiting && !inSession()) void autoCheck();
  });
  setInterval(() => void autoCheck(), DAY_POLL_MS);
}

/** About, "Check for updates": a check now, whatever the day. Not during a session. */
export async function checkNow(): Promise<UpdateState> {
  if (!isWindowsApp()) return state;
  if (state.kind === 'installing' || inSession()) return state;
  await whenReady();
  return runCheck();
}

/**
 * "Update": download and verify the new version, let the pending writes land and close the database, install it
 * (NSIS passive, per user; on Windows the installer ends this process) and relaunch. On any failure the database is
 * opened again and the state is 'failed': "The update did not finish. Your progress is safe."
 */
export async function installUpdate(): Promise<void> {
  if (!isWindowsApp() || state.kind === 'installing' || inSession()) return;
  if (!pending && state.kind !== 'ready' && state.kind !== 'failed') return;
  set({ kind: 'installing' });
  let reopen: (() => Promise<void>) | null = null;
  try {
    // offered from an earlier check today: ask for the update handle now (the learner asked for it)
    const u = pending ?? (await tauriCheck());
    pending = u;
    if (!u) {
      await kvSet(FOUND_KEY, null).catch(() => undefined);
      set({ kind: 'none' });
      return;
    }
    // the signature is checked while downloading: a bad file fails here, before anything is closed
    await u.download();
    reopen = await closeForUpdate();
    await u.install();
    const { relaunch } = await import('@tauri-apps/plugin-process');
    await relaunch();
  } catch {
    if (reopen) await reopen().catch(() => undefined);
    set({ kind: 'failed' });
  }
}

export function getUpdateState(): UpdateState {
  return state;
}

function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** The updater's state, live. Always 'idle' on the web. */
export function useUpdateState(): UpdateState {
  return useSyncExternalStore(subscribe, getUpdateState, getUpdateState);
}
