// Stats (UI-SPEC 5.14, D-72, docs/stories/stats-and-back.md): the second sub-tab of Progress. One card per question a
// learner asks, a number with one plain line under it, every chart with a "Show as a table" table. No pass-% headline:
// the pass chance is "about n of 10 mocks" only (UI-SPEC 9 as amended by D-72). No filled button but the empty state's.
import { useEffect, useRef } from 'react';
import { getStats } from '../../app/stats';
import { PASS_MAX, PASS_MIN } from '../../model/stats';
import type { HowSure, StatsChapter, StatsPlanRow, StatsView } from '../../app/statsView';
import { STATS_TOPICS_PATH, go, useRoute } from '../../app/router';
import { type Key, type Translator, useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ChapterName } from '../shared/ChapterName';
import { ErrorCard } from '../shared/ErrorCard';
import { CrossIcon, TickIcon } from '../shared/Icons';
import { Page } from '../shared/Page';
import { PlanShare } from './Mistakes';
import { ProgressTabs } from './ProgressTabs';
import { ReviewSkeleton, useReviewData } from './reviewShared';
import { reasonText } from './Session';
import { Bars, ChartFrame, ErrorsChart, GuessChart, LineChart, RangeBar, StatsTable } from './StatsCharts';
import styles from './Stats.module.css';
import { stepSize, stepTitle } from './Today';

const SURE: Record<HowSure, Key> = { fair: 'stats.sure.fair', unsure: 'stats.sure.unsure', few: 'stats.sure.few' };
/** A week with fewer answers says little about the share right: "too few", and off the line. */
const WEEK_MIN = 20;

const CARDS: { id: string; title: Key }[] = [
  { id: 'stats-exam', title: 'stats.exam.title' },
  { id: 'stats-practice', title: 'stats.practice.title' },
  { id: 'stats-topics', title: 'stats.topics.title' },
  { id: 'stats-mistakes', title: 'stats.mistakes.title' },
  { id: 'stats-mocks', title: 'stats.mocks.title' },
  { id: 'stats-plan', title: 'stats.plan.title' },
  { id: 'stats-guess', title: 'stats.guess.title' },
  { id: 'stats-blind', title: 'stats.blind.title' },
];

function focusHeading(id: string) {
  const h = document.getElementById(id);
  if (!h) return;
  h.scrollIntoView?.({ block: 'start' });
  h.focus({ preventScroll: true });
}

function StatsCard({ id, title, children }: { id: string; title: Key; children: React.ReactNode }) {
  const { t } = useT();
  return (
    <Card aria-labelledby={id} className={styles.card} data-testid={id}>
      <h2 id={id} tabIndex={-1} className={styles.heading}>
        {t(title)}
      </h2>
      {children}
    </Card>
  );
}

const range = (t: Translator['t'], lo: number, hi: number) => (lo === hi ? String(lo) : t('stats.rangeCell', { lo, hi }));

// ---------- S2 ----------

/** "About n of 10 mocks"; "9 or more" and "1 or fewer" only when the unclamped count is 10 or 0 (D-75, D-76),
 *  never "10" or "0". */
function passLine(t: Translator['t'], p: StatsView['today']): string {
  const { pass: n, passLo: lo, passHi: hi } = p;
  if (p.passTop) return lo >= PASS_MAX ? t('stats.exam.passTopOne') : t('stats.exam.passTop', { lo });
  if (p.passBottom) return hi <= PASS_MIN ? t('stats.exam.passBottomOne') : t('stats.exam.passBottom', { hi });
  return lo === hi ? t('stats.exam.passOne', { n }) : t('stats.exam.pass', { n, lo, hi });
}

