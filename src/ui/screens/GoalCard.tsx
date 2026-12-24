// The goal card for a date that is not on track (D-09, D-49, D-50), shared by Today's notice and Progress.
// Order: state line (icon and word), the sentence, "Study N minutes a day" when N is 120 or less, "Ask to move your
// exam to about {date}" with its helper, then the text link "Keep my plan". Never zero options.
// Layout (D-51): the helper sits directly under the move button, never under both buttons, and "Keep my plan" shares
// the helper's row, so the card is one row shorter. `compact` (Today) uses 16px padding and 8px gaps, so the step's
// "Start" stays in view under the card at 1024x640 in both languages, and the state word leads the sentence.
// The state is the facade's one verdict (D-70, U-02); on the first day the state carries "First estimate" (U-03), and
// the one-line reason follows the sentence (U-04).
import { type ReactNode, useId, useState } from 'react';
import { api, keepGoalPlan, type GoalStatus } from '../../app/api';
import { type Translator } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { GoalReasonLine, GoalState } from '../shared/GoalState';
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
  compact = false,
}: {
  goal: GoalStatus & { kind: 'tight' | 'behind' };
  t: Translator['t'];
  fmtDate: Translator['fmtDate'];
  as?: 'div' | 'aside';
  label?: string;
  testId?: string;
  extra?: ReactNode;
  compact?: boolean;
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
  const keep = (
    <Button variant="text" disabled={busy} onClick={act(keepGoalPlan)} className={styles.keep}>
      {t('review.goal.keep')}
    </Button>
  );
  // the caution about moving the date is tied to the move button, wherever it sits in the reading order (D-77)
  const helpId = useId();
  const move = goal.moveTo && (
    <Button variant="outlined" disabled={busy} aria-describedby={helpId} onClick={act(() => api.prefs.set({ examDate: goal.moveTo }))}>
      {t('review.goal.move', { date: fmtDate(goal.moveTo) })}
    </Button>
  );
  return (
    <Card
      tone="check"
      as={as}
      aria-label={label}
      data-testid={testId}
      className={compact ? `${styles.card} ${styles.compact}` : styles.card}
    >
      {compact ? (
        // Today: the state word leads the sentence on its own line of text, one row less (D-51)
        <p>
          <GoalState kind={goal.kind} inline firstEstimate={goal.firstEstimate} /> <span>{dateSentence(t, fmtDate, goal)}</span>
        </p>
      ) : (
        <>
          <GoalState kind={goal.kind} firstEstimate={goal.firstEstimate} />
          <p>{dateSentence(t, fmtDate, goal)}</p>
        </>
      )}
      <GoalReasonLine reason={goal.reasonKey} />
      {extra}
      <div className={styles.actions}>
        {goal.needMinutes !== null && (
          <Button variant="outlined" disabled={busy} onClick={act(() => api.prefs.set({ minutes: goal.needMinutes as number }))}>
            {t('review.goal.study', { minutes: goal.needMinutes })}
          </Button>
        )}
        {/* the move button with its helper and "Keep my plan" under it: the helper is about the move only */}
        <div className={styles.move}>
          {/* Today (compact): "Keep my plan" sits beside the move button, one row less under the reason line (D-70),
              so the step's "Start" stays in view at 1024x640 (D-76) */}
          {compact ? (
            <div className={styles.under}>
              {move}
              {keep}
            </div>
          ) : (
            move
          )}
          {/* only the move is offered: say why there is no minutes option (D-51). On Today (compact) the two helper
              lines run as one paragraph, so the step under the card keeps its "Start" in view at 1024x640 (D-76) */}
          {goal.needMinutes === null && !compact && <p className={styles.helper}>{t('review.goal.noMinutes')}</p>}
          <div className={styles.under}>
            {(goal.moveTo || (compact && goal.needMinutes === null)) && (
              <p className={styles.helper} id={helpId}>
                {[compact && goal.needMinutes === null ? t('review.goal.noMinutes') : null, goal.moveTo ? t('review.goal.moveHelp') : null]
                  .filter(Boolean)
                  .join(' ')}
              </p>
            )}
            {!compact && keep}
          </div>
        </div>
      </div>
    </Card>
  );
}
