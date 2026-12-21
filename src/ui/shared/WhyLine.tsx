// "Why?" inside the verdict panel: open when wrong, folded when right; blue left rule (blue = help).
// Always ends with the fixed "written for this app" line. Without a Why: "No explanation yet."
import { useT } from '../../i18n/t';
import styles from './WhyLine.module.css';

export interface WhyLineProps {
  why: string | null;
  /** Open at first (wrong answers). Give the component a key per statement so it resets. */
  defaultOpen?: boolean;
  /** EN users only: the English meaning of the statement. */
  meaning?: string | null;
  /** "This explanation looks wrong" (opens the report sheet). */
  onReport?: () => void;
}

export function WhyLine({ why, defaultOpen = false, meaning = null, onReport }: WhyLineProps) {
  const { t } = useT();
  return (
    <div className={styles.wrap}>
      {meaning && (
        <div className={styles.help}>
          <h2 className={styles.title}>{t('why.meaning')}</h2>
          <p lang="en">{meaning}</p>
          <p className={styles.fixed}>{t('why.fixed')}</p>
        </div>
      )}
      {why ? (
        <details className={styles.help} open={defaultOpen}>
          <summary className={styles.title}>{t('why.title')}</summary>
          <p className={styles.body}>{why}</p>
          <p className={styles.fixed}>{t('why.fixed')}</p>
          {onReport && (
            <button type="button" className={styles.report} onClick={onReport}>
              {t('why.report')}
            </button>
          )}
        </details>
      ) : (
        <p className={styles.none}>{t('why.none')}</p>
      )}
    </div>
  );
}
