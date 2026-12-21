// UI-SPEC 5.8 Debrief for a handed-in mock: verdict in words (icon + word + colour), the exam terms once (IT),
// the fixed "aim for 2" line, the wrong and blank statements with the right answer and Why folded,
// one line on the weakest topic, and one next step.
import { useEffect, useRef, useState } from 'react';
import { getMockDebrief, startMockReview, type MockDebriefView } from '../../app/api';
import { go } from '../../app/router';
import { useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { ErrorCard } from '../shared/ErrorCard';
import { CrossIcon, TickIcon } from '../shared/Icons';
import { Page } from '../shared/Page';
import { Statement } from '../shared/Statement';
import { WhyLine } from '../shared/WhyLine';
import { TIME_UP_KEY } from './Mock';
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

type Wrong = MockDebriefView['wrong'][number];

/** How many answered-wrong statements show before "Show all". */
const FIRST = 5;

/** One compact review row: thumbnail left (opens the lightbox), statement at body size, answer line, Why folded. */
function ReviewRow({ w, answerWord, onEnlarge }: { w: Wrong; answerWord: (v: boolean) => string; onEnlarge: (src: string) => void }) {
  const { t } = useT();
  return (
    <li className={styles.row}>
      <Statement text={w.item.text} figure={w.item.figure} onEnlarge={onEnlarge} compact />
      <p className={styles.answerLine}>
        <span>{w.choice && w.choice !== 'N' ? t('mock.yourAnswer', { answer: answerWord(w.choice === 'V') }) : t('mock.blank')}</span>
        <span className={styles.right}>
          <TickIcon size={16} />
          <span>{t('mock.rightAnswer', { answer: answerWord(w.answerTrue) })}</span>
        </span>
      </p>
      {w.why && <WhyLine why={w.why} />}
    </li>
  );
}

/** "7 wrong, 20 not answered." under the verdict, so the count on the button adds up; '' when none was left blank. */
function splitLine(t: ReturnType<typeof useT>['t'], wrong: Wrong[]): string {
  const blank = wrong.filter((w) => !w.choice || w.choice === 'N').length;
  if (blank === 0) return '';
  return `${t('mock.wrongCount', { count: wrong.length - blank })}, ${t('mock.notAnswered', { count: blank })}.`;
}

/** Wrong answers first (5, then "Show all N"); statements left blank are grouped under one folded heading. */
function ReviewList({ wrong, answerWord, onEnlarge }: { wrong: Wrong[]; answerWord: (v: boolean) => string; onEnlarge: (src: string) => void }) {
  const { t } = useT();
  const [all, setAll] = useState(false);
  const answered = wrong.filter((w) => w.choice && w.choice !== 'N');
  const blank = wrong.filter((w) => !w.choice || w.choice === 'N');
  const shown = all ? answered : answered.slice(0, FIRST);
  const row = (w: Wrong) => <ReviewRow key={w.item.qid} w={w} answerWord={answerWord} onEnlarge={onEnlarge} />;
  return (
    <section className={styles.section} aria-labelledby="debrief-review">
      <h2 id="debrief-review">{t('mock.review')}</h2>
      {shown.length > 0 && <ol className={styles.list}>{shown.map(row)}</ol>}
      {!all && answered.length > FIRST && (
        <div>
          <Button variant="text" onClick={() => setAll(true)}>
            {t('mock.showAll', { count: answered.length })}
          </Button>
        </div>
      )}
      {blank.length > 0 && (
        <details className={styles.blankGroup}>
          <summary>{t('mock.notAnswered', { count: blank.length })}</summary>
          <ol className={styles.list}>{blank.map(row)}</ol>
        </details>
      )}
    </section>
  );
}

export function Debrief() {
  const { t, lang } = useT();
  const [state, setState] = useState<State>({ name: 'loading' });
  const [slow, setSlow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [attempt, setAttempt] = useState(0);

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
      await startMockReview(id);
      go('/session');
    } catch (e) {
      setBusy(false);
      setState({ name: 'error', detail: errText(e) });
    }
  };

  const answerWord = (v: boolean) => (v ? t('answer.true') : t('answer.false'));

  const figDialog = useRef<HTMLDialogElement>(null);
  const [figure, setFigure] = useState<string | null>(null);
  const enlarge = (src: string) => {
    setFigure(src);
    figDialog.current?.showModal();
  };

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
            <span>{state.d.passed ? t('mock.passed', { count: state.d.errors }) : t('mock.failed', { count: state.d.errors })}</span>
          </p>
          {splitLine(t, state.d.wrong) && <p>{splitLine(t, state.d.wrong)}</p>}
          {lang === 'it' && (
            <p className={styles.small} lang="it">
              {state.d.passed ? t('mock.examPassed') : t('mock.examFailed')}
            </p>
          )}
          {state.d.weakest && state.d.wrong.length > 0 && <p>{t('mock.weakest', { topic: state.d.weakest.name })}</p>}

          {/* the one next step sits right under the verdict, never below the list (PRD US-10) */}
          <div className={styles.actions}>
            {state.d.wrong.length > 0 ? (
              <>
                <Button variant="filled" disabled={busy} onClick={() => void practise(state.d.id)}>
                  {t('mock.practise', { count: state.d.wrong.length })}
                </Button>
                <Button variant="text" onClick={() => go('/today')}>
                  {t('mock.backToday')}
                </Button>
              </>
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
            <ReviewList wrong={state.d.wrong} answerWord={answerWord} onEnlarge={enlarge} />
          )}
        </div>
      )}

      <dialog
        ref={figDialog}
        className={styles.lightbox}
        aria-label={t('statement.figure')}
        onKeyDown={(e) => e.stopPropagation()}
        onClose={() => setFigure(null)}
      >
        {figure && <img src={figure} alt={t('statement.figure')} className={styles.big} />}
        <Button onClick={() => figDialog.current?.close()} autoFocus>
          {t('mock.closeFigure')}
        </Button>
      </dialog>
    </Page>
  );
}
