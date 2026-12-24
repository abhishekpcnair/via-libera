// UI-SPEC 5.13 "Rules for this topic" (US-22, D-33): the chapter's rule notes, one per card, marked as written for this
// app. Session bar "2 of 3"; "Next", then "Done" goes back to where the learner came from. A chapter with no notes is
// never offered; opened by hand it goes to Progress.
import { useEffect, useRef, useState } from 'react';
import { api, getRules, markRevised } from '../../app/api';
import { cameFromApp, go, useRoute } from '../../app/router';
import { useT } from '../../i18n/t';
import { SessionBar } from '../session/SessionBar';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ErrorCard } from '../shared/ErrorCard';
import { Page } from '../shared/Page';
import { SafeHtml } from '../shared/SafeHtml';
import { ReviewSkeleton, TopicName, useReviewData } from './reviewShared';
import styles from './Revision.module.css';

function leave() {
  if (cameFromApp()) history.back();
  else go('/progress', { replace: true });
}

export function Revision() {
  const chapter = Number(useRoute().params.chapter);
  return <Rules key={chapter} chapter={chapter} />;
}

function Rules({ chapter }: { chapter: number }) {
  const { t } = useT();
  const [load, retry] = useReviewData(() => getRules(chapter));
  const [index, setIndex] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  const none = load.state === 'ready' && load.data.length === 0;

  useEffect(() => {
    if (none) go('/progress', { replace: true });
  }, [none]);

  useEffect(() => {
    if (index === 0) return;
    window.scrollTo(0, 0);
    title.current?.focus({ preventScroll: true });
  }, [index]);

  // the soft fade above the pinned "Next" shows while part of the card is still below the fold, as in practice
  const [more, setMore] = useState(false);
  const ready = load.state === 'ready';
  useEffect(() => {
    if (!ready) return;
    const check = () => setMore(window.scrollY + window.innerHeight < document.documentElement.scrollHeight - 4);
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [ready, index]);

  const rules = load.state === 'ready' ? load.data : [];
  // read to the end: Today's rules step is done, and the chapter's repeated-rules step rests for 3 days (ruling #7)
  const done = () => {
    void markRevised(chapter).catch(() => undefined);
    leave();
  };
  const rule = rules[index];
  const last = index >= rules.length - 1;
  return (
    <>
      <SessionBar
        n={rule ? index + 1 : 0}
        total={rules.length}
        countText={rule ? t('session.progress', { n: index + 1, total: rules.length }) : ''}
        exit="close"
        onStop={leave}
      />
      <Page title="screen.revision" heading={<TopicName name={api.topicName(chapter)} />}>
        {load.state === 'loading' && <ReviewSkeleton rows={2} />}
        {load.state === 'error' && (
          <ErrorCard message={t('review.loadError')} safe actionLabel={t('common.tryAgain')} onAction={retry} details={load.detail} />
        )}
        {rule && (
          <>
            <Card>
              <h2 ref={title} tabIndex={-1} className={styles.title}>
                {rule.title}
              </h2>
              {/* seen at once, not only after scrolling to the end of a long card */}
              <p className={styles.fixed}>{t('rules.fixed')}</p>
              <div className={styles.rule}>
                <SafeHtml html={rule.html} />
              </div>
            </Card>
            <div className={more ? `${styles.pin} ${styles.more}` : styles.pin}>
              <Button variant="filled" onClick={() => (last ? done() : setIndex(index + 1))}>
                {last ? t('rules.done') : t('common.next')}
              </Button>
            </div>
          </>
        )}
      </Page>
    </>
  );
}
