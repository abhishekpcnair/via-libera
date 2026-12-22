// The first-run tour as three inline hints on Today (UI-SPEC section 8, D-30): under the open step, under the reason
// line, under the Progress tab. One at a time, in order, each closed with "Got it". No scrim, no focus trap.
// After the third, prefs.hintsSeen is stored and they never show again; Help calls restartHints().
//
// Wiring: Today renders <FirstRunHint at="next" /> under the open step card and <FirstRunHint at="reason" /> under its
// reason line; the shell passes <FirstRunHint at="progress" /> as AppShell's `progressHint`. Today hides the notice
// slot while hintsOpen() is true.
import { useSyncExternalStore } from 'react';
import { api } from '../../app/api';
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

// index of the hint on show in this run; reset by restartHints()
let step = 0;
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
  return HINT_ORDER[step] ?? null;
}

/** True while a hint is open: Today shows no notice then (D-29). */
export function hintsOpen(): boolean {
  return currentHint() !== null;
}

/** Close the hint on show and move to the next; after the last, store hintsSeen. */
export async function nextHint(): Promise<void> {
  step++;
  emit();
  if (step >= HINT_ORDER.length) await api.prefs.set({ hintsSeen: true });
}

/** "Show the hints again" (Help). */
export async function restartHints(): Promise<void> {
  step = 0;
  emit();
  await api.prefs.set({ hintsSeen: false });
}

/** Re-renders when the hint on show changes. */
export function useCurrentHint(): HintAt | null {
  useSyncExternalStore(subscribe, snapshot, snapshot);
  return currentHint();
}

/** One hint slot. Renders nothing unless it is this slot's turn. */
export function FirstRunHint({ at }: { at: HintAt }) {
  const { t } = useT();
  const now = useCurrentHint();
  if (now !== at) return null;
  const n = HINT_ORDER.indexOf(at) + 1;
  return (
    <Popover onDone={() => void nextHint()} floating={at === 'progress'}>
      <span className="sr-only">{t('first-run.hint.count', { n, total: HINT_ORDER.length })} </span>
      {t(TEXT[at])}
    </Popover>
  );
}

/** Test helper: back to the first hint without touching prefs. */
export function resetHintsForTest(): void {
  step = 0;
  held = false;
  emit();
}
