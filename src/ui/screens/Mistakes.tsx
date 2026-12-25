// Mistakes (UI-SPEC 5.9, D-38): grouped by topic, topics by exam weight × open mistakes (the facade sorts),
// rows by due date, 3 per topic until "Show all". "34 learned" at the top; one filled button "Practise due mistakes (12)".
// Every row opens to the whole statement, the official answer and the Why (EN: and the English meaning).
import { useState } from 'react';
import { api, figureSources, REVIEW_MAX, startReview, type MistakeRow, type MistakesView } from '../../app/api';
import { go } from '../../app/router';
import { useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ChapterName } from '../shared/ChapterName';
import { ErrorCard } from '../shared/ErrorCard';
import { Lightbox } from '../shared/Lightbox';
import { Page } from '../shared/Page';
import { WhyLine } from '../shared/WhyLine';
import styles from './Mistakes.module.css';
import shared from './Review.module.css';
import { coachNext } from './Practice';
import { ReviewSkeleton, ReviewTabs, useReviewData } from './reviewShared';
import { showSession } from './Session';
import { plannedReviews } from '../../app/statsView';

/** Rows shown before "Show more" (lists over 200 rows are paged, TECH-DESIGN-FE 11). */
export const MISTAKES_PAGE = 200;

/** Rows a topic shows before "Show all N in this topic". */
export const TOPIC_ROWS = 3;

/**
 * What an open row can show beyond the whole statement: the official answer, the Why and (EN) the English meaning.
 * Optional on purpose: a facade that does not give them yet leaves the row with the whole statement only.
 */
type RowDetail = { answerTrue?: boolean; why?: string | null; meaning?: string | null };

/** The 88px thumbnail of a statement's figure, as on the Debrief; it opens the lightbox. Falls back once, then hides.
 *  Its name says what it does, and its description is the row's statement, so ten "Enlarge" buttons stay apart. */
function Thumb({ figure, describedBy, onEnlarge }: { figure: number; describedBy: string; onEnlarge: (src: string) => void }) {
  const { t } = useT();
  const srcs = figureSources(figure);
  const [src, setSrc] = useState<string | null>(srcs.src);
  if (!src) return null;
  return (
    <button type="button" className={styles.thumb} onClick={() => onEnlarge(src)} aria-label={t('statement.enlarge')} aria-describedby={describedBy}>
      <img src={src} alt="" width={86} height={86} decoding="async" loading="lazy" onError={() => setSrc(src === srcs.fallback ? null : srcs.fallback)} />
    </button>
  );
}

/** M-07: "Today's plan includes N; the rest is optional extra review", on Mistakes and on Stats. */
export function PlanShare({ planned }: { planned: number }) {
  const { t } = useT();
  return <p data-testid="plan-share">{planned > 0 ? t('review.mistakes.planIncludes', { count: planned }) : t('review.mistakes.planNone')}</p>;
}

function Row({ row, onEnlarge }: { row: MistakeRow & RowDetail; onEnlarge: (src: string) => void }) {
  const { t, fmtDate } = useT();
  // folded: two lines with an ellipsis. Every row opens (a 44px chevron, or a click on the statement) to the whole
  // statement, then the official answer, the Why and the English meaning (EN) where the facade gives them
  const [open, setOpen] = useState(false);
  const fig = row.item.figure;
  const id = `mistake-${row.item.qid}`;
  const toggle = () => setOpen((o) => !o);
  return (
    <li className={fig !== null ? `${styles.row} ${styles.withFig}` : styles.row}>
      {fig !== null && <Thumb figure={fig} describedBy={`${id}-text`} onEnlarge={onEnlarge} />}
      <div className={styles.body}>
        <div className={styles.line}>
          <span id={`${id}-text`} className={open ? styles.statement : `${styles.statement} ${styles.clamp}`} lang="it" onClick={toggle} data-folds>
            {row.item.text}
          </span>
          <button
            type="button"
            className={styles.chevron}
            aria-expanded={open}
            aria-controls={`${id}-more`}
            aria-label={t('review.mistakes.details')}
            aria-describedby={`${id}-text`}
            onClick={toggle}
          >
            <span aria-hidden="true">›</span>
          </button>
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
        <div id={`${id}-more`} className={styles.more} hidden={!open}>
          {open && row.answerTrue !== undefined && (
            <p className={styles.answer}>
              {t('mock.rightAnswer', { answer: t(row.answerTrue ? 'answer.true' : 'answer.false') })}
            </p>
          )}
          {open && (row.why !== undefined || row.meaning) && <WhyLine why={row.why ?? null} meaning={row.meaning ?? null} defaultOpen />}
        </div>
      </div>
    </li>
  );
}

