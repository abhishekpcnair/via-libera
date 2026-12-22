// First-run tour hint (D-30): a small blue-ruled block next to the thing it explains, closed with "Got it".
// Inline, not floating: no scrim, no focus trap, nothing dimmed. The one floating hint (under the Progress tab) lies
// over the page with its left edge and arrow under that tab, so the page does not move when it opens or closes
// (UI-SPEC 8, D-47). It is pulled left only as far as needed to stay in the window.
import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { useT } from '../../i18n/t';
import styles from './Popover.module.css';

export interface PopoverProps {
  children: ReactNode;
  onDone: () => void;
  /** Points the small arrow at the element above (default) or does without. */
  arrow?: boolean;
  /** Hangs below its anchor (a tab in the top bar) instead of taking room in the flow. */
  floating?: boolean;
}

/** Space kept between the floating hint and the window edge. */
const EDGE = 16;

export function Popover({ children, onDone, arrow = true, floating = false }: PopoverProps) {
  const { t } = useT();
  const box = useRef<HTMLElement>(null);
  const cls = [styles.hint, arrow ? styles.arrow : '', floating ? styles.floating : ''].filter(Boolean).join(' ');

  useLayoutEffect(() => {
    if (!floating) return;
    const el = box.current;
    const anchor = el?.parentElement;
    if (!el || !anchor) return;
    const fit = () => {
      el.style.left = '';
      const a = anchor.getBoundingClientRect();
      const over = el.getBoundingClientRect().right - (window.innerWidth - EDGE);
      const shift = Math.max(0, over);
      if (shift > 0) el.style.left = `${-shift}px`;
      // the arrow points at the middle of the tab's text, wherever the block had to go
      el.style.setProperty('--arrow-x', `${Math.round(Math.min(a.width / 2, 40) + shift - 6)}px`);
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [floating]);

  return (
    <aside ref={box} className={cls} aria-label={t('hint.label')}>
      <p className={styles.text}>{children}</p>
      <button type="button" className={styles.done} onClick={onDone}>
        {t('common.gotIt')}
      </button>
    </aside>
  );
}
