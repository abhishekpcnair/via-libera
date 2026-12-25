// UI-SPEC 5.8 Debrief for a handed-in mock: verdict in words (icon + word + colour), the exam terms once (IT),
// the fixed "aim for 2" line, the wrong and blank statements with the right answer and Why folded,
// one line on the weakest topic, and one next step.
import { forwardRef, useEffect, useRef, useState } from 'react';
import { api, errorReviewOn, getMockDebrief, startErrorReview, startMockReview, type MockDebriefView } from '../../app/api';
import { go } from '../../app/router';
import { useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { ChapterName } from '../shared/ChapterName';
import { ErrorCard } from '../shared/ErrorCard';
import { CrossIcon, TickIcon } from '../shared/Icons';
import { Lightbox } from '../shared/Lightbox';
import { Page } from '../shared/Page';
import { Statement } from '../shared/Statement';
import { WhyLine } from '../shared/WhyLine';
import { FROM_PLAN_KEY, TIME_UP_KEY } from './Mock';
import styles from './Mock.module.css';

type State =
  | { name: 'loading' }
  | { name: 'empty' }
  | { name: 'error'; detail: string }
  | { name: 'ready'; d: MockDebriefView; timeUp: boolean };

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** The time-up notice is shown once, for the mock it belongs to. */
function takeTimeUp(id: string): boolean {
  try {
    const v = sessionStorage.getItem(TIME_UP_KEY);
    if (v === id) sessionStorage.removeItem(TIME_UP_KEY);
    return v === id;
  } catch {
    return false;
  }
}

/** True when this mock was a step of today's plan (Mock stores its id at hand-in). Kept, so a reload keeps it. */
function fromPlan(id: string): boolean {
  try {
    return sessionStorage.getItem(FROM_PLAN_KEY) === id;
  } catch {
    return false;
  }
}

/** m-09: a topic is named only when it holds more than half of the errors, and a rule only with 2 errors or more. */
export function debriefLines(d: Pick<MockDebriefView, 'wrong' | 'weakest' | 'spread' | 'weakRules'>): {
  topic: string | null;
  spread: boolean;
  rules: MockDebriefView['weakRules'];
} {
  const n = d.wrong.length;
  const topic = n > 1 && d.weakest && d.weakest.errors >= 2 && d.weakest.errors * 2 > n ? d.weakest.name : null;
  return { topic, spread: n > 1 && !topic && (!!d.weakest || !!d.spread), rules: d.weakRules.filter((r) => r.errors >= 2) };
}

/** A row; `meaning` is the statement's English meaning (EN users) once the facade gives it, else absent or null. */
type Wrong = MockDebriefView['wrong'][number] & { meaning?: string | null };

/** How many statements of a list show before "Show all". */
const FIRST = 5;

interface RowProps {
  w: Wrong;
  answerWord: (v: boolean) => string;
  onEnlarge: (src: string) => void;
  /** The first row shown by "Show all": it takes focus (tabIndex -1), so the keyboard goes on where the list grew. */
  target?: boolean;
}

/**
 * One compact review row: thumbnail left (opens the lightbox), statement at body size, answer line, Why folded, and
 * for English users the English meaning, as after a practice answer.
 */
const ReviewRow = forwardRef<HTMLLIElement, RowProps>(function ReviewRow({ w, answerWord, onEnlarge, target = false }, ref) {
  const { t } = useT();
  return (
    <li ref={ref} className={styles.row} tabIndex={target ? -1 : undefined}>
      {/* the rule, not only the chapter (ruling #8); the chapter when the bank has no rule name */}
      <p className={styles.ruleLine}>
        {w.item.sub ? (
          <>
            {t('mock.rule')} <span lang="it">{w.item.sub}</span>
          </>
        ) : (
          t('mock.ruleTopic', { topic: w.topic })
        )}
      </p>
      <Statement text={w.item.text} figure={w.item.figure} onEnlarge={onEnlarge} compact />
      <p className={styles.answerLine}>
        <span>{w.choice && w.choice !== 'N' ? t('mock.yourAnswer', { answer: answerWord(w.choice === 'V') }) : t('mock.blank')}</span>
        {/* plain bold ink, no tick: a tick reads as "correct" and this row was wrong or blank (D-45, D-47) */}
        <span className={styles.right}>{t('mock.rightAnswer', { answer: answerWord(w.answerTrue) })}</span>
      </p>
      {(w.why || w.meaning) && <WhyLine why={w.why} meaning={w.meaning ?? null} />}
    </li>
  );
});

/** "7 wrong, 20 not answered." under the verdict, so the count on the button adds up; '' when none was left blank. */
function splitLine(t: ReturnType<typeof useT>['t'], wrong: Wrong[]): string {
  const blank = wrong.filter((w) => !w.choice || w.choice === 'N').length;
  if (blank === 0) return '';
  return `${t('mock.wrongCount', { count: wrong.length - blank })}, ${t('mock.notAnswered', { count: blank })}.`;
}

/** Up to 5 rows, then "Show all 14 wrong" (or "not answered"): the count is this list's, not all the errors. */
function Rows({ items, blank = false, answerWord, onEnlarge }: { items: Wrong[]; blank?: boolean; answerWord: (v: boolean) => string; onEnlarge: (src: string) => void }) {
  const { t } = useT();
  const [all, setAll] = useState(false);
  const firstNew = useRef<HTMLLIElement>(null);
  // "Show all" goes away when pressed: focus moves to the first row it added, not back to the top of the page
  useEffect(() => {
    if (all) firstNew.current?.focus();
  }, [all]);
  return (
    <>
      <ol className={styles.list}>
        {(all ? items : items.slice(0, FIRST)).map((w, i) => (
          <ReviewRow key={w.item.qid} ref={i === FIRST ? firstNew : undefined} target={all && i === FIRST} w={w} answerWord={answerWord} onEnlarge={onEnlarge} />
        ))}
      </ol>
      {!all && items.length > FIRST && (
        <div>
          <Button variant="text" onClick={() => setAll(true)}>
            {blank ? t('mock.showAllBlank', { count: items.length }) : t('mock.showAllWrong', { count: items.length })}
          </Button>
        </div>
      )}
    </>
  );
}

/** Wrong answers first, then the statements left blank, shown the same way: both count as errors. */
function ReviewList({ wrong, answerWord, onEnlarge }: { wrong: Wrong[]; answerWord: (v: boolean) => string; onEnlarge: (src: string) => void }) {
  const { t } = useT();
  const answered = wrong.filter((w) => w.choice && w.choice !== 'N');
  const blank = wrong.filter((w) => !w.choice || w.choice === 'N');
  return (
    <section className={styles.section} aria-labelledby="debrief-review">
      <h2 id="debrief-review">{t('mock.review')}</h2>
      {answered.length > 0 && <Rows items={answered} answerWord={answerWord} onEnlarge={onEnlarge} />}
      {blank.length > 0 && (
        <>
          <h3 className={styles.blankTitle}>{t('mock.blankTitle', { count: blank.length })}</h3>
          <Rows items={blank} blank answerWord={answerWord} onEnlarge={onEnlarge} />
        </>
      )}
    </section>
  );
}

/** "(all'esame: respinto)" / "(at the exam: respinto)": the exam's word, marked as Italian in an English frame. */
function ExamTerm({ passed }: { passed: boolean }) {
  const { t, lang } = useT();
  const word = t(passed ? 'mock.examPassed' : 'mock.examFailed');
  if (lang === 'it')
    return (
      <span className={styles.examTerm} lang="it">
        {t('mock.examTerm', { word })}
      </span>
    );
  const [before = '', after = ''] = t('mock.examTerm').split('{word}');
  return (
    <span className={styles.examTerm}>
      {before}
      <span lang="it">{word}</span>
      {after}
    </span>
  );
}

export function Debrief() {
  const { t } = useT();
  const [state, setState] = useState<State>({ name: 'loading' });
  const [slow, setSlow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);
  // before the "All topics" stop a fail is expected: the debrief says so and points to the plan (G1)
  const [early, setEarly] = useState(false);
  // the ids of the handed-in mocks: the first one offered by the plan gets the baseline line (M-02)
  const [mockIds, setMockIds] = useState<string[] | null>(null);
  useEffect(() => {
    let alive = true;
    api.getProgress().then(
      (p) => {
        if (!alive) return;
        setEarly(p.stops.some((x) => x.id === 'M2' && x.state !== 'done'));
        setMockIds(p.mocks.map((m) => m.id));
      },
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    let alive = true;
    const timer = setTimeout(() => alive && setSlow(true), 300);
    getMockDebrief().then(
      (d) => alive && setState(d ? { name: 'ready', d, timeUp: takeTimeUp(d.id) } : { name: 'empty' }),
      (e: unknown) => alive && setState({ name: 'error', detail: errText(e) }),
    );
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [attempt]);

  const retry = () => {
    setState({ name: 'loading' });
    setAttempt((n) => n + 1);
  };

  const practise = async (id: string) => {
    setBusy(true);
    try {
      // with the error review on (D-57) the missed rules come back on new statements, else the missed ones again
      await (errorReviewOn() ? startErrorReview({ mockId: id }) : startMockReview(id));
      go('/session');
    } catch (e) {
      setBusy(false);
      setState({ name: 'error', detail: errText(e) });
    }
  };

  const answerWord = (v: boolean) => (v ? t('answer.true') : t('answer.false'));

  const [figure, setFigure] = useState<string | null>(null);
  const lines = state.name === 'ready' ? debriefLines(state.d) : { topic: null, spread: false, rules: [] };

  return (
    <Page title="screen.debrief">
      {state.name === 'loading' &&
        (slow ? (
          <div className={styles.skeleton} aria-busy="true" data-testid="debrief-loading">
            <div className={styles.skelLine} />
            <div className={styles.skelBlock} />
          </div>
        ) : (
          <div aria-busy="true" data-testid="debrief-loading" />
        ))}

      {state.name === 'error' && (
        <ErrorCard message={t('mock.debriefError')} safe actionLabel={t('common.tryAgain')} onAction={retry} details={state.detail} />
      )}

      {state.name === 'empty' && (
        <>
          <p>{t('mock.noDebrief')}</p>
          <div className={styles.actions}>
            <Button variant="filled" onClick={() => go('/today')}>
              {t('mock.backToday')}
            </Button>
          </div>
        </>
      )}

      {state.name === 'ready' && (
        <div className={styles.run}>
          {state.timeUp && <p className={styles.notice}>{t('mock.timeUp')}</p>}
          <p className={`${styles.verdict} ${state.d.passed ? styles.pass : styles.fail}`} data-testid="verdict">
            {state.d.passed ? <TickIcon size={22} /> : <CrossIcon size={22} />}
            <span>
              <span>{state.d.passed ? t('mock.passed', { count: state.d.errors }) : t('mock.failed', { count: state.d.errors })}</span>
              {/* the exam's own word, always and in both languages (UI-SPEC 5.8, D-45); the word itself is Italian */}
              <ExamTerm passed={state.d.passed} />
            </span>
          </p>
          {/* answers changed before hand-in (D-55): only when there were some; the hand-in sheet itself shows none */}
          {state.d.changed.n > 0 && (
            <p data-testid="debrief-changed">
              {/* two plain sentences, a plural on each number (w5-r1-ux M4) */}
              {t('mock.changed', { count: state.d.changed.n })}{' '}
              {state.d.changed.rightToWrong > 0 ? t('mock.changedBad', { count: state.d.changed.rightToWrong }) : t('mock.changedNone')}
            </p>
          )}
          {/* a third mock on one day is scored but not counted (ruling #10): say so, once, under the verdict */}
          {!state.d.counted && <p data-testid="debrief-not-counted">{t('mock.notCounted', { count: state.d.perDay })}</p>}
          {(() => {
            // M-02: a mock that the plan offered is never "early"; the first such mock is the learner's baseline
            const plan = fromPlan(state.d.id);
            const first = plan && mockIds !== null && mockIds.filter((m) => m !== state.d.id).length === 0;
            if (first) return <p data-testid="debrief-baseline">{t('mock.baseline')}</p>;
            if (state.d.passed || !early) return null;
            return (
              <div data-testid="debrief-early">
                <p>
                  {t('mock.earlyFail')}
                  {!plan && ` ${t('mock.earlyNext')}`}
                </p>
                {/* a text Button, as every other in-app action (m-09, A m7) */}
                <Button variant="text" onClick={() => go('/today')}>
                  {t('mock.toPlan')}
                </Button>
              </div>
            );
          })()}
          {splitLine(t, state.d.wrong) && <p>{splitLine(t, state.d.wrong)}</p>}
          {/* m-09: one topic only when it holds more than half of the errors (and 2 or more); else the spread line.
              One error: neither line (D-78) */}
          {lines.topic ? <p>{t('mock.weakest', { topic: lines.topic })}</p> : lines.spread ? <p data-testid="debrief-spread">{t('mock.weakestSpread')}</p> : null}
          {/* the rules behind the errors (ruling #8), only those with 2 errors or more (m-09): the bank's Italian names,
              the topic when there is none */}
          {lines.rules.length > 0 && (
            <p data-testid="debrief-rules">
              {t('mock.weakRules', { count: lines.rules.length })}{' '}
              {lines.rules.map((r, k) => (
                <span key={r.key}>
                  {k > 0 && '; '}
                  {r.name ? <span lang="it">{r.name}</span> : <ChapterName name={r.topic} />}
                  {r.errors > 1 && ` (${t('mock.ruleErrors', { count: r.errors })})`}
                </span>
              ))}
              .
            </p>
          )}

          {/* the one next step sits right under the verdict, never below the list (PRD US-10) */}
          <div className={styles.actions}>
            {state.d.wrong.length > 0 ? (
              <Button variant="filled" disabled={busy} onClick={() => void practise(state.d.id)}>
                {errorReviewOn() ? t('errors.practise') : t('mock.practise', { count: state.d.wrong.length })}
              </Button>
            ) : (
              <Button variant="filled" onClick={() => go('/today')}>
                {t('mock.backToday')}
              </Button>
            )}
          </div>

          <p>{t('mock.aim')}</p>

          {state.d.wrong.length === 0 ? (
            <p>{t('mock.noErrors')}</p>
          ) : (
            <ReviewList wrong={state.d.wrong} answerWord={answerWord} onEnlarge={setFigure} />
          )}
        </div>
      )}

      <Lightbox src={figure} onClose={() => setFigure(null)} />
    </Page>
  );
}
