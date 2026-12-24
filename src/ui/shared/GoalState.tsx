// The goal state line (D-49, D-50): an icon and a short state word before the goal sentence, so the three states
// differ by icon and text, never by colour alone. On track: tick; tight: clock; not reachable: warning triangle.
// The verdict is the facade's one verdict (D-71, U-02): every screen shows the state it is given, nothing else.
// On the first day it carries the "First estimate" tag (U-03); GoalReasonLine is the one-line reason (U-04, D-68).
import type { GoalStatus } from '../../app/api';
import { useT } from '../../i18n/t';
import { ClockIcon, TickIcon, WarningIcon } from './Icons';
import styles from './GoalState.module.css';

export type GoalStateKind = 'onTrack' | 'tight' | 'behind';
export type GoalReasonKey = NonNullable<GoalStatus['reasonKey']>;

const WORD = { onTrack: 'review.goal.state.onTrack', tight: 'review.goal.state.tight', behind: 'review.goal.state.behind' } as const;

const REASON = {
  studyDays: 'review.goal.reason.studyDays',
  gaps: 'review.goal.reason.gaps',
  margin: 'review.goal.reason.margin',
} as const;

/** "First estimate": the goal of the first day (U-03). Words on a tint, never colour alone. */
export function FirstEstimateTag() {
  const { t } = useT();
  return <span className={styles.first}>{t('review.goal.firstEstimate')}</span>;
}

/** `inline`: the icon and word lead a sentence in the same paragraph (Today's compact goal card, D-51).
 *  `firstEstimate`: the "First estimate" tag follows the word. */
export function GoalState({ kind, inline = false, firstEstimate = false }: { kind: GoalStateKind; inline?: boolean; firstEstimate?: boolean }) {
  const { t } = useT();
  const Icon = kind === 'onTrack' ? TickIcon : kind === 'tight' ? ClockIcon : WarningIcon;
  return (
    <span className={inline ? `${styles.state} ${styles.inline}` : styles.state} data-goal-state={kind}>
      <Icon className={styles.icon} />
      <span>{t(WORD[kind])}</span>
      {firstEstimate && <FirstEstimateTag />}
    </span>
  );
}

/** Why the date is not on track, or why a no-date window ends late, in one line (U-04). Nothing without a reason. */
export function GoalReasonLine({ reason }: { reason: GoalReasonKey | null | undefined }) {
  const { t } = useT();
  if (!reason || !(reason in REASON)) return null;
  return (
    <p className={styles.reason} data-goal-reason={reason}>
      {t(REASON[reason])}
    </p>
  );
}
