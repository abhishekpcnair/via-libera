// "True, on the same rule" (D-56, ruling #6): after a wrong answer in practice, a VERO statement of the same subtopic,
// shown as a reading under the Why. It is not a question: no buttons, nothing stored as an answer. The statement is
// Italian (lang="it"), the word VERO in ink (not the green of a right answer); English users also get its meaning.
import type { SameRuleView } from '../../app/api';
import { useT } from '../../i18n/t';
import { Statement } from './Statement';
import styles from './SameRule.module.css';

export function SameRule({ s, onEnlarge }: { s: SameRuleView; onEnlarge?: (src: string) => void }) {
  const { t } = useT();
  return (
    <div className={styles.card} data-same-rule>
      <h2 className={styles.label}>{t('sameRule.title')}</h2>
      <Statement text={s.item.text} figure={s.item.figure} onEnlarge={onEnlarge} compact />
      <p className={styles.answer}>
        <span lang="it">{t('answer.true')}</span>
      </p>
      {s.meaning && (
        <p lang="en" className={styles.meaning}>
          {s.meaning}
        </p>
      )}
    </div>
  );
}
