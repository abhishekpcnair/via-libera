// Mistakes (UI-SPEC 5.9, D-38): grouped by topic, topics by exam weight × open mistakes (the facade sorts),
// rows by due date. "34 learned" at the top; one filled button "Practise due mistakes (12)".
import { useLayoutEffect, useRef, useState } from 'react';
import { api, figureSources, REVIEW_MAX, startReview, type MistakeRow, type MistakesView } from '../../app/api';
import { go } from '../../app/router';
import { useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ChapterName } from '../shared/ChapterName';
import { ErrorCard } from '../shared/ErrorCard';
import { Lightbox } from '../shared/Lightbox';
import { Page } from '../shared/Page';
import styles from './Mistakes.module.css';
import shared from './Review.module.css';
import { coachNext } from './Practice';
import { ReviewSkeleton, ReviewTabs, useReviewData } from './reviewShared';
import { showSession } from './Session';

/** Rows shown before "Show more" (lists over 200 rows are paged, TECH-DESIGN-FE 11). */
export const MISTAKES_PAGE = 200;

/** The 88px thumbnail of a statement's figure, as on the Debrief; it opens the lightbox. Falls back once, then hides. */
function Thumb({ figure, onEnlarge }: { figure: number; onEnlarge: (src: string) => void }) {
  const { t } = useT();
  const srcs = figureSources(figure);
  const [src, setSrc] = useState<string | null>(srcs.src);
  if (!src) return null;
  return (
    <button type="button" className={styles.thumb} onClick={() => onEnlarge(src)} aria-label={t('statement.enlarge')}>
      <img src={src} alt={t('statement.figure')} width={86} height={86} decoding="async" loading="lazy" onError={() => setSrc(src === srcs.fallback ? null : srcs.fallback)} />
    </button>
  );
}

function Row({ row, onEnlarge }: { row: MistakeRow; onEnlarge: (src: string) => void }) {
  const { t, fmtDate } = useT();
  // two lines with an ellipsis. Only a statement that is really cut gets the chevron at the row end (a 44px button)
  // and opens on a click; a short one is plain text, so "Last answered" follows it directly
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);
  const text = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const el = text.current;
    if (!el || open) return;
    const measure = () => setCut(el.scrollHeight > el.clientHeight + 1);
    measure();
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    ro?.observe(el);
    return () => ro?.disconnect();
  }, [open]);
  const folds = cut || open;
  const fig = row.item.figure;
  return (
    <li className={fig !== null ? `${styles.row} ${styles.withFig}` : styles.row}>
      {fig !== null && <Thumb figure={fig} onEnlarge={onEnlarge} />}
      <div className={styles.body}>
        <div className={styles.line}>
          <span
            ref={text}
            className={open ? styles.statement : `${styles.statement} ${styles.clamp}`}
            lang="it"
            onClick={folds ? () => setOpen((o) => !o) : undefined}
            data-folds={folds || undefined}
          >
            {row.item.text}
          </span>
          {folds && (
            <button type="button" className={styles.chevron} aria-expanded={open} aria-label={t('review.mistakes.whole')} onClick={() => setOpen((o) => !o)}>
              <span aria-hidden="true">›</span>
            </button>
          )}
        </div>
        <p className={styles.meta}>
          {/* the rule, not only the chapter (ruling #8): the group heading already names the chapter */}
          {row.item.sub && (
            <span>
              {t('review.mistakes.rule')} <span lang="it">{row.item.sub}</span>
            </span>
          )}
          <span>{t('review.mistakes.last', { date: fmtDate(row.lastTs) })}</span>
          {row.isNew ? (
            <span className={styles.tag}>{t('review.mistakes.newTag')}</span>
          ) : (
            row.dueToday && <span className={styles.tag}>{t('review.mistakes.dueTag')}</span>
          )}
        </p>
      </div>
    </li>
  );
}

