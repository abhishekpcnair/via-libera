// The statement after the answer: trap words marked, every word opens its help (US-13).
// Words are inline spans, so the lines break exactly as in the plain text and nothing moves.
// One tab stop for the whole statement; the arrow keys move between words, Enter or Space opens one.
import { useRef, useState, type KeyboardEvent } from 'react';
import type { WordUnit } from '../../app/api';
import styles from './StatementWords.module.css';

export function StatementWords({ units, onWord }: { units: WordUnit[]; onWord: (key: string) => void }) {
  const stops = units.flatMap((u, i) => (u.key === null ? [] : [i]));
  const [at, setAt] = useState(stops[0] ?? -1);
  const refs = useRef<(HTMLSpanElement | null)[]>([]);

  const move = (i: number | undefined) => {
    if (i === undefined) return;
    setAt(i);
    refs.current[i]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLSpanElement>, i: number, key: string) => {
    const n = stops.indexOf(i);
    if (e.key === 'Enter' || e.key === ' ') onWord(key);
    else if (e.key === 'ArrowRight') move(stops[n + 1]);
    else if (e.key === 'ArrowLeft') move(stops[n - 1]);
    else if (e.key === 'Home') move(stops[0]);
    else if (e.key === 'End') move(stops[stops.length - 1]);
    else return;
    e.preventDefault();
  };

  return (
    <>
      {units.map((u, i) => {
        const key = u.key;
        if (key === null) return u.t;
        return (
          <span
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            role="button"
            tabIndex={i === at ? 0 : -1}
            className={u.mark ? `${styles.word} ${styles.mark}` : styles.word}
            data-mark={u.mark || undefined}
            onClick={() => {
              setAt(i);
              onWord(key);
            }}
            onKeyDown={(e) => onKeyDown(e, i, key)}
          >
            {u.t}
          </span>
        );
      })}
    </>
  );
}
