// Progress (UI-SPEC 5.10, 5.11): (1) the road with six stops, the current one marked with a tick-and-label cue;
// (2) goal status, one sentence that always tells the truth, with the goal card when tight or not reachable (D-49);
// (3) mock chart, errors per handed-in mock against a line at 3; (4) topic bars, weakest first.
// One filled button: "Go to today's plan". No pass-% headline anywhere.
import { api, chaptersWithRules, getGoalStatus, type GoalStatus, type MileCheck, type ProgressView, type RuleName } from '../../app/api';
import { useEffect, useRef } from 'react';
import { GOAL_PATH, STATS_TOPICS_PATH, go, pathOf, useRoute } from '../../app/router';
import { type Key, useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ChapterName } from '../shared/ChapterName';
import { ErrorCard } from '../shared/ErrorCard';
import { CrossIcon, TickIcon } from '../shared/Icons';
import { GoalReasonLine, GoalState, type GoalStateKind } from '../shared/GoalState';
import { Page } from '../shared/Page';
import { dateSentence, GoalCard, GoalMovedNote, useGoalMove } from './GoalCard';
import styles from './Progress.module.css';
import shared from './Review.module.css';
import { ReviewSkeleton, useReviewData } from './reviewShared';
import { ProgressTabs } from './ProgressTabs';

/** Stop names and the one line on what moves each forward (D-20 names). */
const STOPS: Record<string, { name: Key; move: Key }> = {
  M0: { name: 'review.stop.check', move: 'review.move.check' },
  M1: { name: 'review.stop.trap', move: 'review.move.trap' },
  M2: { name: 'review.stop.topics', move: 'review.move.topics' },
  M3: { name: 'review.stop.mistakes', move: 'review.move.mistakes' },
  M4: { name: 'review.stop.mockReady', move: 'review.move.mockReady' },
  M5: { name: 'review.stop.book', move: 'review.move.book' },
};

/** Mocks drawn on the chart (the newest); the table lists the same ones. */
export const CHART_MAX = 15;
const PASS_LINE = 3;

interface Data {
  progress: ProgressView;
  goal: GoalStatus;
  rules: Set<number>;
}

async function loadAll(): Promise<Data> {
  const [progress, goal, rules] = await Promise.all([api.getProgress(), getGoalStatus(), chaptersWithRules()]);
  return { progress, goal, rules };
}

// ---------- (1) road ----------

/** One sentence per milestone condition (ruling #24). */
const CHECKS: Record<MileCheck['key'], Key> = {
  checkAnswers: 'review.check.checkAnswers',
  trapAnswers: 'review.check.trapAnswers',
  trapRate: 'review.check.trapRate',
  mockAnswers: 'review.check.mockAnswers',
  mockChanges: 'review.check.mockChanges',
  topicsOk: 'review.check.topicsOk',
  openMistakes: 'review.check.openMistakes',
  expected: 'review.check.expected',
  mocksTaken: 'review.check.mocksTaken',
  mocksGood: 'review.check.mocksGood',
  mocksMean: 'review.check.mocksMean',
  mocksTime: 'review.check.mocksTime',
  bookGood: 'review.check.bookGood',
  bookDays: 'review.check.bookDays',
  bookFresh: 'review.check.bookFresh',
  bookWorst: 'review.check.bookWorst',
  bookExpected: 'review.check.bookExpected',
  bookExpectedHi: 'review.check.bookExpectedHi',
};


/** The current stop's conditions with the learner's own numbers (ruling #24): a bar with its value, then one line per
 *  condition with a tick or a cross and the words "done" / "not yet" for screen readers. */
