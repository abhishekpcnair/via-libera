// UI-SPEC 5.3 Check: an intro card, then 60 statements with no feedback and no clock (D-03, D-06, D-31, D-35, D-65).
// - "Begin" never waits for the offline cache: the figures load from the network until it is full. Under it a bar
//   shows how many files are saved for use without internet, and a plain line if saving is slow or has failed.
// - A tap holds the pressed state for 150ms, then the next statement; focus moves to the new statement.
// - "Change my last answer" goes one step back, once, also right after a resume; a line says which answer is changed.
// - Pause: "Stop for now" → Today; from 25 answers also "See my result now" → Result.
// - An open check resumes at the next unanswered statement, without the intro.
// - Before "Begin" only, "Back" opens Setup with the stored values (D-73); once begun the check is open and it is gone.
// - A figure that fails to load: the statement is swapped for another one; nothing is recorded. The answers wait
//   until the figure has loaded (at most FIG_WAIT_MS), so no answer is given to a figure that never showed.
import { useCallback, useEffect, useRef, useState } from 'react';
import { type Choice, type SessionView, api, getOpenSession, replaceCheckItem } from '../../app/api';
import { RoadStrip } from '../../app/AppShell';
import { go } from '../../app/router';
import { useT } from '../../i18n/t';
import { SessionBar } from '../session/SessionBar';
import { AnswerButtons, answerKey } from '../shared/AnswerButtons';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ErrorCard } from '../shared/ErrorCard';
import { Lightbox } from '../shared/Lightbox';
import { OfflineProgress } from '../shared/OfflineProgress';
import { Page } from '../shared/Page';
import { Statement } from '../shared/Statement';
import { noteCheckScore } from './Result';
import { useDelayed } from './useDelayed';
import styles from './Check.module.css';

/** From this many answers the Pause sheet offers "See my result now" (D-03). */
export const CHECK_MIN_RESULT = 25;
/** The pressed state is held this long before the next statement (UI-SPEC 5.3). */
export const CHECK_HOLD_MS = 150;
/** The answers wait at most this long for a statement's figure to load or fail. */
export const FIG_WAIT_MS = 8_000;

type Phase = { name: 'intro' } | { name: 'starting' } | { name: 'run'; s: SessionView } | { name: 'finishing' } | { name: 'error'; detail: string; safe: boolean };

const firstOpen = (answers: (Choice | null)[], from = 0): number => {
  for (let i = from; i < answers.length; i++) if (answers[i] === null) return i;
  for (let i = 0; i < from; i++) if (answers[i] === null) return i;
  return -1;
};

/** On resume, the last answer is the answered statement just before the one shown (else the latest answered). */
export const lastAnswered = (answers: (Choice | null)[], at: number): number | null => {
  for (let i = at - 1; i >= 0; i--) if (answers[i] !== null) return i;
  for (let i = answers.length - 1; i > at; i--) if (answers[i] !== null) return i;
  return null;
};

