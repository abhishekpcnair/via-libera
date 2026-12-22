// "Why?" inside the verdict panel: open when wrong, folded when right; blue left rule (blue = help).
// After a wrong answer the Why comes first and the English meaning after it, so the reason is what the learner reads
// next to the verdict. The fixed "written for this app" line is shown once, at the end of the panel when the English
// meaning is shown, else last inside the Why (after the report link), so a folded Why (Debrief rows) does not repeat it. Without a Why: "No explanation yet."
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
  const meaningBlock = meaning ? (
    <div className={styles.help}>
      {/* a label, not a control: no 44px row */}
      <h2 className={styles.label}>{t('why.meaning')}</h2>
      <p lang="en" className={styles.body}>
        {meaning}
      </p>
    </div>
  ) : null;
  const whyBlock = why ? (
    <details className={styles.help} open={defaultOpen} data-why>
      <summary className={styles.title}>{t('why.title')}</summary>
      <p className={styles.body} data-why-body>
        {why}
      </p>
      {onReport && (
        <button type="button" className={styles.report} onClick={onReport}>
          {t('why.report')}
        </button>
      )}
      {/* last in the panel, as in English, where it follows the meaning (w4-r2, D-51) */}
      {!meaning && <p className={styles.fixed}>{t('why.fixed')}</p>}
    </details>
  ) : (
    <p className={styles.none}>{t('why.none')}</p>
  );
  const whyFirst = defaultOpen;
  return (
    <div className={styles.wrap}>
      {whyFirst ? whyBlock : meaningBlock}
      {whyFirst ? meaningBlock : whyBlock}
      {meaning && <p className={styles.fixed}>{t('why.fixed')}</p>}
    </div>
  );
}
