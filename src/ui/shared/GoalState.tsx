// The goal state line (D-49, D-50): an icon and a short state word before the goal sentence, so the three states
// differ by icon and text, never by colour alone. On track: tick; tight: clock; not reachable: warning triangle.
import { useT } from '../../i18n/t';
import { ClockIcon, TickIcon, WarningIcon } from './Icons';
import styles from './GoalState.module.css';

export type GoalStateKind = 'onTrack' | 'tight' | 'behind';

const WORD = { onTrack: 'review.goal.state.onTrack', tight: 'review.goal.state.tight', behind: 'review.goal.state.behind' } as const;

/** `inline`: the icon and word lead a sentence in the same paragraph (Today's compact goal card, D-51). */
export function GoalState({ kind, inline = false }: { kind: GoalStateKind; inline?: boolean }) {
  const { t } = useT();
  const Icon = kind === 'onTrack' ? TickIcon : kind === 'tight' ? ClockIcon : WarningIcon;
  return (
    <span className={inline ? `${styles.state} ${styles.inline}` : styles.state} data-goal-state={kind}>
      <Icon className={styles.icon} />
      <span>{t(WORD[kind])}</span>
    </span>
  );
}
