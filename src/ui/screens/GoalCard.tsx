// The goal card for a date that is not on track (D-09, D-49, D-50), shared by Today's notice and Progress.
// Order: state line (icon and word), the sentence, "Study N minutes a day" when N is 120 or less, "Ask to move your
// exam to about {date}" with its helper, then the text link "Keep my plan". Never zero options.
import { type ReactNode, useState } from 'react';
import { api, keepGoalPlan, type GoalStatus } from '../../app/api';
import { type Translator } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { GoalState } from '../shared/GoalState';
import styles from './GoalCard.module.css';

/** The goal sentence of a set date: on track, tight (D-49) or not reachable. Null for the other kinds. */
export function dateSentence(t: Translator['t'], fmtDate: Translator['fmtDate'], goal: GoalStatus): string | null {
  const date = fmtDate(goal.examDate ?? '');
  if (goal.kind === 'onTrack') return t('review.goal.onTrack', { date });
  if (goal.kind === 'tight') return t('review.goal.tight', { minutes: goal.minutes, date });
  if (goal.kind === 'behind') return t('review.goal.behind', { minutes: goal.minutes, date });
  return null;
}

export function GoalCard({
  goal,
  t,
  fmtDate,
  as = 'div',
  label,
  testId,
  extra,
}: {
  goal: GoalStatus & { kind: 'tight' | 'behind' };
  t: Translator['t'];
  fmtDate: Translator['fmtDate'];
  as?: 'div' | 'aside';
  label?: string;
  testId?: string;
  extra?: ReactNode;
}) {
  const [busy, setBusy] = useState(false);
  const act = (f: () => Promise<unknown>) => async () => {
    setBusy(true);
    try {
      await f();
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card tone="check" as={as} aria-label={label} data-testid={testId} className={styles.card}>
      <GoalState kind={goal.kind} />
      <p>{dateSentence(t, fmtDate, goal)}</p>
      {extra}
      <div className={styles.actions}>
        {goal.needMinutes !== null && (
          <Button variant="outlined" disabled={busy} onClick={act(() => api.prefs.set({ minutes: goal.needMinutes as number }))}>
            {t('review.goal.study', { minutes: goal.needMinutes })}
          </Button>
        )}
        {goal.moveTo && (
          <Button variant="outlined" disabled={busy} onClick={act(() => api.prefs.set({ examDate: goal.moveTo }))}>
            {t('review.goal.move', { date: fmtDate(goal.moveTo) })}
          </Button>
        )}
      </div>
      {goal.moveTo && <p className={styles.helper}>{t('review.goal.moveHelp')}</p>}
      <div>
        <Button variant="text" disabled={busy} onClick={act(keepGoalPlan)}>
          {t('review.goal.keep')}
        </Button>
      </div>
    </Card>
  );
}
