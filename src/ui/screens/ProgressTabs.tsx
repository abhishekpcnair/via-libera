// Progress | Stats sub-tabs (D-72), the same component style as Mistakes | Words (UI-SPEC 3).
import { useT } from '../../i18n/t';
import styles from './Review.module.css';

export function ProgressTabs({ current }: { current: 'progress' | 'stats' }) {
  const { t } = useT();
  return (
    <nav className={styles.subnav} aria-label={t('nav.sub.label')}>
      <ul className={styles.tabs}>
        <li>
          <a className={styles.tab} href="#/progress" aria-current={current === 'progress' ? 'page' : undefined}>
            {t('nav.sub.progress')}
          </a>
        </li>
        <li>
          <a className={styles.tab} href="#/progress/stats" aria-current={current === 'stats' ? 'page' : undefined}>
            {t('nav.sub.stats')}
          </a>
        </li>
      </ul>
    </nav>
  );
}
