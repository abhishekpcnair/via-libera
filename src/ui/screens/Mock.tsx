// UI-SPEC 5.7 Mock: confirm card, then 30 statements with a timer (D-34), a 30-dot grid and "Hand in".
// No pause; "Leave the mock" (session bar, Esc) asks once. Answers can change until hand-in. No "I don't know", no help.
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { api, getOpenSession, getTimedOutMock, type Choice, type SessionView } from '../../app/api';
import { go } from '../../app/router';
import { useT } from '../../i18n/t';
import { SessionBar } from '../session/SessionBar';
import { AnswerButtons, answerKey } from '../shared/AnswerButtons';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ErrorCard } from '../shared/ErrorCard';
import { Lightbox } from '../shared/Lightbox';
import { announce } from '../shared/LiveRegion';
import { Page } from '../shared/Page';
import { Statement } from '../shared/Statement';
import styles from './Mock.module.css';

/** Read by Debrief: the id of a mock that was handed in because time ran out. */
export const TIME_UP_KEY = 'vl.mockTimeUp';
/** Read by Debrief: the id of a mock that was a step of today's plan (D-82, M-02). */
export const FROM_PLAN_KEY = 'vl.mockFromPlan';
/** The id of the last "time ran out while the app was closed" mock whose notice was shown. */
export const RAN_OUT_SEEN_KEY = 'vl.mockRanOutSeen';
/** Dots a row: 2 rows of 15 in the column, 3 rows of 10 below 720px, where 15 cells would be too small to tap. */
const PER_ROW = 15;
const PER_ROW_NARROW = 10;
const NARROW = '(max-width: 719px)';

