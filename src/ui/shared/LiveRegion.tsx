// One polite live region, mounted once at app level. announce() fills it (verdict, "Saved", timer warnings).
// clearAnnouncement() empties it: the app calls it on every route change and the practice session on every new
// statement, so no text (a verdict above all) is carried to another screen or statement (US-02, US-18, UI-SPEC 11).
import { useSyncExternalStore } from 'react';

let message = '';
let timer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((cb) => cb());

/** Announce a message once. The region is cleared first so the same text is read again. */
export function announce(text: string): void {
  message = '';
  emit();
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = undefined;
    message = text;
    emit();
  }, 50);
}

/** Empty the region and drop any announcement still pending. */
export function clearAnnouncement(): void {
  if (timer) clearTimeout(timer);
  timer = undefined;
  if (message === '') return;
  message = '';
  emit();
}

/** The current text of the region (for tests). */
export function currentAnnouncement(): string {
  return message;
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const get = () => message;

export function LiveRegion() {
  const text = useSyncExternalStore(subscribe, get, get);
  return (
    <div className="sr-only" aria-live="polite" aria-atomic="true" role="status" data-testid="live-region">
      {text}
    </div>
  );
}