export function Check() {
  const { t } = useT();
  const [phase, setPhase] = useState<Phase>(() => {
    const open = getOpenSession('check');
    return open ? { name: 'run', s: open } : { name: 'intro' };
  });
  const [index, setIndex] = useState(() => (phase.name === 'run' ? Math.max(0, firstOpen(phase.s.answers)) : 0));
  const [held, setHeld] = useState<Choice | null>(null);
  // a resumed check keeps "Change my last answer" for the answer given before the break
  const [last, setLast] = useState<number | null>(() => (phase.name === 'run' ? lastAnswered(phase.s.answers, index) : null));
  const [backUsed, setBackUsed] = useState(false);
  const [big, setBig] = useState<string | null>(null);
  const shownAt = useRef(0);
  const statementRef = useRef<HTMLParagraphElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showSkeleton = useDelayed(phase.name === 'starting' || phase.name === 'finishing');
  // the statement (index-qid) whose figure has loaded, failed, or been waited for long enough
  const [figSeen, setFigSeen] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const run = phase.name === 'run' ? phase.s : null;
  const shown = run ? run.items[index] : undefined;
  const figKey = shown && shown.figure !== null ? `${index}-${shown.qid}` : null;
  const figWait = figKey !== null && figSeen !== figKey;

  useEffect(() => {
    if (figKey === null) return;
    const id = setTimeout(() => setFigSeen(figKey), FIG_WAIT_MS);
    return () => clearTimeout(id);
  }, [figKey]);

  // a new statement: restart its clock and move focus to it
  useEffect(() => {
    if (!run) return;
    shownAt.current = performance.now();
    statementRef.current?.focus();
  }, [run, index]);

  const fail = useCallback((e: unknown, safe: boolean) => setPhase({ name: 'error', detail: e instanceof Error ? e.message : String(e), safe }), []);

  const begin = async () => {
    setPhase({ name: 'starting' });
    try {
      const s = await api.startSession({ kind: 'check' });
      setIndex(Math.max(0, firstOpen(s.answers)));
      setPhase({ name: 'run', s });
    } catch (e) {
      fail(e, true);
    }
  };

  const finish = async (s: SessionView) => {
    setPhase({ name: 'finishing' });
    try {
      const sum = await api.finishSession(s.id, 'done');
      // the Result says the check's own count ("12 errors out of 60"); "I don't know" counts, as a blank at the exam
      noteCheckScore({ wrong: Math.max(0, sum.answered - sum.correct), total: sum.answered });
      go('/result');
    } catch (e) {
      fail(e, true);
    }
  };

  const onAnswer = (choice: Choice) => {
    if (!run || held) return;
    const before = run.answers[index] ?? null;
    let saved: Promise<void>;
    try {
      saved = api.answer({ sessionId: run.id, index, choice, ms: performance.now() - shownAt.current }).saved;
    } catch (e) {
      fail(e, true);
      return;
    }
    saved.catch((e: unknown) => fail(e, false));
    const answers = run.answers.slice();
    answers[index] = choice;
    const s = { ...run, answers };
    setHeld(choice);
    timer.current = setTimeout(() => {
      timer.current = null;
      setHeld(null);
      setLast(index);
      if (before === null) setBackUsed(false);
      const next = firstOpen(answers, index + 1);
      if (next < 0) {
        void finish(s);
        return;
      }
      setPhase({ name: 'run', s });
      setIndex(next);
    }, CHECK_HOLD_MS);
  };

  const back = () => {
    if (last === null || backUsed) return;
    setBackUsed(true);
    setIndex(last);
  };

  const onFigureError = async () => {
    if (!run) return;
    setFigSeen(figKey);
    try {
      const s = await replaceCheckItem(run.id, index);
      setPhase({ name: 'run', s });
    } catch (e) {
      fail(e, true);
    }
  };

  if (phase.name === 'error')
    return (
      <>
        <RoadStrip />
        <Page title="screen.check">
          <ErrorCard
            message={t(phase.safe ? 'first-run.check.error' : 'first-run.check.saveError')}
            safe={phase.safe}
            actionLabel={t('common.tryAgain')}
            onAction={() => location.reload()}
            details={phase.detail}
          />
        </Page>
      </>
    );

  if (phase.name === 'intro' || phase.name === 'starting')
    return (
      <>
        <RoadStrip />
        <Page title="screen.check">
          {phase.name === 'intro' && api.prefs.get().checkState === 'none' && (
            <p>
              <a className={styles.back} href="#/setup">
                {t('nav.back')}
              </a>
            </p>
          )}
          {showSkeleton ? (
            <div className={styles.skeleton} aria-hidden="true" />
          ) : (
            <Card>
              <p>{t('first-run.check.intro1')}</p>
              <p>{t('first-run.check.intro2')}</p>
              <p>{t('first-run.check.intro3')}</p>
              <div className={styles.begin}>
                <Button variant="filled" onClick={() => void begin()} disabled={phase.name === 'starting'}>
                  {t('first-run.check.begin')}
                </Button>
                <OfflineProgress />
              </div>
            </Card>
          )}
        </Page>
      </>
    );

  if (phase.name === 'finishing' || !run)
    return (
      <>
        <RoadStrip />
        <Page title="screen.check">{showSkeleton && <div className={styles.skeleton} aria-hidden="true" />}</Page>
      </>
    );

  const item = run.items[index];
  const answered = run.answers.filter((a) => a !== null).length;
  const chosen = held ?? run.answers[index] ?? null;
  const canBack = last !== null && !backUsed && last !== index && !held;
  // back on the last answer: say which one is being changed
  const changing = backUsed && last === index && !held;

  return (
    <>
      <SessionBar
        n={answered}
        total={run.items.length}
        countText={t('session.progress', { n: index + 1, total: run.items.length })}
        exit="pause"
        onStop={() => go('/today')}
        onSeeResult={answered >= CHECK_MIN_RESULT ? () => void finish(run) : undefined}
      />
      <Page title="screen.check" session>
        {item && (
          <div
            className={styles.stage}
            onKeyDown={(e) => {
              // V / F / N on the statement text, where focus lands on each new statement (D-70), as in Practice and Mock
              if (held !== null || e.target !== statementRef.current) return;
              const c = answerKey(e, 'check', api.prefs.get().keys);
              if (!c) return;
              e.preventDefault();
              onAnswer(c);
            }}
          >
            <p className="sr-only" aria-live="off">
              {t('session.progress', { n: index + 1, total: run.items.length })}
            </p>
            <Statement
              key={`${index}-${item.qid}`}
              ref={statementRef}
              text={item.text}
              figure={item.figure}
              onEnlarge={setBig}
              onFigureError={() => void onFigureError()}
              onFigureLoad={() => setFigSeen(figKey)}
            />
            <div className={styles.answers}>
              <AnswerButtons mode="check" chosen={chosen} onAnswer={onAnswer} disabled={held !== null || figWait} keys={api.prefs.get().keys} />
              {canBack && (
                <Button variant="text" className={styles.back} onClick={back}>
                  {t('answer.changeLast')}
                </Button>
              )}
              {changing && <p className={styles.changing}>{t('first-run.check.changing', { n: index + 1 })}</p>}
            </div>
          </div>
        )}
      </Page>

      <Lightbox src={big} onClose={() => setBig(null)} />
    </>
  );
}
