// One polite live region, mounted once at app level. announce() fills it (verdict, "Saved", timer warnings).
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
    message = text;
    emit();
  }, 50);
}

const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const get = () => message;

export function LiveRegion() {
  const text = useSyncExternalStore(subscribe, get, get);
  return (
    <div className="sr-only" aria-live="polite" aria-atomic="true" role="status">
      {text}
    </div>
  );
}
