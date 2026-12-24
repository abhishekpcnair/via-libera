// Offline readiness of the web build (D-65). The service worker that vite-plugin-pwa writes (generateSW) precaches the
// whole app on the first visit, one request at a time: about 460 files, 414 of them figures. On a phone that takes
// minutes, and one failed request throws the whole install away. Nothing waits for it any more: the check and
// practice load their figures from the network until the worker takes over. This module only reports how far the
// precache is, for the progress bar in the check intro and the quiet line on Today:
// - `none`: no service worker (dev, the e2e journeys, the Windows app, a browser that refuses one); nothing to show.
// - `saving`: files in Cache Storage against the files in the manifest of sw.js; `stalled` after 15 s with no new
//   file. Files, not figures: the content files come first and take most of a minute on a slow network, and a figure
//   count would sit at 0 all that time.
// - `ready`: a worker controls the page, or one is active (the next visit is offline-ready).
// - `failed`: the install went redundant; the browser tries again on the next visit and keeps what it saved.
import { useSyncExternalStore } from 'react';

export type OfflineStatus =
  | { kind: 'checking' | 'none' | 'ready' | 'failed' }
  | { kind: 'saving'; done: number; total: number; stalled: boolean };

export type Settled = 'none' | 'ready' | 'failed';

/** No new file in the precache for this long: say so (the check can begin anyway). */
export const STALL_MS = 15_000;
/** How often Cache Storage is counted while the precache fills. */
export const POLL_MS = 1_000;

