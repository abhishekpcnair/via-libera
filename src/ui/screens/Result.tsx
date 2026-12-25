// UI-SPEC 5.4 Result: where the learner stands and what happens next. Every number is an estimate (D-04, D-05, D-37).
// Order: headline (range while hi − lo > 2; "more than 10" above 10), the check's own count ("12 errors out of 60")
// and one calm line on where the plan starts, "A first guess" when ended early, the one button (kept in view without
// scrolling), likely weak chapters, hours, the goal sentence (never a warning card here), then the fixed lines in small
// type. Focus goes to the h1 when the result arrives.
import { useEffect, useState } from 'react';
import { type CheckResultView, getCheckResult, requestPersistOnce } from '../../app/api';
import { GOAL_PATH, go } from '../../app/router';
import { useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ErrorCard } from '../shared/ErrorCard';
import { FirstEstimateTag, GoalReasonLine, GoalState, type GoalStateKind } from '../shared/GoalState';
import { Page } from '../shared/Page';
import { useDelayed } from './useDelayed';
import styles from './Result.module.css';

/** Above this many expected errors the headline says "More than 10 errors". */
export const RESULT_MANY = 10;
/** A date never breaks across lines ("24\u00a0marzo"): v05-r2 review, Italian at 1024×640. */
const unbroken = (s: string) => s.replace(/ /g, '\u00a0');

/** A range is shown while hi − lo is wider than this (D-04). */
export const RESULT_RANGE_WIDTH = 2;
/** Before this many study days the hours line is "a first guess" (D-05). */
export const RESULT_GUESS_DAYS = 5;

type Load = { state: 'loading' } | { state: 'ready'; r: CheckResultView } | { state: 'error'; detail: string };

// ---------- the check's own count: Check notes it when it ends; kept for the tab, so a reload still shows it ----------

const SCORE_KEY = 'vl.checkScore';
export interface CheckScore {
  /** Wrong and "I don't know" answers: at the exam a blank counts as an error. */
  wrong: number;
  /** Answers given. */
  total: number;
}

export function noteCheckScore(score: CheckScore): void {
  try {
    sessionStorage.setItem(SCORE_KEY, JSON.stringify(score));
  } catch {
    /* private mode: the line is left out */
  }
}

function readCheckScore(): CheckScore | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(SCORE_KEY) ?? 'null') as CheckScore | null;
    return s && typeof s.wrong === 'number' && typeof s.total === 'number' && s.total > 0 ? s : null;
  } catch {
    return null;
  }
}

