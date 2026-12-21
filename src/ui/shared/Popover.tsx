// First-run tour hint (D-30): a small blue-ruled block next to the thing it explains, closed with "Got it".
// Inline, not floating: no scrim, no focus trap, nothing dimmed.
import type { ReactNode } from 'react';
import { useT } from '../../i18n/t';
import styles from './Popover.module.css';

export interface PopoverProps {
  children: ReactNode;
  onDone: () => void;
  /** Points the small arrow at the element above (default) or does without. */
  arrow?: boolean;
}

export function Popover({ children, onDone, arrow = true }: PopoverProps) {
  const { t } = useT();
  return (
    <aside className={`${styles.hint} ${arrow ? styles.arrow : ''}`} aria-label={t('hint.label')}>
      <p className={styles.text}>{children}</p>
      <button type="button" className={styles.done} onClick={onDone}>
        {t('common.gotIt')}
      </button>
    </aside>
  );
}
