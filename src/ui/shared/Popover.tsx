// First-run tour hint (D-30): a small blue-ruled block next to the thing it explains, closed with "Got it".
// Inline, not floating: no scrim, no focus trap, nothing dimmed. The one floating hint (under the Progress tab)
// pushes the page column down while it is open, so it covers nothing (UI-SPEC 8).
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

/** Gap between the floating hint and the first line of the page. */
const ROOM = 12;

export function Popover({ children, onDone, arrow = true, floating = false }: PopoverProps) {
  const { t } = useT();
  const box = useRef<HTMLElement>(null);
  const cls = [styles.hint, arrow ? styles.arrow : '', floating ? styles.floating : ''].filter(Boolean).join(' ');

  useLayoutEffect(() => {
    if (!floating) return;
    const el = box.current;
    const main = document.getElementById('main');
    if (!el || !main) return;
    const fit = () => {
      main.style.paddingTop = '';
      const base = parseFloat(getComputedStyle(main).paddingTop) || 0;
      const need = el.getBoundingClientRect().bottom - main.getBoundingClientRect().top + ROOM;
      if (need > base) main.style.paddingTop = `${Math.ceil(need)}px`;
    };
    fit();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
    ro?.observe(el);
    window.addEventListener('resize', fit);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', fit);
      main.style.paddingTop = '';
    };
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