export function Result() {
  const { t, fmtDate } = useT();
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const skeleton = useDelayed(load.state === 'loading');

  // the h1 has focus from the loading frame; give it again when the result is in, so it is read with the page
  useEffect(() => {
    if (load.state === 'ready') document.querySelector<HTMLElement>('main h1')?.focus();
  }, [load.state]);

  useEffect(() => {
    let alive = true;
    getCheckResult().then(
      (r) => {
        if (!alive) return;
        setLoad({ state: 'ready', r });
        if (r.ready) requestPersistOnce();
      },
      (e: unknown) => alive && setLoad({ state: 'error', detail: e instanceof Error ? e.message : String(e) }),
    );
    return () => {
      alive = false;
    };
  }, [attempt]);

  if (load.state === 'loading')
    return <Page title="screen.result">{skeleton && <div className={styles.skeleton} aria-hidden="true" />}</Page>;

  if (load.state === 'error')
    return (
      <Page title="screen.result">
        <ErrorCard
          message={t('first-run.result.error')}
          safe
          actionLabel={t('common.tryAgain')}
          onAction={() => {
            setLoad({ state: 'loading' });
            setAttempt((n) => n + 1);
          }}
          details={load.detail}
        />
      </Page>
    );

  const r = load.r;

  // no error number before the check is done or ended early with 25 answers (D-04)
  if (!r.ready)
    return (
      <Page title="screen.result">
        <Card>
          <p>{t('first-run.result.notYet', { n: r.answered })}</p>
          <div>
            <Button variant="filled" onClick={() => go('/check')}>
              {t('first-run.result.backToCheck')}
            </Button>
          </div>
        </Card>
      </Page>
    );

  const { lo, hi, mid } = r.errors;
  const headline =
    mid > RESULT_MANY
      ? t('first-run.result.many')
      : hi - lo > RESULT_RANGE_WIDTH
        ? t('first-run.result.range', { lo, hi })
        : t('first-run.result.about', { count: mid });

  // the booking date first (fix-2 copy); the earliest day is a second line, and only after a passed mock (D-71)
  const earliest =
    r.goal.kind === 'noDate' && r.earliest !== false && r.goal.from !== r.goal.to
      ? t('first-run.result.goalNoDateEarliest', { from: unbroken(fmtDate(r.goal.from)) })
      : null;
  const guess = r.studyDays < RESULT_GUESS_DAYS;
  // B-03 (D-82): on a first guess a tight or not-reachable date gets no verdict and no options, only the soft line, so
  // the goal never contradicts the hours just above it
  const softDate = guess && (r.goal.kind === 'tight' || r.goal.kind === 'hard');
  const goal =
    r.goal.kind === 'noDate'
      ? t('first-run.result.goalNoDate', { minutes: r.minutes, to: unbroken(fmtDate(r.goal.to)) })
      : r.goal.kind === 'reachable'
        ? t('first-run.result.goalReachable')
        : r.goal.kind === 'past'
          ? t('first-run.result.goalPast')
          : softDate
            ? t('first-run.result.goalFirstGuess', { date: unbroken(fmtDate(r.goal.date)) })
            : // D-49: tight gets its own sentence, not reachable the plan sentence; both say it is checked again (D-51)
            `${t(r.goal.kind === 'tight' ? 'review.goal.tight' : 'review.goal.behind', { minutes: r.minutes, date: unbroken(fmtDate(r.goal.date)) })} ${t('first-run.result.checkAgain')}`;
  const goalState: GoalStateKind | null = softDate
    ? null
    : r.goal.kind === 'reachable' ? 'onTrack' : r.goal.kind === 'tight' ? 'tight' : r.goal.kind === 'hard' ? 'behind' : null;

  const score = readCheckScore();

  return (
    <Page title="screen.result">
      <section className={styles.head} aria-labelledby="result-headline">
        {r.early && (
          <p className={styles.tag}>
            <span className={styles.tagLabel}>{t('first-run.result.firstGuess')}</span> {t('first-run.result.finishForBetter')}
          </p>
        )}
        <p id="result-headline" className={styles.headline}>
          {headline}
        </p>
        {score && <p className={styles.score}>{t('first-run.result.checkScore', { count: score.wrong, total: score.total })}</p>}
        <p className={styles.start}>{t('first-run.result.start')}</p>
        {/* the one action sits straight under the headline, in view at 1024×640 (UI-SPEC 5.4 short layout) */}
        <div>
          <Button variant="filled" onClick={() => go('/today')}>
            {t('first-run.result.cta')}
          </Button>
        </div>
      </section>

      <div className={styles.pair}>
        <Card aria-labelledby="result-weak">
          <h2 id="result-weak">{t('first-run.result.weakTitle')}</h2>
          {r.weak.length === 0 ? (
            <p className={styles.muted}>{t('first-run.result.weakNone')}</p>
          ) : (
            <ul className={styles.weak}>
              {r.weak.map((w) => (
                <li key={w.chapter} className={styles.weakRow}>
                  <span className={styles.weakName}>{w.name}</span>
                  <span className={styles.bar} aria-hidden="true">
                    <span className={styles.barFill} style={{ width: `${(100 * w.right) / Math.max(1, w.total)}%` }} />
                  </span>
                  <span className={styles.weakCount}>{t('first-run.result.weakRow', { right: w.right, total: w.total })}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card aria-labelledby="result-hours">
          <h2 id="result-hours">{t('first-run.result.hoursTitle')}</h2>
          <p>{t(guess ? 'first-run.result.hoursGuess' : 'first-run.result.hours', { lo: r.hours.lo, hi: r.hours.hi })}</p>
          {/* the one verdict (D-71); "First estimate" on the first day (U-03), with or without a state line */}
          {goalState ? (
            <GoalState kind={goalState} firstEstimate={r.firstEstimate} />
          ) : (
            r.firstEstimate && (
              <p>
                <FirstEstimateTag />
              </p>
            )
          )}
          <p>{goal}</p>
          {earliest && <p className={styles.muted}>{earliest}</p>}
          <GoalReasonLine reason={r.reasonKey} />
          {/* tight or not reachable: no card here (UI-SPEC 5.4), but one text link to the options on Progress (D-51) */}
          {(r.goal.kind === 'tight' || r.goal.kind === 'hard') && !softDate && (
            <p>
              <a href={`#${GOAL_PATH}`} className={styles.options}>
                {t('first-run.result.options')}
              </a>
            </p>
          )}
        </Card>
      </div>

      <div className={styles.fixed}>
        <p>{t('first-run.result.aim')}</p>
        <p>{t('first-run.result.blank')}</p>
        <p className={styles.muted}>{t('first-run.result.estimates')}</p>
      </div>
    </Page>
  );
}
