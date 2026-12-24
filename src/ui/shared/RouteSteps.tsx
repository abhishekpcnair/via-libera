// Today's route: a numbered vertical road with stops. Only the next step is an open card;
// done steps collapse to a ticked line; later steps are closed lines in --ink-3.
import type { ReactNode } from 'react';
import { useT } from '../../i18n/t';
import { TickIcon } from './Icons';
import styles from './RouteSteps.module.css';

export interface RouteStep {
  id: string;
  title: string;
  state: 'done' | 'next' | 'later';
  /** One-line reason (next step only). */
  reason?: string;
  /** "10 statements, about 4 minutes" (next step only). */
  size?: string;
  /** The filled Start / Continue button (next step only). */
  action?: ReactNode;
  /** An inline first-run hint shown under the step. */
  hint?: ReactNode;
  /** An inline first-run hint shown directly under the reason line. */
  reasonHint?: ReactNode;
}

export function RouteSteps({ steps }: { steps: RouteStep[] }) {
  const { t } = useT();
  return (
    <ol className={styles.route} aria-label={t('route.label')}>
      {steps.map((s, i) => (
        <li key={s.id} className={`${styles.stop} ${styles[s.state]}`} aria-current={s.state === 'next' ? 'step' : undefined}>
          <span className={styles.marker} aria-hidden="true">
            {s.state === 'done' ? <TickIcon size={16} /> : i + 1}
          </span>
          {s.state === 'next' ? (
            <div className={styles.card}>
              <h2 className={styles.title}>{s.title}</h2>
              {s.reason && <p className={styles.reason}>{s.reason}</p>}
              {s.reasonHint}
              {s.size && <p className={styles.size}>{s.size}</p>}
              {/* data-step-action: the first-run hints move focus here after the last "Got it" */}
              {s.action && (
                <div className={styles.action} data-step-action="">
                  {s.action}
                </div>
              )}
              {s.hint}
            </div>
          ) : (
            <p className={styles.line}>
              <span>{s.title}</span>
              <span className="sr-only">{s.state === 'done' ? t('route.done') : t('route.later')}</span>
            </p>
          )}
        </li>
      ))}
    </ol>
  );
}
