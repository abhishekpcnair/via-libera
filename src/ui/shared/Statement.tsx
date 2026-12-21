// One exam statement: optional figure, then the Italian text (always lang="it").
// Figure slot: content/fig/N.svg when the content has it, else content/img/N.png; a failed load falls back, then shows a placeholder.
import { forwardRef, useState } from 'react';
import { figureSources, type WordUnit } from '../../app/api';
import { useT } from '../../i18n/t';
import styles from './Statement.module.css';
import { StatementWords } from './StatementWords';

export interface StatementProps {
  text: string;
  figure: number | null;
  /** Opens the figure enlarged (Lightbox). Without it the figure is not a button. */
  onEnlarge?: (src: string) => void;
  /** Called once when the figure cannot be shown (the check asks for a replacement statement). */
  onFigureError?: () => void;
  /** Review lists: statement at body size, figure as a small thumbnail on the left. */
  compact?: boolean;
  /** Practice after the answer: the same text cut into words, trap words marked, each word opens its help. */
  words?: WordUnit[] | null;
  onWord?: (key: string) => void;
}

/** The ref goes to the statement text (tabIndex -1): the check moves focus there on each new statement. */
export const Statement = forwardRef<HTMLParagraphElement, StatementProps>(function Statement(
  { text, figure, onEnlarge, onFigureError, compact = false, words = null, onWord },
  ref,
) {
  const { t } = useT();
  // failure stage per figure: 0 = primary, 1 = fallback, 2 = nothing loads
  const [fail, setFail] = useState<{ n: number; stage: number } | null>(null);
  const stage = figure !== null && fail?.n === figure ? fail.stage : 0;
  const srcs = figure !== null ? figureSources(figure) : null;
  const src = srcs ? (stage === 0 ? srcs.src : stage === 1 ? srcs.fallback : null) : null;

  const onError = () => {
    if (figure === null || !srcs) return;
    const next = stage === 0 && srcs.fallback ? 1 : 2;
    setFail({ n: figure, stage: next });
    if (next === 2) onFigureError?.();
  };

  const img = src ? <img className={styles.img} src={src} alt={t('statement.figure')} onError={onError} decoding="async" /> : null;

  return (
    <div className={[styles.wrap, figure !== null ? styles.withFig : '', compact ? styles.compact : ''].filter(Boolean).join(' ')}>
      {figure !== null && (
        <figure className={styles.fig}>
          {img && onEnlarge ? (
            <button type="button" className={styles.figBtn} onClick={() => onEnlarge(src as string)} aria-label={t('statement.enlarge')}>
              {img}
            </button>
          ) : (
            (img ?? <span className={styles.missing}>{t('statement.missingFigure')}</span>)
          )}
        </figure>
      )}
      <p ref={ref} tabIndex={-1} lang="it" className={styles.text}>
        {words && onWord ? <StatementWords units={words} onWord={onWord} /> : text}
      </p>
    </div>
  );
});
