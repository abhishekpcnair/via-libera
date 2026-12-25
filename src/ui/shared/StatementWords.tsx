// The statement after the answer: trap words marked, every word opens its help (US-13).
// Words are inline spans, so the lines break exactly as in the plain text and nothing moves.
// One tab stop for the whole statement; the arrow keys move between words, Enter or Space opens one.
// Function words (articles, prepositions, "e", "o", "ma", "che") are plain text: there is nothing to keep (G1).
// A trap word is always tappable, whatever it is. In the IT pack only words with help in Italian are (M-04).
import { useRef, useState, type KeyboardEvent } from 'react';
import type { WordUnit } from '../../app/api';
import styles from './StatementWords.module.css';

/** Italian function words that open no help and are never offered to keep. Not "non", "solo", "sempre": traps. */
export const STOPWORDS: ReadonlySet<string> = new Set(
  (
    'il lo la i gli le l un uno una di a ad da in con su per tra fra e ed o od ma che ' +
    'del dello della dei degli delle dell al allo alla ai agli alle all dal dallo dalla dai dagli dalle dall ' +
    'nel nello nella nei negli nelle nell sul sullo sulla sui sugli sulle sull col coi'
  ).split(' '),
);

/**
 * A word that opens help. A trap word always does. Otherwise, with `help` (the IT pack) only a word that has help in
 * Italian, so no tap ends on "no explanation" (M-04); without it (English) every word but a function word.
 */
export const tappable = (u: WordUnit, help: ReadonlySet<string> | null = null): u is WordUnit & { key: string } =>
  u.key !== null && (u.mark || (help ? help.has(u.key) || help.has(u.key.toLowerCase()) : !STOPWORDS.has(u.key.toLowerCase())));

export function StatementWords({ units, onWord, helpWords = null }: { units: WordUnit[]; onWord: (key: string) => void; helpWords?: ReadonlySet<string> | null }) {
  const stops = units.flatMap((u, i) => (tappable(u, helpWords) ? [i] : []));
  const [picked, setAt] = useState(stops[0] ?? -1);
  // the help words may arrive after the first render: the tab stop is always one of the words that are tappable now
  const at = stops.includes(picked) ? picked : (stops[0] ?? -1);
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
        if (!tappable(u, helpWords)) return u.t;
        const key = u.key;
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
