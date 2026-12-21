// UI-SPEC 5.7 Mock: confirm card, then 30 statements with a timer (D-34), a 30-dot grid and "Hand in".
// No pause; "Leave the mock" (session bar, Esc) asks once. Answers can change until hand-in. No "I don't know", no help.
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { api, getOpenSession, getTimedOutMock, type Choice, type SessionView } from '../../app/api';
import { go } from '../../app/router';
import { useT } from '../../i18n/t';
import { SessionBar } from '../session/SessionBar';
import { AnswerButtons } from '../shared/AnswerButtons';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ErrorCard } from '../shared/ErrorCard';
import { announce } from '../shared/LiveRegion';
import { Page } from '../shared/Page';
import { Statement } from '../shared/Statement';
import styles from './Mock.module.css';

/** Read by Debrief: the id of a mock that was handed in because time ran out. */
export const TIME_UP_KEY = 'vl.mockTimeUp';
/** The id of the last "time ran out while the app was closed" mock whose notice was shown. */
export const RAN_OUT_SEEN_KEY = 'vl.mockRanOutSeen';
const PER_ROW = 15;

/** True once per mock that timed out while the app was closed (UI-SPEC 5.7): the notice is not repeated. */
function takeRanOut(): boolean {
  const m = getTimedOutMock();
  if (!m) return false;
  try {
    if (localStorage.getItem(RAN_OUT_SEEN_KEY) === m.id) return false;
    localStorage.setItem(RAN_OUT_SEEN_KEY, m.id);
  } catch {
    /* storage blocked: show it; it is harmless to repeat */
  }
  return true;
}

type Phase =
  | { name: 'confirm' }
  | { name: 'starting' }
  | { name: 'run'; s: SessionView }
  | { name: 'error'; message: 'startError' | 'saveError'; detail: string };

const firstOpen = (answers: (Choice | null)[]) => {
  const i = answers.findIndex((a) => a === null);
  return i < 0 ? 0 : i;
};

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** Grey column skeleton, shown only after 300ms (UI-SPEC section 4). */
function Skeleton() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setShow(true), 300);
    return () => clearTimeout(id);
  }, []);
  return (
    <div className={styles.skeleton} aria-busy="true" data-testid="mock-loading">
      {show && (
        <>
          <div className={styles.skelBlock} />
          <div className={styles.skelLine} />
          <div className={styles.skelLine} />
        </>
      )}
    </div>
  );
}

export function Mock() {
  const { t } = useT();
  const [phase, setPhase] = useState<Phase>(() => {
    const open = getOpenSession('mock');
    return open ? { name: 'run', s: open } : { name: 'confirm' };
  });
  const [ranOut] = useState(() => phase.name === 'confirm' && takeRanOut());

  const start = async () => {
    setPhase({ name: 'starting' });
    try {
      // a mock that is today's plan step counts for that step; otherwise a free mock
      const today = await api.getToday().catch(() => null);
      const step = today?.steps.find((x) => x.kind === 'mock' && x.state !== 'done');
      const s = await api.startSession(step ? { kind: 'step', stepId: step.id } : { kind: 'mock' });
      setPhase({ name: 'run', s });
    } catch (e) {
      setPhase({ name: 'error', message: 'startError', detail: errText(e) });
    }
  };

  const onSaveError = useCallback((detail: string) => setPhase({ name: 'error', message: 'saveError', detail }), []);

  if (phase.name === 'run') return <MockRun session={phase.s} onSaveError={onSaveError} />;

  return (
    <Page title="screen.mock">
      {phase.name === 'confirm' && (
        <Card>
          {ranOut && (
            <p className={styles.notice} role="status">
              {t('mock.timeRanOut')}
            </p>
          )}
          <p>{t('mock.confirmBody')}</p>
          <div className={styles.actions}>
            <Button variant="filled" onClick={() => void start()}>
              {t('mock.start')}
            </Button>
            <Button variant="text" onClick={() => go('/today')}>
              {t('mock.notNow')}
            </Button>
          </div>
        </Card>
      )}
      {phase.name === 'starting' && <Skeleton />}
      {phase.name === 'error' && (
        <ErrorCard
          message={phase.message === 'startError' ? t('mock.startError') : t('mock.saveError')}
          safe={phase.message === 'startError'}
          actionLabel={t('common.tryAgain')}
          onAction={() => (phase.message === 'startError' ? void start() : location.reload())}
          details={phase.detail}
        />
      )}
    </Page>
  );
}

