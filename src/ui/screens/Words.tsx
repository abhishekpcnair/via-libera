// Words (UI-SPEC 5.9, IT: "Parole che non conosco"): the word, its meaning (EN) or the learner's own note (IT),
// and the statement it came from. One filled button "Review words".
import { useState } from 'react';
import { api, startReview, statementOf, type WordView } from '../../app/api';
import { useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ErrorCard } from '../shared/ErrorCard';
import { Page } from '../shared/Page';
import shared from './Review.module.css';
import { ReviewSkeleton, ReviewTabs, useReviewData } from './reviewShared';
import { coachNext } from './Practice';
import { showSession } from './Session';
import styles from './Words.module.css';

/** Which app-written text a row shows: the EN meaning, the IT trap-word text, or none (the learner's own note or nothing). */
function appText(w: WordView, lang: string): 'meaning' | 'trap' | null {
  if (lang === 'en') return w.meaning ? 'meaning' : null;
  return !w.own && w.trap ? 'trap' : null;
}

function WordRow({ w }: { w: WordView }) {
  const { t, lang } = useT();
  const from = w.qids.map((q) => statementOf(q)).find((s) => s !== null) ?? null;
  // EN: the meaning; IT: the learner's own note, else the trap-word text read in the word sheet. Notes cannot be
  // written yet, so an empty "Your note" row is left out rather than shown with no way to fill it.
  const meaning = lang === 'en' ? w.meaning : null;
  const note = meaning ?? w.own ?? (lang === 'it' ? w.trap : null);
  const noteLabel = meaning ? t('review.words.meaning') : w.own ? t('review.words.note') : t('review.words.trap');
  return (
    <li className={styles.row}>
      <p className={styles.word} lang="it">
        {w.word}
      </p>
      {!note && <p className={styles.none}>{t('review.words.none')}</p>}
      <dl className={styles.details}>
        {note && (
          <div>
            <dt>{noteLabel}</dt>
            <dd>{note}</dd>
          </div>
        )}
        {from && (
          <div>
            <dt>{t('review.words.from')}</dt>
            <dd className={styles.statement} lang="it">
              {from.text}
            </dd>
          </div>
        )}
      </dl>
    </li>
  );
}

export function Words() {
  const { t, lang } = useT();
  const [load, retry] = useReviewData(() => api.getWords());
  const [busy, setBusy] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const review = async () => {
    setBusy(true);
    setStartError(null);
    try {
      const v = await startReview('words');
      showSession(v.id);
    } catch (e) {
      setStartError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  // empty list: one action (US-11), the coach's next step
  const practise = async () => {
    setBusy(true);
    setStartError(null);
    try {
      const v = await coachNext();
      if (v) showSession(v.id);
    } catch (e) {
      setStartError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  const words = load.state === 'ready' ? [...load.data].sort((a, b) => a.word.localeCompare(b.word, 'it')) : [];
  const canReview = words.some((w) => w.qids.some((q) => statementOf(q) !== null));

  return (
    <Page title="screen.words">
      <ReviewTabs current="words" />
      {load.state === 'loading' && <ReviewSkeleton />}
      {load.state === 'error' && (
        <ErrorCard message={t('review.loadError')} safe actionLabel={t('common.tryAgain')} onAction={retry} details={load.detail} />
      )}
      {load.state === 'ready' && words.length === 0 && (
        <Card>
          <p>{t('review.words.empty')}</p>
          {startError && (
            <ErrorCard message={t('review.startError')} safe actionLabel={t('common.tryAgain')} onAction={() => void practise()} details={startError} />
          )}
          <div className={shared.actions}>
            <Button variant="outlined" onClick={() => void practise()} disabled={busy}>
              {t('review.words.startBlock')}
            </Button>
          </div>
        </Card>
      )}
      {load.state === 'ready' && words.length > 0 && (
        <>
          {startError ? (
            <ErrorCard message={t('review.startError')} safe actionLabel={t('common.tryAgain')} onAction={() => void review()} details={startError} />
          ) : (
            canReview && (
              <div className={shared.actions}>
                <Button variant="filled" onClick={() => void review()} disabled={busy}>
                  {t('review.words.review')}
                </Button>
              </div>
            )
          )}
          <ul className={styles.rows} aria-label={t('screen.words')}>
            {words.map((w) => (
              <WordRow key={w.word} w={w} />
            ))}
          </ul>
          {/* every app-written meaning or trap-word text is marked, in both languages (UI-SPEC 9, US-13) */}
          {words.some((w) => appText(w, lang) === 'meaning') && <p className={styles.fixed}>{t('review.words.fixed')}</p>}
          {words.some((w) => appText(w, lang) === 'trap') && <p className={styles.fixed}>{t('review.words.fixedTrap')}</p>}
        </>
      )}
    </Page>
  );
}