function ExamCard({ v }: { v: StatsView }) {
  const { t, fmtDate } = useT();
  const s = v.series;
  const label =
    s.length > 1
      ? t('stats.exam.summary', { count: s.length, from: Math.round(s[0]!.mid), to: Math.round(s[s.length - 1]!.mid) })
      : t('stats.exam.summary', { count: 1, to: v.today.mid });
  return (
    <StatsCard id="stats-exam" title="stats.exam.title">
      {v.firstEstimate && <p className={styles.tag}>{t('stats.exam.first')}</p>}
      <p className={styles.big}>{t('stats.exam.mid', { count: v.today.mid })}</p>
      <p>{t('stats.exam.range', { lo: v.today.lo, hi: v.today.hi })}</p>
      <p data-testid="stats-pass">{passLine(t, v.today)}</p>
      <p className={styles.meta}>{t('stats.exam.luck')}</p>
      {/* the held value of the day (D-71), the same as on Progress and Today */}
      <p className={styles.meta} data-testid="stats-held">{t('stats.exam.held')}</p>
      {v.firstEstimate && <p className={styles.meta}>{t('stats.exam.firstBody', { n: v.firstAnswers })}</p>}
      <ChartFrame
        title={t('stats.exam.chart')}
        legend={
          <ul className={styles.keys}>
            <li>
              <span className={styles.keyLine} aria-hidden="true" />
              {t('stats.exam.keyLine')}
            </li>
            {v.bandSince && (
              <li>
                <span className={styles.keyBand} aria-hidden="true" />
                {t('stats.exam.keyBand')}
              </li>
            )}
            {s.some((p) => p.mockErrors.length) && (
              <li>
                <span className={styles.keyMock} aria-hidden="true" />
                {t('stats.exam.keyMock')}
              </li>
            )}
            <li>
              <span className={styles.keyPass} aria-hidden="true" />
              {t('stats.exam.passMark')}
            </li>
          </ul>
        }
        table={
          <StatsTable
            caption={t('stats.exam.chart')}
            head={[t('stats.col.day'), t('stats.col.expected'), t('stats.col.range'), t('stats.col.mock')]}
            rows={s.map((p) => [
              fmtDate(p.day),
              Math.round(p.mid),
              p.lo === null || p.hi === null ? t('stats.none') : range(t, p.lo, p.hi),
              p.mockErrors.length ? p.mockErrors.join(', ') : t('stats.none'),
            ])}
          />
        }
      >
        <ErrorsChart series={s} label={label} />
      </ChartFrame>
      {v.bandSince && <p className={styles.meta}>{t('stats.exam.since', { date: fmtDate(v.bandSince) })}</p>}
    </StatsCard>
  );
}

// ---------- S3 ----------

function PracticeCard({ v }: { v: StatsView }) {
  const { t, fmtDate } = useT();
  const week = v.weeks[v.weeks.length - 1];
  const shown = v.weeks.map((w) => (w.answered >= WEEK_MIN ? Math.round((10 * w.right) / w.answered) : null));
  const pts = shown.filter((x): x is number => x !== null);
  const first = v.days[0]?.day ?? '';
  const last = v.days[v.days.length - 1]?.day ?? '';
  return (
    <StatsCard id="stats-practice" title="stats.practice.title">
      {/* m-10: counted from the first answer day; a study day is one with 1 minute of study or more (STUDY_DAY_MS) */}
      <p>{v.studyDays28 ? t('stats.practice.days', { days: v.studyDays28, total: v.days.length, minutes: v.medianMinutes }) : t('stats.practice.daysNone')}</p>
      <ChartFrame
        title={t('stats.practice.chart')}
        table={
          <StatsTable
            caption={t('stats.practice.chart')}
            head={[t('stats.col.day'), t('stats.col.answers'), t('stats.col.minutes'), t('stats.col.right')]}
            rows={v.days.map((d) => [fmtDate(d.day), d.answers, d.minutes, d.answered ? t('stats.rightOf', { right: d.right, total: d.answered }) : t('stats.none')])}
          />
        }
      >
        <Bars
          values={v.days.map((d) => d.answers)}
          labels={[fmtDate(first), fmtDate(last)]}
          label={t('stats.practice.summary', { days: v.studyDays28, total: v.days.length, max: Math.max(0, ...v.days.map((d) => d.answers)) })}
          testId="chart-days"
        />
      </ChartFrame>
      {week && <p>{t('stats.practice.week', { right: week.right, total: week.answered })}</p>}
      {pts.length > 0 && (
        <>
          <ChartFrame
            title={t('stats.practice.weeks')}
            table={
              <StatsTable
                caption={t('stats.practice.weeks')}
                head={[t('stats.col.week'), t('stats.col.answers'), t('stats.col.of10')]}
                rows={v.weeks.map((w, i) => [fmtDate(w.start), w.answered, shown[i] ?? t('stats.practice.tooFew')])}
              />
            }
          >
            <LineChart
              values={shown}
              top={10}
              labels={[fmtDate(v.weeks[0]!.start), fmtDate(week!.start)]}
              label={t('stats.practice.weeksSummary', { count: pts.length, from: pts[0]!, to: pts[pts.length - 1]! })}
              testId="chart-weeks"
            />
          </ChartFrame>
          <p className={styles.meta} data-testid="practice-honest">
            {t('stats.practice.honest')}
          </p>
        </>
      )}
    </StatsCard>
  );
}