function MockRun({ session, onSaveError }: { session: SessionView; onSaveError: (detail: string) => void }) {
  const { t } = useT();
  const total = session.items.length;
  const [answers, setAnswers] = useState<(Choice | null)[]>(() => session.answers.slice());
  const [index, setIndex] = useState(() => firstOpen(session.answers));
  const [busy, setBusy] = useState(false);
  const [figure, setFigure] = useState<string | null>(null);
  const shownAt = useRef(0);
  const textRef = useRef<HTMLParagraphElement>(null);
  const handInDialog = useRef<HTMLDialogElement>(null);
  const figDialog = useRef<HTMLDialogElement>(null);
  const finishing = useRef(false);

  useEffect(() => {
    shownAt.current = Date.now();
  }, []);

  // when the statement still runs under the pinned buttons, show a visible edge and cue (UI-SPEC 4 fit rule, D-11)
  const [more, setMore] = useState(false);
  useEffect(() => {
    const check = () => {
      const el = document.scrollingElement ?? document.documentElement;
      setMore(el.scrollHeight - el.clientHeight - el.scrollTop > 2);
    };
    check();
    const raf = requestAnimationFrame(check);
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    // the figure loads after the first paint and changes the height
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(check) : null;
    ro?.observe(document.body);
    return () => {
      ro?.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [index]);

  const item = session.items[index];
  const answered = answers.filter((a) => a !== null).length;
  const blank = total - answered;
  const all = blank === 0;
  const last = index >= total - 1;

  const open = (i: number) => {
    setIndex(Math.max(0, Math.min(total - 1, i)));
    shownAt.current = Date.now();
    requestAnimationFrame(() => textRef.current?.focus());
  };

  const choose = (choice: Choice) => {
    try {
      const r = api.answer({ sessionId: session.id, index, choice, ms: Date.now() - shownAt.current });
      setAnswers((prev) => prev.map((a, i) => (i === index ? choice : a)));
      r.saved.catch((e: unknown) => onSaveError(errText(e)));
    } catch (e) {
      onSaveError(errText(e));
    }
  };

  const finish = useCallback(
    async (how: 'handIn' | 'leave', timeUp = false) => {
      if (finishing.current) return;
      finishing.current = true;
      setBusy(true);
      try {
        await api.finishSession(session.id, how);
        if (how === 'leave') {
          go('/today');
          return;
        }
        if (timeUp) {
          try {
            sessionStorage.setItem(TIME_UP_KEY, session.id);
          } catch {
            /* private mode: the debrief just skips the notice */
          }
        }
        go('/debrief');
      } catch (e) {
        finishing.current = false;
        setBusy(false);
        onSaveError(errText(e));
      }
    },
    [session.id, onSaveError],
  );

  const onTimeUp = useCallback(() => {
    handInDialog.current?.close();
    announce(t('mock.timeUp'));
    void finish('handIn', true);
  }, [finish, t]);

  const onLeave = useCallback(() => void finish('leave'), [finish]);

  if (!item) return null;

  return (
    <>
      <SessionBar
        n={answered}
        total={total}
        countText={t('mock.statement', { n: index + 1, total })}
        exit="leaveMock"
        deadline={session.deadline}
        onTimeUp={onTimeUp}
        onLeave={onLeave}
      />
      {/* the bar already names the mock and the position: the heading stays for screen readers only (UI-SPEC 4) */}
      <Page title="screen.mock" session>
        <div className={styles.run} aria-busy={busy}>
          <Statement
            key={item.qid}
            ref={textRef}
            text={item.text}
            figure={item.figure}
            onEnlarge={(src) => {
              setFigure(src);
              figDialog.current?.showModal();
            }}
          />
          <div className={more ? `${styles.pinned} ${styles.more}` : styles.pinned}>
            {more && (
              <p className={styles.moreCue} aria-hidden="true">
                {t('mock.moreBelow')}
              </p>
            )}
            <AnswerButtons mode="mock" chosen={answers[index] ?? null} onAnswer={choose} disabled={busy} keys={api.prefs.get().keys} />
            <div className={styles.actions}>
              {!last && (
                <Button variant={all ? 'outlined' : 'filled'} onClick={() => open(index + 1)} disabled={busy}>
                  {t('common.next')}
                </Button>
              )}
              <Button variant={all ? 'filled' : 'outlined'} onClick={() => handInDialog.current?.showModal()} disabled={busy}>
                {t('mock.handIn')}
              </Button>
            </div>
            <DotGrid answers={answers} current={index} onOpen={open} />
          </div>
        </div>
      </Page>

      {/* keydown stays inside the dialogs so Esc closes them and does not also open "Leave the mock" */}
      <dialog ref={handInDialog} className={styles.sheet} aria-labelledby="mock-handin-title" onKeyDown={(e) => e.stopPropagation()}>
        <h2 id="mock-handin-title">{t('mock.handInTitle')}</h2>
        {blank > 0 && <p>{t('mock.handInBlank', { count: blank })}</p>}
        <div className={styles.sheetActions}>
          <Button variant="filled" onClick={() => handInDialog.current?.close()} autoFocus>
            {t('mock.goBack')}
          </Button>
          <Button
            onClick={() => {
              handInDialog.current?.close();
              void finish('handIn');
            }}
          >
            {t('mock.handIn')}
          </Button>
        </div>
      </dialog>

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
    </>
  );
}

/** 2 rows of 15 numbered dots. One tab stop; arrows (and Home/End) move, Enter or click opens (UI-SPEC 11). */
function DotGrid({ answers, current, onOpen }: { answers: (Choice | null)[]; current: number; onOpen: (i: number) => void }) {
  const { t } = useT();
  const [focus, setFocus] = useState(current);
  const [seen, setSeen] = useState(current);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = answers.length;

  // follow the current statement (render-time sync, no effect)
  if (seen !== current) {
    setSeen(current);
    setFocus(current);
  }

  const move = (i: number) => {
    const next = (i + n) % n;
    setFocus(next);
    refs.current[next]?.focus();
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: PER_ROW, ArrowUp: -PER_ROW };
    const by = step[e.key];
    if (by !== undefined) {
      e.preventDefault();
      move(focus + by);
    } else if (e.key === 'Home') {
      e.preventDefault();
      move(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      move(n - 1);
    }
  };

  return (
    <div role="group" aria-label={t('mock.grid')} className={styles.grid} onKeyDown={onKeyDown}>
      {answers.map((a, i) => (
        <button
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          type="button"
          tabIndex={i === focus ? 0 : -1}
          className={[styles.dot, a !== null ? styles.filled : '', i === current ? styles.current : ''].filter(Boolean).join(' ')}
          aria-label={a !== null ? t('mock.dotAnswered', { n: i + 1 }) : t('mock.dotOpen', { n: i + 1 })}
          aria-current={i === current ? 'step' : undefined}
          onClick={() => {
            setFocus(i);
            onOpen(i);
          }}
        >
          <span aria-hidden="true">{i + 1}</span>
        </button>
      ))}
    </div>
  );
}
