// The practice verdict panel: icon + word + the answer (always Italian). Announced once in the app live region.
// It slides in under the answer buttons and does not move them.
import { useEffect, type ReactNode } from 'react';
import { useT } from '../../i18n/t';
import { CrossIcon, TickIcon } from './Icons';
import { announce } from './LiveRegion';
import styles from './Verdict.module.css';

export interface VerdictProps {
  correct: boolean;
  /** The official answer: true = VERO. */
  answerTrue: boolean;
  /** Why, English meaning, report link. */
  children?: ReactNode;
}

export function Verdict({ correct, answerTrue, children }: VerdictProps) {
  const { t } = useT();
  const answer = answerTrue ? t('answer.true') : t('answer.false');
  const line = correct ? t('verdict.correct', { answer }) : t('verdict.wrong', { answer });

  useEffect(() => {
    announce(line);
  }, [line]);

  return (
    <section className={`${styles.panel} ${correct ? styles.ok : styles.no}`}>
      <p className={styles.line}>
        {correct ? <TickIcon className={styles.icon} /> : <CrossIcon className={styles.icon} />}
        <span>{line}</span>
      </p>
      {children}
    </section>
  );
}