// ---------- S4 ----------

function TopicRow({ c }: { c: StatsChapter }) {
  const { t } = useT();
  const few = c.sure === 'few';
  return (
    <li className={styles.topic}>
      <div className={styles.topicLine}>
        <span className={styles.topicName}>
          <ChapterName name={c.name} />
        </span>
        <span className={styles.meta}>
          {t('review.topics.weight', { count: c.weight })}
          {' · '}
          {t(SURE[c.sure])}
        </span>
      </div>
      <RangeBar lo={c.of10.lo} mid={c.of10.mid} hi={c.of10.hi} few={few} />
      {!few && <p className={styles.meta}>{c.of10.lo === c.of10.hi ? t('stats.topics.lineOne', { mid: c.of10.mid }) : t('stats.topics.line', { lo: c.of10.lo, hi: c.of10.hi })}</p>}
      {(c.rules.length > 0 || c.fewRules > 0) && (
        <details className={styles.details}>
          <summary className={styles.summary}>{t('stats.topics.rules')}</summary>
          <ul className={styles.rules}>
            {c.rules.map((r) => (
              <li key={r.key} className={styles.rule}>
                <span className={styles.topicLine}>
                  {r.name ? <span lang="it">{r.name}</span> : <ChapterName name={c.name} />}
                  <span className={styles.meta}>
                    {t('stats.answers', { count: r.answers })}
                    {' · '}
                    {t(SURE[r.sure])}
                  </span>
                </span>
                <RangeBar lo={r.of10.lo} mid={r.of10.mid} hi={r.of10.hi} few={r.sure === 'few'} />
                {r.sure !== 'few' && (
                  <span className={styles.meta}>{r.of10.lo === r.of10.hi ? t('stats.topics.lineOne', { mid: r.of10.mid }) : t('stats.topics.line', { lo: r.of10.lo, hi: r.of10.hi })}</span>
                )}
              </li>
            ))}
          </ul>
          {c.fewRules > 0 && <p className={styles.meta}>{t('stats.topics.fewRules', { count: c.fewRules })}</p>}
        </details>
      )}
    </li>
  );
}