// manifest URLs are relative to the scope ("content/fig/1.svg"); cached ones are absolute
const FIG = /(?:^|\/)(content\/fig\/[^/?#]+)/;

export interface Counts {
  files: number;
  figures: number;
}

/** Files and figures in the precache manifest of a generated sw.js (`{url:"…",revision:…}` entries). */
export function manifestCounts(swText: string): Counts {
  const urls = Array.from(swText.matchAll(/\{\s*url:\s*"([^"]+)"/g), (m) => m[1] as string);
  return { files: new Set(urls).size, figures: figureSet(urls).size };
}

/** Distinct files and figures among the cached request URLs (the precache adds a revision to some of them). */
export function cachedCounts(urls: readonly string[]): Counts {
  return { files: new Set(urls.map((u) => u.split('?')[0])).size, figures: figureSet(urls).size };
}

function figureSet(urls: readonly string[]): Set<string> {
  const s = new Set<string>();
  for (const u of urls) {
    const m = FIG.exec(u);
    if (m) s.add(m[1] as string);
  }
  return s;
}

export interface Progress extends Counts {
  /** Files in the manifest; 0 when it could not be read. */
  total: number;
  /** When the last new file arrived (or the count started). */
  changedAt: number;
}

/** The progress after a new reading of Cache Storage: a new file restarts the stall clock. */
export function nextProgress(prev: Progress | null, reading: Counts, total: number, now: number): Progress {
  const grew = !prev || reading.files > prev.files || reading.figures > prev.figures;
  return { ...reading, total, changedAt: grew ? now : prev.changedAt };
}

/** What the learner sees for a progress reading at `now`. */
export function savingStatus(p: Progress, now: number): OfflineStatus {
  const done = p.total > 0 ? Math.min(p.files, p.total) : p.files;
  return { kind: 'saving', done, total: p.total, stalled: now - p.changedAt >= STALL_MS };
}

/** The settled outcome of a status, or null while it is still open. */
export function settledOf(s: OfflineStatus): Settled | null {
  return s.kind === 'none' || s.kind === 'ready' || s.kind === 'failed' ? s.kind : null;
}

/** What the watcher needs from the browser; the unit tests pass fakes. */
export interface Env {
  sw: Pick<ServiceWorkerContainer, 'controller' | 'addEventListener' | 'removeEventListener'>;
  /** All request URLs in the precache of this scope; null when Cache Storage cannot be read. */
  cachedUrls(scope: string): Promise<string[] | null>;
  fetchText(url: string): Promise<string>;
  now(): number;
  every(ms: number, fn: () => void): () => void;
}

type Reg = Pick<ServiceWorkerRegistration, 'scope' | 'installing' | 'waiting' | 'active' | 'addEventListener' | 'removeEventListener'>;

/**
 * Follows a registration until it is ready or has failed, and reports each change. Returns a stop function.
 * A redundant worker is a failure unless a newer one is installing or a worker already controls the page.
 */
export function watchRegistration(reg: Reg, env: Env, emit: (s: OfflineStatus) => void): () => void {
  let stopped = false;
  let worker: ServiceWorker | null = null;
  let progress: Progress | null = null;
  let total = -1;
  let idle = 0;
  let last = '';
  let stopPoll: () => void = () => undefined;

  const send = (s: OfflineStatus) => {
    const key = JSON.stringify(s);
    if (stopped || key === last) return;
    last = key;
    emit(s);
  };
  const end = (s: OfflineStatus) => {
    send(s);
    stop();
  };
  const onState = () => {
    if (!worker || stopped) return;
    if (worker.state === 'activated') return end({ kind: 'ready' });
    if (worker.state !== 'redundant') return;
    if (env.sw.controller) return end({ kind: 'ready' });
    const next = reg.installing ?? reg.waiting;
    if (next && next !== worker) return follow(next);
    end({ kind: 'failed' });
  };
  const follow = (w: ServiceWorker | null) => {
    if (!w || w === worker) return;
    worker?.removeEventListener('statechange', onState);
    worker = w;
    w.addEventListener('statechange', onState);
    onState();
  };
  const onFound = () => follow(reg.installing);
  const onControl = () => end({ kind: 'ready' });

  const read = async () => {
    if (stopped) return;
    if (!worker) {
      // the worker may have gone before we looked: an active one is ready, none at all is a failed install
      follow(reg.installing ?? reg.waiting);
      if (stopped) return;
      if (!worker && reg.active) return end({ kind: 'ready' });
      if (!worker && ++idle >= 5) return end({ kind: 'failed' });
    }
    if (total < 0 && worker) {
      total = 0;
      total = await env.fetchText(worker.scriptURL).then((t) => manifestCounts(t).files, () => 0);
    }
    const urls = await env.cachedUrls(reg.scope).catch(() => null);
    if (stopped) return;
    progress = nextProgress(progress, urls ? cachedCounts(urls) : { files: 0, figures: 0 }, Math.max(0, total), env.now());
    send(savingStatus(progress, env.now()));
  };

  function stop() {
    stopped = true;
    stopPoll();
    worker?.removeEventListener('statechange', onState);
    reg.removeEventListener('updatefound', onFound);
    env.sw.removeEventListener('controllerchange', onControl);
  }

  if (env.sw.controller || (reg.active && !reg.installing && !reg.waiting)) {
    send({ kind: 'ready' });
    return () => undefined;
  }
  reg.addEventListener('updatefound', onFound);
  env.sw.addEventListener('controllerchange', onControl);
  follow(reg.installing ?? reg.waiting);
  if (!stopped) {
    send({ kind: 'saving', done: 0, total: 0, stalled: false });
    stopPoll = env.every(POLL_MS, () => void read());
    void read();
  }
  return stop;
}

// ---------- the app-wide status ----------

let status: OfflineStatus = { kind: 'none' };
const listeners = new Set<() => void>();
const waiters: ((s: Settled) => void)[] = [];

function set(s: OfflineStatus): void {
  status = s;
  listeners.forEach((cb) => cb());
  const done = settledOf(s);
  if (done) waiters.splice(0).forEach((w) => w(done));
}

export function offlineStatus(): OfflineStatus {
  return status;
}

export function subscribeOffline(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function useOfflineStatus(): OfflineStatus {
  return useSyncExternalStore(subscribeOffline, offlineStatus, offlineStatus);
}

/**
 * Resolves when offline readiness is settled: at once without a service worker or when one controls the page; else
 * when the precache is complete (`ready`) or the install failed (`failed`). Nothing in the app waits on it to start.
 */
export function figuresReady(): Promise<Settled> {
  const done = settledOf(status);
  return done ? Promise.resolve(done) : new Promise((r) => waiters.push(r));
}

function browserEnv(): Env {
  return {
    sw: navigator.serviceWorker,
    async cachedUrls(scope) {
      if (typeof caches === 'undefined') return null;
      const name = (await caches.keys()).find((n) => n.startsWith('workbox-precache') && n.endsWith(scope));
      if (!name) return [];
      return (await (await caches.open(name)).keys()).map((r) => r.url);
    },
    fetchText: (url) => fetch(url).then((r) => (r.ok ? r.text() : '')),
    now: () => Date.now(),
    every(ms, fn) {
      const id = setInterval(fn, ms);
      return () => clearInterval(id);
    },
  };
}

/**
 * Registers the service worker and follows its first install (main.tsx, web build only). A refused registration
 * (no service worker in this browser or profile, or one that resolves with nothing, as a blocked worker does in
 * Playwright) counts as none: the app works online as before.
 */
export function startOffline(register: () => Promise<ServiceWorkerRegistration | undefined>, env: () => Env = browserEnv): void {
  set({ kind: 'checking' });
  register().then(
    (reg) => (reg ? void watchRegistration(reg, env(), set) : set({ kind: 'none' })),
    () => set({ kind: 'none' }),
  );
}