function List({ view }: { view: MistakesView }) {
  const { t } = useT();
  const [limit, setLimit] = useState(MISTAKES_PAGE);
  const [figure, setFigure] = useState<string | null>(null);
  const before = view.groups.map((_, i) => view.groups.slice(0, i).reduce((a, g) => a + g.rows.length, 0));
  const shown = view.groups
    .map((g, i) => ({ ...g, all: g.rows.length, due: g.rows.filter((r) => r.dueToday).length, rows: g.rows.slice(0, Math.max(0, limit - (before[i] ?? 0))) }))
    .filter((g) => g.rows.length > 0);
  const total = view.groups.reduce((a, g) => a + g.rows.length, 0);
  return (
    <>
      {shown.map((g) => {
        const id = `mistakes-topic-${g.chapter}`;
        return (
          <section key={g.chapter} className={styles.group} aria-labelledby={id}>
            <h2 id={id} className={styles.topic}>
              <span>
                <ChapterName name={g.name} />
              </span>
              <span className={styles.count}>{g.due > 0 ? t('review.mistakes.due', { count: g.due }) : t('review.mistakes.open', { count: g.all })}</span>
            </h2>
            <ul className={styles.rows}>
              {g.rows.map((r) => (
                <Row key={r.item.qid} row={r} onEnlarge={setFigure} />
              ))}
            </ul>
          </section>
        );
      })}
      {total > limit && (
        <div>
          <Button variant="outlined" onClick={() => setLimit((n) => n + MISTAKES_PAGE)}>
            {t('review.mistakes.more')}
          </Button>
        </div>
      )}
      <Lightbox src={figure} onClose={() => setFigure(null)} />
    </>
  );
}

export function Mistakes() {
  const { t } = useT();
  const [load, retry] = useReviewData(() => api.getMistakes());
  const [busy, setBusy] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);

  const listed = load.state === 'ready' ? load.data.groups.reduce((a, g) => a + g.rows.length, 0) : 0;

  const practise = async () => {
    setBusy(true);
    setStartError(null);
    try {
      const v = await startReview('mistakes');
      showSession(v.id);
    } catch (e) {
      setStartError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  // empty list: the coach's next block, as on Words
  const startBlock = async () => {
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

  return (
    <Page title="screen.mistakes">
      <ReviewTabs current="mistakes" />
      {load.state === 'loading' && <ReviewSkeleton />}
      {load.state === 'error' && (
        <ErrorCard message={t('review.loadError')} safe actionLabel={t('common.tryAgain')} onAction={retry} details={load.detail} />
      )}
      {load.state === 'ready' && load.data.groups.length === 0 && (
        <>
          {load.data.learned > 0 && <p className={shared.lead}>{t('review.mistakes.learned', { count: load.data.learned })}</p>}
          {/* one action in every state (US-11): a first block when nothing is practised yet, more practice once every
              mistake is learned */}
          <Card>
            <p>{t(load.data.learned > 0 ? 'review.mistakes.emptyLearned' : 'review.mistakes.empty')}</p>
            {startError && (
              <ErrorCard message={t('review.startError')} safe actionLabel={t('common.tryAgain')} onAction={() => void startBlock()} details={startError} />
            )}
            <div className={shared.actions}>
              {load.data.learned > 0 ? (
                <Button variant="outlined" onClick={() => go('/practice')}>
                  {t('review.mistakes.practiseMore')}
                </Button>
              ) : (
                <Button variant="outlined" onClick={() => void startBlock()} disabled={busy}>
                  {t('review.mistakes.startBlock')}
                </Button>
              )}
            </div>
          </Card>
        </>
      )}
      {load.state === 'ready' && load.data.groups.length > 0 && (
        <>
          {load.data.learned > 0 && <p className={shared.lead}>{t('review.mistakes.learned', { count: load.data.learned })}</p>}
          {startError ? (
            <ErrorCard
              message={t('review.startError')}
              safe
              actionLabel={t('common.tryAgain')}
              onAction={() => void practise()}
              details={startError}
            />
          ) : load.data.dueToday > 0 ? (
            <div className={shared.actions}>
              <Button variant="filled" onClick={() => void practise()} disabled={busy}>
                {t('review.mistakes.practise', { count: load.data.dueToday })}
              </Button>
            </div>
          ) : (
            // nothing due: still one action (US-11), the open mistakes as plain practice
            <>
              <p className={shared.empty}>{t('review.mistakes.noneDue')}</p>
              <div className={shared.actions}>
                <Button variant="filled" onClick={() => void practise()} disabled={busy}>
                  {/* one block holds REVIEW_MAX: with more mistakes listed the button says it takes a part of them */}
                  {listed > REVIEW_MAX
                    ? t('review.mistakes.practiseSome', { n: REVIEW_MAX })
                    : t('review.mistakes.practiseAny', { count: listed })}
                </Button>
              </div>
            </>
          )}
          <List view={load.data} />
        </>
      )}
    </Page>
  );
}