function StopChecks({ stop, name, repeated }: { stop: ProgressView['stops'][number]; name: string; repeated: RuleName[] }) {
  const { t } = useT();
  const pct = Math.round(stop.progress * 100);
  // the trap-word condition reads as progress towards a share right, not as an allowance of errors (m-11): the
  // facade gives errors in 100 and the most allowed, the line says right in 100 and the least wanted
  const line = (c: MileCheck) =>
    c.key === 'trapRate' ? t(CHECKS[c.key], { have: 100 - c.have, need: 100 - c.need }) : t(CHECKS[c.key], { have: c.have, need: c.need });
  return (
    <div className={styles.checks} data-testid="stop-checks">
      <div
        className={`${styles.track} ${styles.stopTrack}`}
        role="progressbar"
        aria-label={t('review.check.bar', { stop: name })}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
      >
        <span className={styles.fill} style={{ width: `${pct}%` }} />
      </div>
      {stop.checks.length > 0 && (
        <ul className={styles.checkList}>
          {stop.checks.map((c) => (
            <li key={c.key} className={c.ok ? styles.checkOk : styles.checkTodo}>
              <span className={styles.checkIcon} aria-hidden="true">
                {c.ok ? <TickIcon size={14} /> : <CrossIcon size={14} />}
              </span>
              <span>
                {line(c)}
                <span className="sr-only">{` (${c.ok ? t('review.check.ok') : t('review.check.todo')})`}</span>
                {/* its goal follows the learner's own errors on other statements, so say once that it moves (m-11) */}
                {c.key === 'trapRate' && <span data-testid="trap-rate-note">{` ${t('review.check.trapRateNote')}`}</span>}
              </span>
            </li>
          ))}
        </ul>
      )}
      {/* ruling #9: a rule missed in 2 of the last 5 mocks is advice on "Book the exam", never a condition */}
      {stop.id === 'M5' && repeated.length > 0 && (
        <p className={styles.advice} data-testid="book-advice">
          {t('review.check.repeated', { count: repeated.length })}{' '}
          {repeated.slice(0, 3).map((r, k) => (
            <span key={r.key}>
              {k > 0 && ', '}
              {r.name ? <span lang="it">{r.name}</span> : <ChapterName name={r.topic} />}
            </span>
          ))}
          .
        </p>
      )}
    </div>
  );
}

