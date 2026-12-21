// UI-SPEC 5.3 Check: an intro card, then 60 statements with no feedback and no clock (D-03, D-06, D-31, D-35).
// - "Begin" waits for the figures to be on the device, with a plain progress line.
// - A tap holds the pressed state for 150ms, then the next statement; focus moves to the new statement.
// - "Change my last answer" goes one step back, once.
// - Pause: "Stop for now" → Today; from 25 answers also "See my result now" → Result.
// - An open check resumes at the next unanswered statement, without the intro.
// - A figure that fails to load: the statement is swapped for another one; nothing is recorded.
import { useCallback, useEffect, useRef, useState } from 'react';
import { type Choice, type SessionView, api, figuresReady, getOpenSession, replaceCheckItem } from '../../app/api';
import { RoadStrip } from '../../app/AppShell';
import { go } from '../../app/router';
import { useT } from '../../i18n/t';
import { SessionBar } from '../session/SessionBar';
import { AnswerButtons } from '../shared/AnswerButtons';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ErrorCard } from '../shared/ErrorCard';
import { Page } from '../shared/Page';
import { Statement } from '../shared/Statement';
import { closeDialog, openDialog } from './firstRunDialog';
import { useDelayed } from './useDelayed';
import styles from './Check.module.css';

/** From this many answers the Pause sheet offers "See my result now" (D-03). */
export const CHECK_MIN_RESULT = 25;
/** The pressed state is held this long before the next statement (UI-SPEC 5.3). */
export const CHECK_HOLD_MS = 150;

type Phase = { name: 'intro' } | { name: 'starting' } | { name: 'run'; s: SessionView } | { name: 'finishing' } | { name: 'error'; detail: string; safe: boolean };

const firstOpen = (answers: (Choice | null)[], from = 0): number => {
  for (let i = from; i < answers.length; i++) if (answers[i] === null) return i;
  for (let i = 0; i < from; i++) if (answers[i] === null) return i;
  return -1;
};

export function Check() {
  const { t } = useT();
  const [phase, setPhase] = useState<Phase>(() => {
    const open = getOpenSession('check');
    return open ? { name: 'run', s: open } : { name: 'intro' };
  });
  const [figsReady, setFigsReady] = useState(false);
  const [index, setIndex] = useState(() => (phase.name === 'run' ? Math.max(0, firstOpen(phase.s.answers)) : 0));
  const [held, setHeld] = useState<Choice | null>(null);
  const [last, setLast] = useState<number | null>(null);
  const [backUsed, setBackUsed] = useState(false);
  const [big, setBig] = useState<string | null>(null);
  const shownAt = useRef(0);
  const statementRef = useRef<HTMLParagraphElement>(null);
  const lightbox = useRef<HTMLDialogElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showSkeleton = useDelayed(phase.name === 'starting' || phase.name === 'finishing');

  useEffect(() => {
    let alive = true;
    void figuresReady().then(() => alive && setFigsReady(true));
    return () => {
      alive = false;
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const run = phase.name === 'run' ? phase.s : null;

  // a new statement: restart its clock and move focus to it
  useEffect(() => {
    if (!run) return;
    shownAt.current = Date.now();
    statementRef.current?.focus();
  }, [run, index]);

  useEffect(() => {
    if (big) openDialog(lightbox.current);
  }, [big]);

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
      await api.finishSession(s.id, 'done');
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
      saved = api.answer({ sessionId: run.id, index, choice, ms: Date.now() - shownAt.current }).saved;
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
    try {
      const s = await replaceCheckItem(run.id, index);
      setPhase({ name: 'run', s });
    } catch (e) {
      fail(e, true);
    }
  };

  const closeBig = () => {
    closeDialog(lightbox.current);
    setBig(null);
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
          {showSkeleton ? (
            <div className={styles.skeleton} aria-hidden="true" />
          ) : (
            <Card>
              <p>{t('first-run.check.intro1')}</p>
              <p>{t('first-run.check.intro2')}</p>
              <p>{t('first-run.check.intro3')}</p>
              <div className={styles.begin}>
                <Button variant="filled" onClick={() => void begin()} disabled={!figsReady || phase.name === 'starting'}>
                  {t('first-run.check.begin')}
                </Button>
                {!figsReady && (
                  <p className={styles.preparing} role="status">
                    {t('first-run.check.preparing')}
                  </p>
                )}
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
          <div className={styles.stage}>
            <p className="sr-only" aria-live="off">
              {t('session.progress', { n: index + 1, total: run.items.length })}
            </p>
            <Statement
              key={`${index}-${item.qid}`}
              ref={statementRef}
              text={item.text}
              figure={item.figure}
              onEnlarge={(src) => setBig(src)}
              onFigureError={() => void onFigureError()}
            />
            <div className={styles.answers}>
              <AnswerButtons mode="check" chosen={chosen} onAnswer={onAnswer} disabled={held !== null} keys={api.prefs.get().keys} />
              {canBack && (
                <Button variant="text" className={styles.back} onClick={back}>
                  {t('answer.changeLast')}
                </Button>
              )}
            </div>
          </div>
        )}
      </Page>

      <dialog
        ref={lightbox}
        className={styles.lightbox}
        aria-label={t('first-run.check.figureLarge')}
        onKeyDown={(e) => {
          // Esc closes the figure only; it must not also open the Pause sheet
          if (e.key === 'Escape') {
            e.preventDefault();
            e.stopPropagation();
            closeBig();
          }
        }}
        onClose={() => setBig(null)}
      >
        {big && <img src={big} alt={t('statement.figure')} className={styles.bigImg} />}
        <Button onClick={closeBig} autoFocus>
          {t('common.close')}
        </Button>
      </dialog>
    </>
  );
}
