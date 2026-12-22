// Help for one tapped word after the answer (US-13, D-15). English: the glossary meaning. A trap word, in the
// interface language (traps.json of that language): what it does, a true example first, then a false one (the examples
// are statements, so Italian), and the fixed "read the whole sentence" line. Both can keep the word.
import { useEffect, useRef, useState } from 'react';
import { setWordSaved, type WordHelp } from '../../app/api';
import { useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import styles from './WordSheet.module.css';

export interface WordSheetProps {
  /** The word to show; null = closed. */
  help: WordHelp | null;
  /** The statement it was tapped in. */
  qid: string;
  onClose: () => void;
}

export function WordSheet({ help, qid, onClose }: WordSheetProps) {
  const { t, lang } = useT();
  const box = useRef<HTMLDialogElement>(null);
  /** The state after a tap on the button; null = as loaded. */
  const [kept, setKept] = useState<boolean | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (help && !box.current?.open) box.current?.showModal?.();
  }, [help]);

  const on = kept ?? help?.saved ?? false;
  const toggle = async (word: string) => {
    try {
      await setWordSaved(word, qid, !on);
      setKept(!on);
      setFailed(false);
    } catch {
      setFailed(true);
    }
  };

  const trap = help?.trap ?? null;
  return (
    <dialog
      ref={box}
      aria-labelledby="word-title"
      onClose={() => {
        setKept(null);
        setFailed(false);
        onClose();
      }}
    >
      {help && (
        <div className={styles.sheet}>
          <h2 id="word-title" lang="it" className={styles.word}>
            {help.word}
          </h2>
          {help.meaning && <p lang="en">{help.meaning}</p>}
          {trap && (
            <div lang={lang} className={styles.trap}>
              <p>{trap.does}</p>
              {trap.vero && (
                <p>
                  <b lang="it">{t('answer.true')}</b>: <span lang="it">{trap.vero}</span>
                </p>
              )}
              {trap.falso && (
                <p>
                  <b lang="it">{t('answer.false')}</b>: <span lang="it">{trap.falso}</span>
                </p>
              )}
              {trap.rate && <p>{t('word.rate', { rate: trap.rate })}</p>}
              <p className={styles.end}>{trap.end}</p>
            </div>
          )}
          {!help.meaning && !trap && <p>{t('word.none')}</p>}
          {(help.meaning || trap) && <p className={styles.small}>{t(lang === 'en' ? 'review.words.fixed' : 'word.fixed')}</p>}
          {failed && <p role="alert">{t('word.saveError')}</p>}
          <div className={styles.actions}>
            <Button variant={on ? 'outlined' : 'filled'} onClick={() => void toggle(help.word)}>
              {t(on ? 'word.remove' : 'word.add')}
            </Button>
            <Button onClick={() => box.current?.close()}>{t('common.close')}</Button>
          </div>
        </div>
      )}
    </dialog>
  );
}
