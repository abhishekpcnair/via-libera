// The first-run tour as three inline hints on Today (UI-SPEC section 8, D-30): under the open step, under the reason
// line, under the Progress tab. One at a time, in order, each closed with "Got it". No scrim, no focus trap.
// The index is stored after each one (prefs.hintStep, U-08), so a reload resumes at the next hint; after the third,
// prefs.hintsSeen is stored too and they never show again. Help clears hintsSeen to show them again.
// "Got it" moves focus to the next hint's button, or after the last one to the open stop's Start button, so keyboard
// focus is never dropped on the page body.
//
// Wiring: Today renders <FirstRunHint at="next" /> under the open step card and <FirstRunHint at="reason" /> under its
// reason line; the shell passes <FirstRunHint at="progress" /> as AppShell's `progressHint`. On a phone (under 720px)
// the top bar wraps and a hint floating under the tab would cover the page heading, so there the third hint sits inline
// under Today's step count instead (<FirstRunHint at="progress" place="page" />). Today hides the notice slot while
// hintsOpen() is true.
import { useSyncExternalStore } from 'react';
import { HINT_STEPS, api, saveHintStep } from '../../app/api';
import { useT } from '../../i18n/t';
import { Popover } from '../shared/Popover';
import { restoredAnswers, subscribeRestored } from './restoredNote';

export type HintAt = 'next' | 'reason' | 'progress';
export const HINT_ORDER: readonly HintAt[] = ['next', 'reason', 'progress'];

const TEXT = {
  next: 'hint.next',
  reason: 'hint.reason',
  progress: 'hint.progress',
} as const;

// the index on show before the stored one catches up (prefs.set is async); null when they agree
let pending: number | null = null;
let ver = 0;
const listeners = new Set<() => void>();
const emit = () => {
  ver++;
  listeners.forEach((cb) => cb());
};
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  const off = api.subscribe(cb);
  const offNote = subscribeRestored(cb);
  return () => {
    listeners.delete(cb);
    off();
    offNote();
  };
};
const snapshot = () => `${ver}:${api.version()}:${restoredAnswers() ?? ''}`;

// ---------- phone layout: where the third hint goes ----------

const NARROW = '(max-width: 719px)';
const narrow = (): boolean => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia(NARROW).matches;
const subscribeNarrow = (cb: () => void) => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
  const mq = window.matchMedia(NARROW);
  mq.addEventListener?.('change', cb);
  return () => mq.removeEventListener?.('change', cb);
};

/** The stored index; a full count with hintsSeen cleared (Help's "Show the hints again") starts over. */
function storedStep(): number {
  const s = api.prefs.get().hintStep ?? 0;
  return s >= HINT_STEPS ? 0 : s;
}

// Today holds the hints while its open step is a check that has not reached a Result yet (UI-SPEC 8: the hints come
// on the first visit after the Result, D-47)
let held = false;
export function holdHints(on: boolean): void {
  if (held === on) return;
  held = on;
  emit();
}

/** The hint on show now, or null (already seen, or the check has not been met yet). */
export function currentHint(): HintAt | null {
  const p = api.prefs.get();
  if (p.hintsSeen || p.checkState === 'none') return null;
  // "Restored: N answers." is read first; the hints wait for the next visit to Today
  if (restoredAnswers() !== null) return null;
  if (held) return null;
  return HINT_ORDER[pending ?? storedStep()] ?? null;
}

/** True while a hint is open: Today shows no notice then (D-29). */
export function hintsOpen(): boolean {
  return currentHint() !== null;
}

/** After "Got it": focus the next hint's button, or the open stop's Start button after the last hint. The next hint is
 *  scrolled into view first (on a phone the third one sits above the second). Runs after the next paint. */
function moveFocus(label: string): void {
  const go = () => {
    const next = document.querySelector<HTMLElement>(`aside[aria-label="${label}"]`);
    const button = next?.querySelector<HTMLElement>('button') ?? document.querySelector<HTMLElement>('[data-step-action] button');
    if (!button) return;
    next?.scrollIntoView?.({ block: 'nearest' });
    button.focus();
  };
  if (typeof requestAnimationFrame === 'function') requestAnimationFrame(go);
  else setTimeout(go, 0);
}

/** Close the hint on show and move to the next. The index is stored each time; after the last, hintsSeen too.
 *  `label` (the hints' accessible name) moves focus on, as after "Got it". */
export async function nextHint(label?: string): Promise<void> {
  const n = (pending ?? storedStep()) + 1;
  pending = n;
  emit();
  if (label) moveFocus(label);
  try {
    await saveHintStep(n);
  } finally {
    if (pending === n) pending = null;
    emit();
  }
}

/** "Show the hints again". */
export async function restartHints(): Promise<void> {
  pending = 0;
  emit();
  try {
    await saveHintStep(0);
  } finally {
    if (pending === 0) pending = null;
    emit();
  }
}

/** Re-renders when the hint on show changes. */
export function useCurrentHint(): HintAt | null {
  useSyncExternalStore(subscribe, snapshot, snapshot);
  return currentHint();
}

/** One hint slot. Renders nothing unless it is this slot's turn. `place` (third hint only): `tab` floats under the
 *  Progress tab on a wide window, `page` sits inline on Today on a phone. */
export function FirstRunHint({ at, place = 'tab' }: { at: HintAt; place?: 'tab' | 'page' }) {
  const { t } = useT();
  const now = useCurrentHint();
  const small = useSyncExternalStore(subscribeNarrow, narrow, () => false);
  if (now !== at) return null;
  if (at === 'progress' && (place === 'page') !== small) return null;
  const n = HINT_ORDER.indexOf(at) + 1;
  const floating = at === 'progress' && place === 'tab';
  return (
    <Popover onDone={() => void nextHint(t('hint.label'))} floating={floating} arrow={at !== 'progress' || floating}>
      <span className="sr-only">{t('first-run.hint.count', { n, total: HINT_ORDER.length })} </span>
      {t(TEXT[at])}
    </Popover>
  );
}

/** Test helper: forget the unsaved index and the hold, without touching prefs. */
export function resetHintsForTest(): void {
  pending = null;
  held = false;
  emit();
}