/** True below 720px wide; follows the window. */
function useNarrow(): boolean {
  const [narrow, setNarrow] = useState(() => typeof window.matchMedia === 'function' && window.matchMedia(NARROW).matches);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(NARROW);
    const on = () => setNarrow(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return narrow;
}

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

/** m:ss, as the session bar's timer. */
const mmss = (ms: number) => {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};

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
  const { t, lang } = useT();
  const [phase, setPhase] = useState<Phase>(() => {
    const open = getOpenSession('mock');
    return open ? { name: 'run', s: open } : { name: 'confirm' };
  });
  const [ranOut] = useState(() => phase.name === 'confirm' && takeRanOut());
  // early in the route (the "All topics" stop not reached yet), a fail is likely: say so before the start (G1)
  const [early, setEarly] = useState(false);
  // a mock that today's plan offers is never "too early" (D-80, M-02): the early line stays for a free mock only
  const [planStep, setPlanStep] = useState(false);
  const confirming = phase.name === 'confirm';
  useEffect(() => {
    if (!confirming) return;
    let alive = true;
    api.getProgress().then(
      (p) => alive && setEarly(p.stops.some((x) => x.id === 'M2' && x.state !== 'done')),
      () => undefined,
    );
    api.getToday().then(
      (v) => alive && setPlanStep(v.steps.some((x) => x.kind === 'mock' && x.state !== 'done')),
      () => undefined,
    );
    return () => {
      alive = false;
    };
  }, [confirming]);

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
    <Page title="screen.mock" strip>
      {phase.name === 'confirm' && (
        <Card>
          {ranOut && (
            <p className={styles.notice} role="status">
              {t('mock.timeRanOut')}
            </p>
          )}
          <p>{t('mock.confirmBody')}</p>
          {/* "no help" in plain words: in English it also means no English meanings (G1). Italian users get no English
              meanings at all, so the line is for English only (M-05) */}
          {lang === 'en' && <p className={styles.small}>{t('mock.confirmEnglish')}</p>}
          {early && !planStep && <p data-testid="mock-early">{t('mock.confirmEarly')}</p>}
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

/**
 * The height of the scrolling text box, or null when the whole statement fits above the pinned answers. Whole lines only,
 * so no line is ever cut in half. Below 560px high (below 800px in a window under 720px wide) nothing is pinned and
 * the page scrolls as usual.
 */
function textRoom(text: HTMLElement, pin: HTMLElement | null): number | null {
  const answers = pin?.querySelector('[role="group"]');
  // nothing pinned (below 560px high, or the narrow short window): the page scrolls, the text needs no box of its own
  if (!pin || !answers || window.innerHeight < 560 || getComputedStyle(pin).position !== 'sticky') return null;
  const css = getComputedStyle(text);
  const line = parseFloat(css.lineHeight);
  if (!line) return null;
  // from the answers down, plus the pinned block's own padding and the gap above it: the same with or without the cue
  const below = pin.getBoundingClientRect().bottom - answers.getBoundingClientRect().top + 28;
  const room = window.innerHeight - below - (text.getBoundingClientRect().top + window.scrollY);
  if (text.scrollHeight <= room + 1) return null;
  const cue = 15 * 1.5 * (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--fz')) || 1) + 12;
  const lines = Math.floor((room - cue) / line);
  // fewer than 2 lines of room (a narrow window): better to scroll the page than a slit
  return lines < 2 ? null : lines * line;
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
  const pinned = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);
  const handInRef = useRef<HTMLButtonElement>(null);
  const finishing = useRef(false);

  useEffect(() => {
    shownAt.current = performance.now();
    // the first statement takes focus as every later one does, so V and F work at once (D-70, M-10)
    const id = requestAnimationFrame(() => textRef.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(id);
  }, []);

  // The statement must be readable to the end while the clock runs (UI-SPEC 4 fit rule). When it is longer than the room
  // above the pinned answers, only its text scrolls, in a box that ends on a whole line; the page itself stays still.
  const [box, setBox] = useState<number | null>(null);
  const [atEnd, setAtEnd] = useState(false);
  // the cue as a control (M-03, D-83): the whole statement shows, nothing is pinned and the page scrolls
  const [expanded, setExpanded] = useState(false);
  useLayoutEffect(() => {
    const text = textRef.current;
    if (!text) return;
    const fit = () => setBox(textRoom(text, pinned.current));
    fit();
    window.addEventListener('resize', fit);
    // the figure and the fonts load after the first paint and change the height
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(fit) : null;
    ro?.observe(document.body);
    if (pinned.current) ro?.observe(pinned.current);
    void document.fonts?.ready.then(fit);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', fit);
    };
  }, [index, expanded]);
  // read to the end: the cue goes. Measured again once the box has its height
  useLayoutEffect(() => {
    const text = textRef.current;
    if (!text || box === null) return;
    const onScroll = () => setAtEnd(text.scrollTop + text.clientHeight >= text.scrollHeight - 2);
    onScroll();
    text.addEventListener('scroll', onScroll, { passive: true });
    return () => text.removeEventListener('scroll', onScroll);
  }, [index, box]);
  const more = box !== null;

  const item = session.items[index];
  const answered = answers.filter((a) => a !== null).length;
  const blank = total - answered;
  const all = blank === 0;
  const last = index >= total - 1;

  const open = (i: number) => {
    // a new statement starts boxed again
    setExpanded(false);
    setIndex(Math.max(0, Math.min(total - 1, i)));
    shownAt.current = performance.now();
    requestAnimationFrame(() => textRef.current?.focus());
  };

  const choose = (choice: Choice) => {
    try {
      const r = api.answer({ sessionId: session.id, index, choice, ms: performance.now() - shownAt.current });
      setAnswers((prev) => prev.map((a, i) => (i === index ? choice : a)));
      r.saved.catch((e: unknown) => onSaveError(errText(e)));
      // as in practice: after the answer focus goes to "Next" (to "Hand in" on the last statement); the answer can still
      // be changed with Shift+Tab or a click
      requestAnimationFrame(() => (last ? handInRef : nextRef).current?.focus());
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
        try {
          if (timeUp) sessionStorage.setItem(TIME_UP_KEY, session.id);
          // a mock that was today's plan step: its debrief leaves out "it is early for mocks" (M-02)
          if (session.stepId) sessionStorage.setItem(FROM_PLAN_KEY, session.id);
        } catch {
          /* private mode: the debrief just skips the notice */
        }
        go('/debrief');
      } catch (e) {
        finishing.current = false;
        setBusy(false);
        onSaveError(errText(e));
      }
    },
    [session.id, session.stepId, onSaveError],
  );

  const onTimeUp = useCallback(() => {
    handInDialog.current?.close();
    announce(t('mock.timeUp'));
    void finish('handIn', true);
  }, [finish, t]);

  const onLeave = useCallback(() => void finish('leave'), [finish]);

  // the hand-in sheet says how many are answered and the time left, read when it opens (m-17)
  const [handInLeft, setHandInLeft] = useState<string | null>(null);
  const openHandIn = () => {
    setHandInLeft(session.deadline !== null ? mmss(session.deadline - Date.now()) : null);
    handInDialog.current?.showModal();
  };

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
        <div className={[styles.run, more ? styles.cued : '', expanded ? styles.expanded : ''].filter(Boolean).join(' ')} aria-busy={busy}>
          {/* at least three lines high, so VERO / FALSO, Next and the dots stay in one place for most statements;
              a statement that has to scroll keeps its own box of whole lines (D-47) */}
          <div
            className={box === null ? styles.stage : undefined}
            onKeyDown={(e) => {
              // V / F on the statement text, where focus lands on each statement (D-b)
              if (busy || e.target !== textRef.current) return;
              const c = answerKey(e, 'mock', api.prefs.get().keys);
              if (!c) return;
              e.preventDefault();
              choose(c);
            }}
          >
            <Statement
              key={item.qid}
              ref={textRef}
              text={item.text}
              figure={item.figure}
              onEnlarge={setFigure}
              side
              textHeight={box}
            />
          </div>
          <div ref={pinned} className={more ? `${styles.pinned} ${styles.more}` : styles.pinned}>
            {more && !expanded && (
              <button
                type="button"
                className={atEnd ? `${styles.moreCue} ${styles.read}` : styles.moreCue}
                onClick={() => {
                  setExpanded(true);
                  requestAnimationFrame(() => textRef.current?.focus());
                }}
              >
                {t('mock.moreBelow')}
              </button>
            )}
            <AnswerButtons mode="mock" chosen={answers[index] ?? null} onAnswer={choose} disabled={busy} keys={api.prefs.get().keys} />
            <div className={styles.actions}>
              {!last && (
                <Button ref={nextRef} variant={all ? 'outlined' : 'filled'} onClick={() => open(index + 1)} disabled={busy}>
                  {t('common.next')}
                </Button>
              )}
              <Button ref={handInRef} variant={all ? 'filled' : 'outlined'} onClick={openHandIn} disabled={busy}>
                {t('mock.handIn')}
              </Button>
            </div>
            <DotGrid answers={answers} current={index} onOpen={open} />
          </div>
        </div>
      </Page>

      <dialog ref={handInDialog} className={styles.sheet} aria-labelledby="mock-handin-title">
        <h2 id="mock-handin-title">{t('mock.handInTitle')}</h2>
        {handInLeft !== null && (
          <p data-testid="mock-handin-status">
            {all ? t('mock.handInAll', { total, time: handInLeft }) : t('mock.handInSome', { answered, total, time: handInLeft })}
          </p>
        )}
        {blank > 0 && <p>{t('mock.handInBlank', { count: blank })}</p>}
        <div className={styles.sheetActions}>
          {/* with blanks going back is the safe default; with all 30 answered, handing in is */}
          <Button variant={blank > 0 ? 'filled' : 'outlined'} onClick={() => handInDialog.current?.close()} autoFocus={blank > 0}>
            {t('mock.goBack')}
          </Button>
          <Button
            variant={blank > 0 ? 'outlined' : 'filled'}
            autoFocus={blank === 0}
            onClick={() => {
              handInDialog.current?.close();
              void finish('handIn');
            }}
          >
            {t('mock.handIn')}
          </Button>
        </div>
      </dialog>

      <Lightbox src={figure} onClose={() => setFigure(null)} />
    </>
  );
}

/**
 * 2 rows of 15 numbered dots (3 rows of 10 below 720px, with a legend). One tab stop; arrows (and Home/End) move,
 * Enter or click opens (UI-SPEC 11).
 */
function DotGrid({ answers, current, onOpen }: { answers: (Choice | null)[]; current: number; onOpen: (i: number) => void }) {
  const { t } = useT();
  const [focus, setFocus] = useState(current);
  const [seen, setSeen] = useState(current);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const n = answers.length;
  const narrow = useNarrow();
  const perRow = narrow ? PER_ROW_NARROW : PER_ROW;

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
    const step: Record<string, number> = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: perRow, ArrowUp: -perRow };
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
    <>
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
      {/* the narrow grid explains its three looks; the dots' names already say it to a screen reader */}
      {narrow && (
        <p className={styles.legend} aria-hidden="true" data-testid="mock-legend">
          <span>
            <span className={`${styles.key} ${styles.keyCurrent}`} />
            {t('mock.legendCurrent')}
          </span>
          <span>
            <span className={`${styles.key} ${styles.keyFilled}`} />
            {t('mock.legendAnswered')}
          </span>
          <span>
            <span className={styles.key} />
            {t('mock.legendOpen')}
          </span>
        </p>
      )}
    </>
  );
}
