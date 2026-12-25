// The goal card for a date that is not on track (D-09, D-49, D-50), shared by Today's notice and Progress.
// Order: state line (icon and word), the sentence, "Study N minutes a day" when N is 120 or less, "Ask to move your
// exam to about {date}" with its helper, then the text link "Keep my plan". Never zero options.
// Layout (D-51): the helper sits directly under the move button, never under both buttons, and "Keep my plan" shares
// the helper's row, so the card is one row shorter. `compact` (Today) uses 16px padding and 8px gaps, so the step's
// "Start" stays in view under the card at 1024x640 in both languages, and the state word leads the sentence.
// The state is the facade's one verdict (D-71, U-02); on the first day the state carries "First estimate" (U-03), and
// the one-line reason follows the sentence (U-04).
// D-82 (B-03): while the estimate is a first guess (under 5 study days) the card is soft: the "First estimate" tag and
// one sentence, no state word, no minutes or move button and no "Keep my plan". "Even 120 minutes" goes with "not
// reachable" only, never with "tight".
// D-82 (M-01): moving the date takes two steps. "Ask to move" opens a confirm row ("I asked my driving school: set
// the date to …" or Cancel); the change is announced, and the note that replaces the card offers Undo and takes focus.
import { type ReactNode, useEffect, useId, useRef, useState, useSyncExternalStore } from 'react';
import { api, keepGoalPlan, type GoalStatus } from '../../app/api';
import { type Translator, useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { announce } from '../shared/LiveRegion';
import { FirstEstimateTag, GoalReasonLine, GoalState } from '../shared/GoalState';
import styles from './GoalCard.module.css';

/** The goal sentence of a set date: on track, tight (D-49) or not reachable. Null for the other kinds. */
export function dateSentence(t: Translator['t'], fmtDate: Translator['fmtDate'], goal: GoalStatus): string | null {
  const date = fmtDate(goal.examDate ?? '');
  if (goal.kind === 'onTrack') return t('review.goal.onTrack', { date });
  if (goal.kind === 'tight') return t('review.goal.tight', { minutes: goal.minutes, date });
  if (goal.kind === 'behind') return t('review.goal.behind', { minutes: goal.minutes, date });
  return null;
}

// ---------- the last move, with its undo (M-01) ----------

/** The date move just made on this visit: the note with Undo shows until Undo or OK. */
export interface GoalMove {
  /** the date before the move; a card that is not on track always has one */
  from: string | null;
  to: string;
}
let lastMove: GoalMove | null = null;
const moveListeners = new Set<() => void>();
const setMove = (m: GoalMove | null) => {
  lastMove = m;
  moveListeners.forEach((cb) => cb());
};
const subscribeMove = (cb: () => void) => {
  moveListeners.add(cb);
  return () => moveListeners.delete(cb);
};
/** The move to show a note for, or null. Today and Progress show <GoalMovedNote /> in the card's place. */
export function useGoalMove(): GoalMove | null {
  return useSyncExternalStore(subscribeMove, () => lastMove, () => null);
}
/** Tests: forget the last move. */
export function clearGoalMove(): void {
  setMove(null);
}

/** "Your exam date is now …" with Undo and OK, in the place of the card. It takes focus when it appears, so focus is
 *  never dropped to the page when the card goes (M-01). */
export function GoalMovedNote({ move, as = 'div', label, testId }: { move: GoalMove; as?: 'div' | 'aside'; label?: string; testId?: string }) {
  const { t, fmtDate } = useT();
  const text = useRef<HTMLParagraphElement>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    text.current?.focus();
  }, [move]);
  const undo = async () => {
    setBusy(true);
    try {
      await api.prefs.set({ examDate: move.from });
      if (move.from) announce(t('review.goal.undone', { date: fmtDate(move.from) }));
      setMove(null);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card tone="check" as={as} aria-label={label} data-testid={testId ?? 'goal-moved'} className={styles.card}>
      <p ref={text} tabIndex={-1}>
        {t('review.goal.moved', { date: fmtDate(move.to) })}
      </p>
      <div className={styles.under}>
        <Button variant="outlined" disabled={busy} onClick={() => void undo()}>
          {t('review.goal.undo')}
        </Button>
        <Button variant="text" disabled={busy} onClick={() => setMove(null)} className={styles.keep}>
          {t('review.goal.movedDone')}
        </Button>
      </div>
    </Card>
  );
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
  const [confirming, setConfirming] = useState(false);
  const moveRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const helpId = useId();
  const askId = useId();
  // the confirm row opens with focus on its first button; Cancel gives focus back to the move button
  useEffect(() => {
    if (confirming) confirmRef.current?.focus();
  }, [confirming]);
  const act = (f: () => Promise<unknown>) => async () => {
    setBusy(true);
    try {
      await f();
    } finally {
      setBusy(false);
    }
  };
  const cls = compact ? `${styles.card} ${styles.compact}` : styles.card;

  // B-03: a first guess gives no advice to act on, only the soft line
  if (goal.firstGuess)
    return (
      <Card tone="check" as={as} aria-label={label} data-testid={testId} data-goal-soft className={cls}>
        <p>
          <FirstEstimateTag /> <span>{t('review.goal.firstGuess')}</span>
        </p>
        {extra}
      </Card>
    );

  const confirmMove = async () => {
    const to = goal.moveTo as string;
    const from = goal.examDate;
    setBusy(true);
    try {
      await api.prefs.set({ examDate: to });
      setMove({ from, to });
      announce(t('review.goal.moved', { date: fmtDate(to) }));
    } finally {
      setBusy(false);
      setConfirming(false);
    }
  };
  const cancel = () => {
    setConfirming(false);
    requestAnimationFrame(() => moveRef.current?.focus());
  };

  const keep = (
    <Button variant="text" disabled={busy} onClick={act(keepGoalPlan)} className={styles.keep}>
      {t('review.goal.keep')}
    </Button>
  );
  // the caution about moving the date is tied to the move button, wherever it sits in the reading order (D-78)
  const move = goal.moveTo && (
    <Button ref={moveRef} variant="outlined" disabled={busy} aria-describedby={helpId} aria-expanded={confirming} onClick={() => setConfirming(true)}>
      {t('review.goal.move', { date: fmtDate(goal.moveTo) })}
    </Button>
  );
  // "Even 120 minutes" only when the date is not reachable (B-03); a tight date has no such line
  const noMinutes = goal.needMinutes === null && goal.kind === 'behind';
  const confirmRow = confirming && goal.moveTo && (
    <div className={styles.confirm} role="group" aria-labelledby={askId} data-testid="goal-move-confirm">
      <p id={askId} className={styles.helper}>
        {t('review.goal.moveAsk')}
      </p>
      <div className={styles.under}>
        <Button ref={confirmRef} variant="outlined" disabled={busy} onClick={() => void confirmMove()}>
          {t('review.goal.moveConfirm', { date: fmtDate(goal.moveTo) })}
        </Button>
        <Button variant="text" disabled={busy} onClick={cancel} className={styles.keep}>
          {t('review.goal.moveCancel')}
        </Button>
      </div>
    </div>
  );
  return (
    <Card tone="check" as={as} aria-label={label} data-testid={testId} className={cls}>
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
          {/* Today (compact): "Keep my plan" sits beside the move button, one row less under the reason line (D-71),
              so the step's "Start" stays in view at 1024x640 (D-77) */}
          {compact ? (
            <div className={styles.under}>
              {move}
              {!confirming && keep}
            </div>
          ) : (
            move
          )}
          {confirmRow}
          {/* only the move is offered: say why there is no minutes option (D-51). On Today (compact) the two helper
              lines run as one paragraph, so the step under the card keeps its "Start" in view at 1024x640 (D-77) */}
          {noMinutes && !compact && <p className={styles.helper}>{t('review.goal.noMinutes')}</p>}
          <div className={styles.under}>
            {(goal.moveTo || (compact && noMinutes)) && (
              <p className={styles.helper} id={helpId}>
                {[compact && noMinutes ? t('review.goal.noMinutes') : null, goal.moveTo ? t('review.goal.moveHelp') : null].filter(Boolean).join(' ')}
              </p>
            )}
            {!compact && !confirming && keep}
          </div>
        </div>
      </div>
    </Card>
  );
}
