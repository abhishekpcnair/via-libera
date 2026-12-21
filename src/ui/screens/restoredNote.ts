// "Restored: N answers." on Today after a restore from Welcome (UI-SPEC 5.12, D-42), shown for one visit.
// The first-run guard opens Today as soon as the copy's settings are in, before Welcome has the count: so the note is a
// small store that Today follows, not a value it reads once. It goes when the learner leaves Today.
import { useSyncExternalStore } from 'react';

let answers: number | null = null;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((cb) => cb());

const onHash = () => {
  if (location.hash === '#/today') return;
  clearRestored();
};

/** Welcome calls this after a restore, with the number of answers that came in. */
export function noteRestored(count: number): void {
  answers = count;
  window.addEventListener('hashchange', onHash);
  emit();
}

export function clearRestored(): void {
  window.removeEventListener('hashchange', onHash);
  if (answers === null) return;
  answers = null;
  emit();
}

export const restoredAnswers = (): number | null => answers;

export function subscribeRestored(cb: () => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export const useRestored = (): number | null => useSyncExternalStore(subscribeRestored, restoredAnswers, restoredAnswers);