function Road({ stops, repeated = [] }: { stops: ProgressView['stops']; repeated?: RuleName[] }) {
  const { t } = useT();
  const now = stops.find((s) => s.state === 'now');
  const bookReached = stops.some((s) => s.id === 'M5' && s.state !== 'later');
  return (
    <section className={styles.section} aria-labelledby="progress-road">
      <h2 id="progress-road">{t('review.road.title')}</h2>
      <ol className={styles.road}>
        {stops.map((s) => {
          const names = STOPS[s.id];
          if (!names) return null;
          return (
            <li key={s.id} className={`${styles.stop} ${styles[s.state]}`} aria-current={s.state === 'now' ? 'step' : undefined}>
              <span className={styles.marker} aria-hidden="true">
                {s.state === 'done' && <TickIcon size={14} />}
              </span>
              <span className={styles.stopName}>{t(names.name)}</span>
              <span className={s.state === 'now' ? styles.here : 'sr-only'}>
                {s.state === 'done' ? t('review.road.reached') : s.state === 'now' ? t('review.road.here') : t('review.road.ahead')}
              </span>
              {/* the booking rule under its stop until the learner gets there (then "Next:" says it); the short
                  layout's horizontal road has no room, so there it follows "Go to today's plan" (BookRule) */}
              {s.id === 'M5' && s.state === 'later' && (
                <span className={styles.stopRule} data-testid="book-rule">
                  {t('review.road.bookRule')}
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {now && STOPS[now.id] ? (
        <>
          <p className={styles.move}>{t(STOPS[now.id]!.move)}</p>
          {/* trap words are met in practice, not on this page: the move line says where, and links there */}
          {now.id === 'M1' && (
            <p className={styles.where} data-testid="trap-where">
              <a href="#/practice" className={styles.inline}>
                {t('review.move.trapLink')}
              </a>
            </p>
          )}
          <StopChecks stop={now} name={t(STOPS[now.id]!.name)} repeated={repeated} />
        </>
      ) : (
        <p className={styles.move}>{t('review.road.allDone')}</p>
      )}
      {bookReached && <p className={styles.safe}>{t('review.safe')}</p>}
    </section>
  );
}

/** The short layout's place for the booking rule: under "Go to today's plan" (the road is horizontal there). */
function BookRule({ stops }: { stops: ProgressView['stops'] }) {
  const { t } = useT();
  if (!stops.some((s) => s.id === 'M5' && s.state === 'later')) return null;
  return <p className={styles.bookRuleShort}>{t('review.road.bookRule')}</p>;
}

// ---------- (2) goal status and warning (5.11) ----------

/** The last handed-in mock had more errors than the exam allows (3). */
function lastMockFailed(mocks: ProgressView['mocks']): boolean {
  const last = mocks[mocks.length - 1];
  return last !== undefined && last.errors > PASS_LINE;
}

function GoalBlock({ goal, mockFailed }: { goal: GoalStatus; mockFailed: boolean }) {
  const { t, fmtDate } = useT();
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useGoalMove();
  const atGoal = useRoute().path === GOAL_PATH;
  useEffect(() => {
    if (!atGoal || !heading.current) return;
    heading.current.scrollIntoView?.({ block: 'start' });
    heading.current.focus({ preventScroll: true });
  }, [atGoal]);

  let line: string;
  switch (goal.kind) {
    case 'ready':
      line = t('review.goal.ready');
      break;
    case 'past':
      line = t('review.goal.past');
      break;
    case 'onTrack':
    case 'tight':
    case 'behind':
      line = dateSentence(t, fmtDate, goal) ?? '';
      break;
    case 'noDate':
      // the window ends on the first day that passes the on-track test (D-50); before 5 study days "could be"
      line =
        goal.lo && goal.hi
          ? goal.startsToday || goal.lo === goal.hi
            ? t(goal.firstGuess ? 'review.goal.noDateByGuess' : 'review.goal.noDateBy', { hi: fmtDate(goal.hi) })
            : goal.firstGuess
              ? // the booking date first, then the earliest day (fix-2 copy, same as on Result)
                `${t('review.goal.noDateGuess', { minutes: goal.minutes, hi: fmtDate(goal.hi) })} ${t('review.goal.noDateGuessEarliest', { lo: fmtDate(goal.lo) })}`
              : t('review.goal.noDate', { lo: fmtDate(goal.lo), hi: fmtDate(goal.hi) })
          : t('review.goal.noDateYet');
      break;
  }
  const pace = goal.studied !== null ? <p>{t('review.goal.pace', { planned: goal.minutes, actual: goal.studied })}</p> : null;
  // a ready date next to a failed mock reads as a promise: say the mock comes first (D-52)
  const mockLine =
    mockFailed && (goal.kind === 'onTrack' || goal.kind === 'noDate') ? <p data-testid="goal-mock-failed">{t('review.goal.mockFailed')}</p> : null;
  const notOnTrack = goal.kind === 'tight' || goal.kind === 'behind';
  // the one verdict with its "First estimate" tag (D-71); the reason line says why the date is wide or far
  const state = goal.kind === 'onTrack' || notOnTrack ? <GoalState kind={goal.kind as GoalStateKind} firstEstimate={goal.firstEstimate} /> : null;

  return (
    <section className={styles.section} aria-labelledby="progress-goal">
      <h2 id="progress-goal" ref={heading} tabIndex={-1}>
        {t('review.goal.title')}
      </h2>
      {moved ? (
        // a date just moved from the card: the note with Undo in the card's place (M-01)
        <GoalMovedNote move={moved} />
      ) : goal.kind === 'past' ? (
        <Card tone="check" as="div" className={styles.warning}>
          <p className={styles.goalLine}>{line}</p>
          {pace}
          <div className={shared.actions}>
            <Button variant="outlined" onClick={() => go('/settings')}>
              {t('review.goal.setDate')}
            </Button>
          </div>
        </Card>
      ) : notOnTrack && !goal.kept ? (
        <GoalCard goal={goal as GoalStatus & { kind: 'tight' | 'behind' }} t={t} fmtDate={fmtDate} extra={
            <>
              {pace}
            </>
          }
        />
      ) : (
        <>
          {state}
          <p className={styles.goalLine}>{line}</p>
          <GoalReasonLine reason={goal.reasonKey} />
          {mockLine}
          {pace}
          {/* after "Keep my plan" the line keeps its state; the options stay one tap away in Settings */}
          {notOnTrack && (
            <p>
              <a href="#/settings" className={styles.change}>
                {t('review.goal.change')}
              </a>
            </p>
          )}
        </>
      )}
    </section>
  );
}

// ---------- (3) mock chart ----------

const W = 600;
const H = 140;
const PAD = { top: 18, right: 12, bottom: 12, left: 28 };
/** The scale stops here; a taller bar is clipped and carries its number (one 27-error mock must not dwarf the rest). */
const SCALE_MAX = 12;

function MockChart({ mocks }: { mocks: ProgressView['mocks'] }) {
  const { t, fmtDate } = useT();
  const shown = mocks.slice(-CHART_MAX);
  if (shown.length === 0) {
    return (
      <section className={styles.section} aria-labelledby="progress-mocks">
        <h2 id="progress-mocks">{t('review.chart.title')}</h2>
        <div className={styles.chartEmpty}>
          <p>{t('review.chart.empty')}</p>
        </div>
      </section>
    );
  }
  const top = Math.min(SCALE_MAX, Math.max(6, ...shown.map((m) => m.errors + 1)));
  const plotW = W - PAD.left - PAD.right;
  const plotH = H - PAD.top - PAD.bottom;
  const y = (v: number) => PAD.top + plotH - (v / top) * plotH;
  const slot = plotW / Math.max(shown.length, 6);
  const barW = Math.min(28, slot * 0.6);
  const last = shown[shown.length - 1]!;
  return (
    <section className={styles.section} aria-labelledby="progress-mocks">
      <h2 id="progress-mocks">{t('review.chart.title')}</h2>
      <figure className={styles.chart}>
        <svg viewBox={`0 0 ${W} ${H}`} className={styles.svg} aria-hidden="true" focusable="false">
          <line className={styles.axis} x1={PAD.left} x2={W - PAD.right} y1={y(0)} y2={y(0)} />
          <text className={styles.tick} x={PAD.left - 8} y={y(0) + 4} textAnchor="end">
            {0}
          </text>
          {shown.map((m, i) => {
            const x = PAD.left + slot * i + (slot - barW) / 2;
            const clipped = m.errors > top;
            const h = Math.max(2, y(0) - y(Math.min(m.errors, top)));
            return (
              <g key={m.id}>
                <title>{t('review.chart.bar', { date: fmtDate(m.day), count: m.errors })}</title>
                <rect className={m.errors > PASS_LINE ? styles.barOver : styles.bar} x={x} y={y(0) - h} width={barW} height={h} rx={4} />
                {clipped && i !== shown.length - 1 && (
                  <text className={styles.onBar} x={x + barW / 2} y={y(top) + 14} textAnchor="middle">
                    {m.errors}
                  </text>
                )}
              </g>
            );
          })}
          <line className={styles.passLine} x1={PAD.left} x2={W - PAD.right} y1={y(PASS_LINE)} y2={y(PASS_LINE)} />
          <text className={styles.tick} x={PAD.left - 8} y={y(PASS_LINE) + 4} textAnchor="end">
            {PASS_LINE}
          </text>
          {last.errors > top ? (
            <text className={styles.onBar} x={PAD.left + slot * (shown.length - 1) + slot / 2} y={y(top) + 14} textAnchor="middle">
              {last.errors}
            </text>
          ) : (
            <text className={styles.tick} x={PAD.left + slot * (shown.length - 1) + slot / 2} y={y(last.errors) - 6} textAnchor="middle">
              {last.errors}
            </text>
          )}
        </svg>
        <figcaption className={styles.caption}>
          <span className={styles.key} aria-hidden="true" />
          {t('review.chart.line')}
        </figcaption>
        {/* WCAG 1.4.10: a table ignores width and overflow, so the clip sits on a block around it (320px reflow) */}
        <div className="sr-only">
          <table>
            <caption>{t('review.chart.summary', { count: shown.length })}</caption>
            <thead>
              <tr>
                <th scope="col">{t('review.chart.colDate')}</th>
                <th scope="col">{t('review.chart.colErrors')}</th>
                <th scope="col">{t('review.chart.colResult')}</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((m) => (
                <tr key={m.id}>
                  <td>{fmtDate(m.day)}</td>
                  <td>{m.errors}</td>
                  <td>{m.errors <= PASS_LINE ? t('review.chart.passed') : t('review.chart.failed')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </figure>
    </section>
  );
}

// ---------- (4) topic bars ----------

/** Fewer answers than this and a topic's bar says nothing yet (as Result needs 3 before judging a chapter). */
const FEW = 3;

/** The topic whose "Rules for this topic" was opened from here: back on Progress ("Close" or "Done"), focus returns
 *  to its row, not to the page heading. */
let openedRules: number | null = null;

function TopicBars({ topics, rules }: { topics: ProgressView['topics']; rules: Set<number> }) {
  const { t } = useT();
  const list = useRef<HTMLElement>(null);
  useEffect(() => {
    if (openedRules === null) return;
    const row = list.current?.querySelector<HTMLButtonElement>(`button[data-chapter="${openedRules}"]`);
    openedRules = null;
    if (!row) return;
    row.focus({ preventScroll: true });
    row.scrollIntoView?.({ block: 'center' });
  }, []);
  // topics with 3 or more answers weakest first (the facade order), then one group under its own heading for the
  // topics with too few answers to judge, the practised ones first, so "weakest first" holds for what is listed
  const judged = topics.filter((x) => x.total >= FEW);
  const early = [...topics.filter((x) => x.total > 0 && x.total < FEW), ...topics.filter((x) => x.total === 0)];
  const row = (x: ProgressView['topics'][number]) => {
    const score = x.total > 0 ? t('review.topics.right', { count: x.right, total: x.total }) : t('review.topics.none');
    // under 3 answers the bar is drawn empty and dashed: one right answer is not a mastered topic (PRD priority 1)
    const few = x.total < FEW;
    // one compact row (UI-SPEC 5.10): name and score on one line, a thin bar under them
    const body = (
      <>
        <span className={styles.topicLine}>
          <span className={styles.topicName}>
            <ChapterName name={x.name} />
          </span>
          <span className={styles.topicMeta}>
            {score}
            {' · '}
            {t('review.topics.weight', { count: x.weight })}
          </span>
        </span>
        <span className={few ? `${styles.track} ${styles.few}` : styles.track} aria-hidden="true">
          {!few && <span className={styles.fill} style={{ width: `${Math.round((x.right / x.total) * 100)}%` }} />}
        </span>
      </>
    );
    return (
      <li key={x.chapter}>
        {rules.has(x.chapter) ? (
          <button
            type="button"
            className={`${styles.topic} ${styles.topicButton}`}
            data-chapter={x.chapter}
            onClick={() => {
              openedRules = x.chapter;
              go(pathOf('revision', { chapter: x.chapter }));
            }}
          >
            {body}
            <span className="sr-only">{t('review.topics.open')}</span>
            <span className={styles.chevron} aria-hidden="true">
              ›
            </span>
          </button>
        ) : (
          <div className={styles.topic}>{body}</div>
        )}
      </li>
    );
  };
  return (
    <section ref={list} className={styles.section} aria-labelledby="progress-topics">
      <h2 id="progress-topics">{t('review.topics.title')}</h2>
      <p className={styles.rank}>{t('review.topics.rankNote')}</p>
      {judged.length > 0 && (
        <ul className={styles.topics} data-testid="topics-judged">
          {judged.map(row)}
        </ul>
      )}
      {early.length > 0 && (
        <>
          <h3 id="progress-topics-few" className={styles.groupTitle}>
            {t('review.topics.few')}
          </h3>
          <ul className={styles.topics} aria-labelledby="progress-topics-few" data-testid="topics-few">
            {early.map(row)}
          </ul>
        </>
      )}
      {/* D-72: how the app works these out, on the Stats sub-tab */}
      <p>
        <a href={`#${STATS_TOPICS_PATH}`} className={styles.change}>
          {t('review.topics.statsLink')}
        </a>
      </p>
    </section>
  );
}

// ---------- screen ----------

export function Progress() {
  const { t } = useT();
  const [load, retry] = useReviewData(loadAll);
  return (
    <Page title="screen.progress">
      <ProgressTabs current="progress" />
      {load.state === 'loading' && <ReviewSkeleton rows={4} />}
      {load.state === 'error' && (
        <ErrorCard message={t('review.loadError')} safe actionLabel={t('common.tryAgain')} onAction={retry} details={load.detail} />
      )}
      {load.state === 'ready' && (
        <>
          <Road stops={load.data.progress.stops} repeated={load.data.progress.repeated} />
          {/* the one filled action sits right under "Next:", in view with or without the goal warning */}
          <div className={shared.actions}>
            <Button variant="filled" onClick={() => go('/today')}>
              {t('review.today')}
            </Button>
          </div>
          <BookRule stops={load.data.progress.stops} />
          <GoalBlock goal={load.data.goal} mockFailed={lastMockFailed(load.data.progress.mocks)} />
          <MockChart mocks={load.data.progress.mocks} />
          <TopicBars topics={load.data.progress.topics} rules={load.data.rules} />
        </>
      )}
    </Page>
  );
}