function TopicsCard({ v }: { v: StatsView }) {
  const { t } = useT();
  const atTopics = useRoute().path === STATS_TOPICS_PATH;
  useEffect(() => {
    if (atTopics) focusHeading('stats-topics');
  }, [atTopics]);
  const cell = (r: { of10: { lo: number; mid: number; hi: number }; sure: HowSure }) => (r.sure === 'few' ? t('stats.none') : String(r.of10.mid));
  const rows = v.chapters.flatMap((c) => [
    [<ChapterName name={c.name} />, t('stats.none'), cell(c), c.sure === 'few' ? t('stats.none') : range(t, c.of10.lo, c.of10.hi), t(SURE[c.sure]), c.answers],
    ...c.rules.map((r) => [<ChapterName name={c.name} />, r.name ? <span lang="it">{r.name}</span> : <ChapterName name={c.name} />, cell(r), r.sure === 'few' ? t('stats.none') : range(t, r.of10.lo, r.of10.hi), t(SURE[r.sure]), r.answers]),
  ]);
  return (
    <StatsCard id="stats-topics" title="stats.topics.title">
      <p className={styles.meta}>{t('stats.topics.lead')}</p>
      <ul className={styles.topics} data-testid="stats-chapters">
        {v.chapters.map((c) => (
          <TopicRow key={c.chapter} c={c} />
        ))}
      </ul>
      {/* its own caption: the table region must not share the card's name (m-19) */}
      <StatsTable
        caption={t('stats.topics.tableCaption')}
        head={[t('stats.col.topic'), t('stats.col.rule'), t('stats.col.likely'), t('stats.col.range'), t('stats.col.sure'), t('stats.col.answers')]}
        rows={rows}
      />
    </StatsCard>
  );
}

// ---------- S5 ----------

function MistakesCard({ v }: { v: StatsView }) {
  const { t, fmtDate } = useT();
  const m = v.mistakes;
  const days = m.days;
  const labels = days.map((d, k) => (k === 0 ? t('stats.mistakes.today') : fmtDate(d).split(' ')[0]!));
  const os = m.openSeries;
  return (
    <StatsCard id="stats-mistakes" title="stats.mistakes.title">
      {m.open === 0 && <p>{t('stats.mistakes.none')}</p>}
      {(m.open > 0 || m.closed > 0) && <p>{t('stats.mistakes.counts', { open: m.open, closed: m.closed })}</p>}
      {m.open > 0 && <p>{t('stats.mistakes.due', { today: m.dueToday, week: m.week })}</p>}
      {/* M-07: the same number as Today; what is due beyond it is optional */}
      {m.dueToday > m.planned && <PlanShare planned={m.planned} />}
      {m.open > 0 && (
        <ChartFrame
          title={t('stats.mistakes.chart')}
          table={<StatsTable caption={t('stats.mistakes.chart')} head={[t('stats.col.day'), t('stats.col.due')]} rows={days.map((d, k) => [fmtDate(d), m.dueNext7[k] ?? 0])} />}
        >
          <Bars values={m.dueNext7} labels={labels} counts label={t('stats.mistakes.summary', { total: m.dueToday + m.week, today: m.dueToday })} testId="chart-due" />
        </ChartFrame>
      )}
      {os.length >= 3 && (
        <ChartFrame
          title={t('stats.mistakes.openChart')}
          table={<StatsTable caption={t('stats.mistakes.openChart')} head={[t('stats.col.day'), t('stats.mistakes.title')]} rows={os.map((p) => [fmtDate(p.day), p.open])} />}
        >
          <LineChart
            values={os.map((p) => p.open)}
            top={10}
            labels={[fmtDate(os[0]!.day), fmtDate(os[os.length - 1]!.day)]}
            label={t('stats.mistakes.openSummary', { from: os[0]!.open, to: os[os.length - 1]!.open, count: os.length })}
            testId="chart-open"
          />
        </ChartFrame>
      )}
      <p>
        <a href="#/mistakes" className={styles.link}>
          {t('stats.mistakes.go')}
        </a>
      </p>
    </StatsCard>
  );
}

// ---------- S6 ----------

