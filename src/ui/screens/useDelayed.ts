// Loading rule (UI-SPEC section 4): nothing for the first 300ms, then a grey skeleton. No spinners.
import { useEffect, useState } from 'react';

export const SKELETON_DELAY_MS = 300;

/** True once `on` has stayed true for `ms`; false again as soon as `on` is false. */
export function useDelayed(on: boolean, ms: number = SKELETON_DELAY_MS): boolean {
  const [late, setLate] = useState(false);
  useEffect(() => {
    if (!on) return;
    const id = setTimeout(() => setLate(true), ms);
    return () => {
      clearTimeout(id);
      setLate(false);
    };
  }, [on, ms]);
  return on && late;
}