function List({ view }: { view: MistakesView }) {
  const { t } = useT();
  const [limit, setLimit] = useState(MISTAKES_PAGE);
  const [figure, setFigure] = useState<string | null>(null);
  // topics opened past their first 3 rows; a long list stays scannable topic by topic
  const [whole, setWhole] = useState<ReadonlySet<number>>(new Set());
  const rowsOf = (g: MistakesView['groups'][number]) => (whole.has(g.chapter) ? g.rows : g.rows.slice(0, TOPIC_ROWS));
  const before = view.groups.map((_, i) => view.groups.slice(0, i).reduce((a, g) => a + rowsOf(g).length, 0));
  const shown = view.groups
    .map((g, i) => ({ ...g, all: g.rows.length, due: g.rows.filter((r) => r.dueToday).length, rows: rowsOf(g).slice(0, Math.max(0, limit - (before[i] ?? 0))) }))
    .filter((g) => g.rows.length > 0);
  const total = view.groups.reduce((a, g) => a + rowsOf(g).length, 0);
  const flip = (chapter: number) =>
    setWhole((w) => {
      const next = new Set(w);
      if (next.has(chapter)) next.delete(chapter);
      else next.add(chapter);
      return next;
    });
  return (
    <>
      {view.groups.some((g) => g.rows.some((r) => r.isNew)) && <p className={styles.legend}>{t('review.mistakes.newTagLegend')}</p>}
      {shown.map((g) => {
        const id = `mistakes-topic-${g.chapter}`;
        const open = whole.has(g.chapter);
        return (
          <section key={g.chapter} className={styles.group} aria-labelledby={id}>
            <h2 id={id} className={styles.topic}>
              <span>
                <ChapterName name={g.name} />
              </span>
              <span className={styles.count}>{g.due > 0 ? t('review.mistakes.due', { count: g.due }) : t('review.mistakes.open', { count: g.all })}</span>
            </h2>
            <ul className={styles.rows} id={`${id}-rows`}>
              {g.rows.map((r) => (
                <Row key={r.item.qid} row={r} onEnlarge={setFigure} />
              ))}
            </ul>
            {g.all > TOPIC_ROWS && (
              <div>
                <button
                  type="button"
                  className={styles.toggle}
                  aria-expanded={open}
                  aria-controls={`${id}-rows`}
                  aria-describedby={id}
                  onClick={() => flip(g.chapter)}
                >
                  {open ? t('review.mistakes.fewer') : t('review.mistakes.all', { count: g.all })}
                </button>
              </div>
            )}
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
  // the plan's own count of reviews comes with the list, so the two numbers never disagree (M-07)
  const [load, retry] = useReviewData(async () => {
    const [view, today] = await Promise.all([api.getMistakes(), Promise.resolve().then(() => api.getToday()).catch(() => null)]);
    return { ...view, planned: today ? plannedReviews(today.steps) : null };
  });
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
            <>
              {load.data.planned !== null && load.data.dueToday > load.data.planned && <PlanShare planned={load.data.planned} />}
              <div className={shared.actions}>
                <Button variant="filled" onClick={() => void practise()} disabled={busy}>
                  {t('review.mistakes.practise', { count: load.data.dueToday })}
                </Button>
              </div>
            </>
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
