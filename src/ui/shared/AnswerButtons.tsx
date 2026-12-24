// VERO and FALSO side by side (equal, never green or red), and "Non lo so" below in the check only.
// Keys V / F (/ N in the check) work only while focus is inside the group, and only when `keys` is on (D-35).
import type { KeyboardEvent, Ref } from 'react';
import type { Choice } from '../../app/api';
import { useT } from '../../i18n/t';
import { TickIcon } from './Icons';
import styles from './AnswerButtons.module.css';

export interface AnswerButtonsProps {
  /** check adds "Non lo so"; mock and practice do not. */
  mode: 'check' | 'practice' | 'mock';
  chosen: Choice | null;
  onAnswer: (choice: Choice) => void;
  disabled?: boolean;
  /** The "Keyboard shortcuts" setting. */
  keys?: boolean;
  /** Practice after the verdict: the chosen button says "Your answer" instead of a tick, which would read as "correct". */
  revealed?: boolean;
  /** Ref to the VERO button (first in the tab order). */
  firstRef?: Ref<HTMLButtonElement>;
}

export function AnswerButtons({ mode, chosen, onAnswer, disabled = false, keys = true, revealed = false, firstRef }: AnswerButtonsProps) {
  const { t } = useT();

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!keys || disabled || e.altKey || e.ctrlKey || e.metaKey) return;
    const k = e.key.toLowerCase();
    const c: Choice | null = k === 'v' ? 'V' : k === 'f' ? 'F' : k === 'n' && mode === 'check' ? 'N' : null;
    if (!c) return;
    e.preventDefault();
    onAnswer(c);
  };

  const btn = (c: Choice, label: string, cls: string, lang?: string, ref?: Ref<HTMLButtonElement>) => (
    <button
      ref={ref}
      type="button"
      className={`${styles.ans} ${cls} ${chosen === c ? styles.chosen : ''}`}
      aria-pressed={chosen === c}
      disabled={disabled}
      onClick={() => onAnswer(c)}
      lang={lang}
    >
      {/* the mock never says right or wrong: a plain mark, not a tick that reads as "correct" */}
      {chosen === c && !revealed && (mode === 'mock' ? <span className={styles.mark} aria-hidden="true" /> : <TickIcon className={styles.tick} />)}
      <span>{label}</span>
      {/* aria-pressed already says it is the chosen one; the words are for the eye */}
      {chosen === c && revealed && (
        <span className={styles.yours} aria-hidden="true">
          {t('answer.group')}
        </span>
      )}
    </button>
  );

  return (
    <div role="group" aria-label={t('answer.group')} className={styles.group} onKeyDown={onKeyDown}>
      <div className={styles.row}>
        {btn('V', t('answer.true'), styles.tf ?? '', 'it', firstRef)}
        {btn('F', t('answer.false'), styles.tf ?? '', 'it')}
      </div>
      {mode === 'check' && btn('N', t('answer.dontKnow'), styles.dk ?? '')}
    </div>
  );
}