function MocksCard({ v }: { v: StatsView }) {
  const { t, fmtDate } = useT();
  return (
    <StatsCard id="stats-mocks" title="stats.mocks.title">
      {v.mocks.length === 0 ? (
        <p className={styles.meta}>{t('review.chart.empty')}</p>
      ) : (
        <>
          <p>{t('stats.mocks.passed', { pass: v.mocksPassed5, count: v.mocksLast5 })}</p>
          <ul className={styles.mocks} data-testid="stats-mocks-list">
            {v.mocks.slice(0, 10).map((m) => {
              const ok = m.errors <= 3;
              return (
                <li key={m.id} className={styles.mockRow}>
                  <span className={styles.mockIcon} aria-hidden="true">
                    {ok ? <TickIcon size={16} /> : <CrossIcon size={16} />}
                  </span>
                  <span>
                    <span className={styles.topicName}>{fmtDate(m.day)}</span>
                    {' · '}
                    {t('stats.mocks.errors', { count: m.errors })}
                    {' · '}
                    {ok ? t('review.chart.passed') : t('review.chart.failed')}
                    {m.expected !== null && <span className={styles.metaBlock}>{t('stats.mocks.expected', { mid: m.expected })}</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </StatsCard>
  );
}

// ---------- S7 ----------

function sawLine(t: Translator['t'], r: StatsPlanRow): string | null {
  switch (r.reason) {
    case 'shareTop':
    case 'shareRank':
    case 'share':
      return r.weight !== null && r.miss !== null ? t('stats.plan.share', { count: r.weight, miss: r.miss }) : null;
    case 'due':
      return r.dueCount !== null ? t('stats.plan.due', { count: r.dueCount }) : null;
    case 'explore':
      return r.answersHere === null ? null : r.answersHere === 0 ? t('stats.plan.exploreNone') : t('stats.plan.explore', { count: r.answersHere });
    case 'mock':
      return r.daysSinceMock === null ? t('stats.plan.mockNone') : r.daysSinceMock === 0 ? t('stats.plan.mockToday') : t('stats.plan.mock', { count: r.daysSinceMock });
    case 'repeat':
      return r.repeatK !== null ? t('stats.plan.repeat', { k: r.repeatK }) : null;
    default:
      return null;
  }
}

function PlanCard({ v }: { v: StatsView }) {
  const { t } = useT();
  const next = v.plan.find((r) => r.step.state !== 'done');
  return (
    <StatsCard id="stats-plan" title="stats.plan.title">
      <p className={styles.meta}>{t('stats.plan.lead', { minutes: v.minutes })}</p>
      {v.planDone || v.plan.length === 0 ? (
        <p>{t('stats.plan.done')}</p>
      ) : (
        <ol className={styles.plan} data-testid="stats-plan-steps">
          {v.plan.map((r) => {
            const state = r.step.state === 'done' ? t('route.done') : r === next ? t('stats.plan.next') : t('route.later');
            const saw = sawLine(t, r);
            return (
              <li key={r.step.id} className={styles.planRow}>
                <span className={styles.topicName}>{stepTitle(t, r.step)}</span>
                <span className={styles.meta}>
                  {state}
                  {' · '}
                  {stepSize(t, r.step)}
                </span>
                <span>{reasonText(t, r.reason, r.step.topic, r.step.weight)}</span>
                {saw && <span className={styles.meta}>{saw}</span>}
              </li>
            );
          })}
        </ol>
      )}
      <p>
        <a href="#/settings" className={styles.link}>
          {t('stats.plan.settings')}
        </a>
      </p>
    </StatsCard>
  );
}

// ---------- S8 ----------

function GuessCard({ v }: { v: StatsView }) {
  const { t } = useT();
  const c = v.calibration;
  const groupName = (g: number) => (g <= 4 ? t('stats.guess.under') : t('stats.guess.group', { p: g }));
  return (
    <StatsCard id="stats-guess" title="stats.guess.title">
      <p className={styles.meta}>{t('stats.guess.lead')}</p>
      {!c ? (
        <>
          <p>{t('stats.guess.gate', { n: v.answers })}</p>
          <div
            className={styles.gate}
            role="progressbar"
            aria-label={t('stats.guess.gateBar')}
            aria-valuemin={0}
            aria-valuemax={v.calibrationGate}
            aria-valuenow={Math.min(v.answers, v.calibrationGate)}
          >
            <span className={styles.gateFill} style={{ width: `${Math.min(100, (100 * v.answers) / v.calibrationGate)}%` }} />
          </div>
        </>
      ) : c.bins.length === 0 ? (
        <p>{t('stats.guess.noGroups')}</p>
      ) : (
        <>
          <ul className={styles.guessRows}>
            {c.bins.map((b) => (
              <li key={b.group}>
                <span className={styles.topicName}>{groupName(b.group)}</span>
                {': '}
                {t('stats.guess.expected', { p: b.expected })}
                {' · '}
                {t('stats.guess.actual', { a: b.actual })}
                {' · '}
                {t('stats.answers', { count: b.n })}
              </li>
            ))}
          </ul>
          <ChartFrame
            title={t('stats.guess.title')}
            legend={
              <ul className={styles.keys}>
                <li>
                  <span className={styles.keyPass} aria-hidden="true" />
                  {t('stats.guess.diagonal')}
                </li>
                <li>
                  <span className={styles.keyDot} aria-hidden="true" />
                  {t('stats.guess.dot')}
                </li>
              </ul>
            }
            table={
              <StatsTable
                caption={t('stats.guess.tableCaption')}
                head={[t('stats.col.guess'), t('stats.col.expected10'), t('stats.col.of10'), t('stats.col.answers')]}
                rows={c.bins.map((b) => [groupName(b.group), b.expected, b.actual, b.n])}
              />
            }
          >
            <GuessChart bins={c.bins} label={t('stats.guess.summary', { count: c.bins.length })} axisX={t('stats.guess.axisX')} axisY={t('stats.guess.axisY')} />
          </ChartFrame>
          {c.verdict && (
            <p className={styles.verdict} data-testid="guess-verdict">
              {t(c.verdict === 'match' ? 'stats.guess.match' : c.verdict === 'hopeful' ? 'stats.guess.hopeful' : 'stats.guess.careful')}
            </p>
          )}
        </>
      )}
    </StatsCard>
  );
}

// ---------- S9 ----------

function BlindCard() {
  const { t } = useT();
  return (
    <StatsCard id="stats-blind" title="stats.blind.title">
      <ul className={styles.bullets}>
        <li>{t('stats.blind.nerves')}</li>
        <li>{t('stats.blind.outside')}</li>
        <li>{t('stats.blind.device')}</li>
      </ul>
    </StatsCard>
  );
}

// ---------- screen ----------

function Contents() {
  const { t } = useT();
  const list = useRef<HTMLElement>(null);
  return (
    <nav ref={list} className={styles.contents} aria-label={t('stats.contents')}>
      <ul>
        {CARDS.map((c) => (
          <li key={c.id}>
            <button type="button" className={styles.jump} onClick={() => focusHeading(c.id)}>
              {t(c.title)}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function Stats() {
  const { t } = useT();
  const [load, retry] = useReviewData(getStats);
  return (
    <Page title="screen.stats">
      <ProgressTabs current="stats" />
      {load.state === 'loading' && <ReviewSkeleton rows={4} />}
      {load.state === 'error' && <ErrorCard message={t('stats.error')} safe actionLabel={t('common.tryAgain')} onAction={retry} details={load.detail} />}
      {load.state === 'ready' && !load.data.ready && (
        <Card data-testid="stats-start">
          <p>{t('stats.start', { n: load.data.checkAnswers })}</p>
          <div>
            <Button variant="filled" onClick={() => go('/check')}>
              {t('stats.startAction')}
            </Button>
          </div>
        </Card>
      )}
      {load.state === 'ready' && load.data.ready && (
        <>
          <p className={styles.lead}>{t('stats.lead')}</p>
          <Contents />
          <ExamCard v={load.data} />
          <PracticeCard v={load.data} />
          <TopicsCard v={load.data} />
          <MistakesCard v={load.data} />
          <MocksCard v={load.data} />
          <PlanCard v={load.data} />
          <GuessCard v={load.data} />
          <BlindCard />
        </>
      )}
    </Page>
  );
}
