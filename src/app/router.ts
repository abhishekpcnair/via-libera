// Tiny hash router (TECH-DESIGN-FE section 4). Hash routes work on GitHub Pages under /via-libera/ and in Tauri
// with no server rewrites, and Back works. A session is state, not a URL.
import { useEffect, useSyncExternalStore } from 'react';

export type RouteName =
  | 'welcome'
  | 'setup'
  | 'check'
  | 'result'
  | 'today'
  | 'practice'
  | 'session'
  | 'mock'
  | 'debrief'
  | 'mistakes'
  | 'words'
  | 'progress'
  | 'stats'
  | 'settings'
  | 'about'
  | 'help'
  | 'licences'
  | 'privacy'
  | 'revision';

export interface Route {
  name: RouteName;
  /** Path parameters, e.g. { chapter: '4' } for #/revision/4. */
  params: Readonly<Record<string, string>>;
  /** The normalised hash path, e.g. "/mistakes/words". */
  path: string;
}

const PATTERNS: ReadonlyArray<[RouteName, string]> = [
  ['welcome', '/welcome'],
  ['setup', '/setup'],
  ['check', '/check'],
  ['result', '/result'],
  ['today', '/today'],
  ['practice', '/practice'],
  ['session', '/session'],
  ['mock', '/mock'],
  ['debrief', '/debrief'],
  ['words', '/mistakes/words'],
  ['mistakes', '/mistakes'],
  ['progress', '/progress'],
  // Progress opened at "Your goal" (the Result's "See your options" link, D-51)
  ['progress', '/progress/goal'],
  // Stats, the second sub-tab of Progress (D-72); the topics path focuses "Topics and rules"
  ['stats', '/progress/stats'],
  ['stats', '/progress/stats/topics'],
  ['settings', '/settings'],
  ['about', '/about'],
  ['help', '/help'],
  ['licences', '/licences'],
  ['privacy', '/privacy'],
  ['revision', '/revision/:chapter'],
];

export const DEFAULT_PATH = '/today';

/** Progress opened at "Your goal": the Result's "See your options" link for a tight or not-reachable date (D-51). */
export const GOAL_PATH = '/progress/goal';

/** Old or guessed paths that have a home (m-12): "#/words" is the Words tab under Mistakes. */
export const ALIASES: Readonly<Record<string, string>> = { '/words': '/mistakes/words' };

/** Where an unknown hash goes (m-12): its alias, else Today. Null when the hash is known, or empty (the start-up
 *  guards place an empty hash themselves). */
export function redirectOf(hash: string): string | null {
  const path = '/' + hash.replace(/^#?\/?/, '').replace(/\/+$/, '');
  if (path === '/' || parse(hash)) return null;
  return ALIASES[path] ?? DEFAULT_PATH;
}

/** Stats opened at "Topics and rules": the link under Progress's topic bars (D-72). */
export const STATS_TOPICS_PATH = '/progress/stats/topics';

/** Parse a hash ("#/revision/4") into a route. Unknown paths give null. */
export function parse(hash: string): Route | null {
  const path = '/' + hash.replace(/^#?\/?/, '').replace(/\/+$/, '');
  const parts = path.split('/').filter(Boolean);
  for (const [name, pattern] of PATTERNS) {
    const want = pattern.split('/').filter(Boolean);
    if (want.length !== parts.length) continue;
    const params: Record<string, string> = {};
    const ok = want.every((seg, i) => {
      const got = parts[i] as string;
      if (seg.startsWith(':')) {
        params[seg.slice(1)] = decodeURIComponent(got);
        return true;
      }
      return seg === got;
    });
    if (ok) return { name, params, path };
  }
  return null;
}

/** Build the path for a route, e.g. pathOf('revision', { chapter: 4 }) → "/revision/4". */
export function pathOf(name: RouteName, params: Record<string, string | number> = {}): string {
  const pattern = PATTERNS.find(([n]) => n === name)?.[1] ?? DEFAULT_PATH;
  return pattern.replace(/:(\w+)/g, (_, k: string) => encodeURIComponent(String(params[k] ?? '')));
}

/** Navigate. `replace` swaps the current history entry (used by guards). */
export function go(path: string, opts: { replace?: boolean } = {}): void {
  const hash = '#' + (path.startsWith('/') ? path : '/' + path);
  if (location.hash === hash) return;
  if (!opts.replace) moved = true;
  if (opts.replace) {
    history.replaceState(history.state, '', hash);
    notify();
  } else {
    location.hash = hash;
  }
}

/** The route the address bar shows now, or null for an unknown hash. */
export function currentRoute(): RouteName | null {
  return parse(location.hash)?.name ?? null;
}

/**
 * Navigate at the end of an async step, but only while the learner is still on the route the step started from.
 * A guard or the learner may have moved on while the step waited (a late language pack, a slow disk): a stale step
 * must never take them back (DEF-43). Returns true when it navigated or was already there.
 */
export function goFrom(from: RouteName, path: string, opts: { replace?: boolean } = {}): boolean {
  if (currentRoute() !== from) return false;
  go(path, opts);
  return true;
}

/** True once the app itself has opened a new page since it loaded, so history.back() stays inside the app. */
let moved = false;
export const cameFromApp = (): boolean => moved;

const listeners = new Set<() => void>();
function notify() {
  listeners.forEach((cb) => cb());
}
function subscribe(cb: () => void): () => void {
  listeners.add(cb);
  window.addEventListener('hashchange', cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener('hashchange', cb);
  };
}
const getHash = () => location.hash;

/** The current route; unknown hashes resolve to Today, and the address bar is set to match (m-12): an alias to its
 *  home, anything else to #/today, replacing the history entry so Back does not return to the unknown address. */
export function useRoute(): Route {
  const hash = useSyncExternalStore(subscribe, getHash, () => '');
  const to = redirectOf(hash);
  useEffect(() => {
    if (to) go(to, { replace: true });
  }, [to]);
  return parse(hash) ?? (to ? parse(to) : null) ?? (parse(DEFAULT_PATH) as Route);
}
