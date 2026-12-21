// Practice session (UI-SPEC 5.6): statement, VERO / FALSO, the verdict panel with Why, then "Next".
// A session is state, not a URL: showSession() remembers the id for this tab, and a reload resumes it
// from the store at the first unanswered statement. Back and "Stop for now" leave to Today; nothing is lost.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  api,
  ISSUES_URL,
  getLatestOpenSession,
  getSessionView,
  hideWhy,
  isWhyHidden,
  openExternal,
  type Choice,
  type SessionSummary,
  type SessionView,
} from '../../app/api';
import { go } from '../../app/router';
import { type Key, type Translator, useT } from '../../i18n/t';
import { SessionBar } from '../session/SessionBar';
import { AnswerButtons } from '../shared/AnswerButtons';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ErrorCard } from '../shared/ErrorCard';
import { Page } from '../shared/Page';
import { Statement } from '../shared/Statement';
import { Verdict } from '../shared/Verdict';
import { WhyLine } from '../shared/WhyLine';
import styles from './Session.module.css';

const ACTIVE_KEY = 'vl.session';

/** Open the Session screen on this session (used by Today, Debrief and the Practice tab). */
export function showSession(id: string): void {
  try {
    sessionStorage.setItem(ACTIVE_KEY, id);
  } catch {
    /* private mode: the screen falls back to the open practice session */
  }
  go('/session');
}

function activeId(): string | null {
  try {
    return sessionStorage.getItem(ACTIVE_KEY);
  } catch {
    return null;
  }
}

function clearActive() {
  try {
    sessionStorage.removeItem(ACTIVE_KEY);
  } catch {
    /* ignore */
  }
}

/** The reason sentence for a reason code (`reason.<code>`), or '' without one. */
export function reasonText(t: Translator['t'], reason: string | null, topic: string | null): string {
  return reason ? t(`reason.${reason}` as Key, { topic: topic ?? '' }) : '';
}

/** A grey block skeleton of the column, shown only after 300ms (UI-SPEC section 4). No spinner. */
export function Loading({ rows = 3 }: { rows?: number }) {
  const { t } = useT();
  const [show, setShow] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setShow(true), 300);
    return () => clearTimeout(id);
  }, []);
  if (!show) return null;
  return (
    <div className={styles.skeleton} aria-busy="true" data-testid="skeleton">
      <span className="sr-only">{t('common.loading')}</span>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={styles.block} aria-hidden="true" />
      ))}
    </div>
  );
}

interface Shown {
  correct: boolean;
  answerTrue: boolean;
  why: string | null;
  meaning: string | null;
}

type Load =
  | { state: 'loading'; finish: SessionView | null }
  | { state: 'none' }
  | { state: 'ready'; view: SessionView }
  | { state: 'ended'; view: SessionView | null; summary: SessionSummary }
  | { state: 'error'; message: Key; detail: string };

const firstOpen = (v: SessionView) => {
  const i = v.answers.findIndex((a) => a === null);
  return i < 0 ? v.items.length : i;
};

const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));

/** Find the session: the one this tab opened, else the latest open practice (after a reload), else nothing. */
function initial(): { load: Load; index: number } {
  const id = activeId();
  const v = (id ? getSessionView(id) : null) ?? getLatestOpenSession('practice');
  if (!v || v.kind !== 'practice' || v.items.length === 0) return { load: { state: 'none' }, index: 0 };
  const at = firstOpen(v);
  // every statement answered (closed mid-finish): finish it on mount, show the skeleton meanwhile
  if (at >= v.items.length) return { load: { state: 'loading', finish: v }, index: v.items.length - 1 };
  return { load: { state: 'ready', view: v }, index: at };
}

export function Session() {
  const { t, lang } = useT();
  useSyncExternalStore(api.subscribe, api.version);
  const [start] = useState(initial);
  const [load, setLoad] = useState<Load>(start.load);
  const [index, setIndex] = useState(start.index);
  const [chosen, setChosen] = useState<Choice | null>(null);
  const [shown, setShown] = useState<Shown | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [figure, setFigure] = useState<string | null>(null);
  const shownAt = useRef(0);
  const nextRef = useRef<HTMLButtonElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const endRef = useRef<HTMLButtonElement>(null);
  const lightbox = useRef<HTMLDialogElement>(null);
  const report = useRef<HTMLDialogElement>(null);
  const moved = useRef(false);

  const finish = useCallback(
    (v: SessionView) =>
      api.finishSession(v.id, 'done').then(
        (summary) => {
          clearActive();
          setFinishing(false);
          setLoad({ state: 'ended', view: v, summary });
        },
        (e: unknown) => {
          setFinishing(false);
          setLoad({ state: 'error', message: 'daily.session.saveError', detail: errText(e) });
        },
      ),
    [],
  );

  const pending = start.load.state === 'loading' ? start.load.finish : null;
  useEffect(() => {
    if (pending) void finish(pending);
  }, [pending, finish]);

  // focus: "Next" after the answer; the statement after "Next"; the one button on the end card
  useEffect(() => {
    if (shown) nextRef.current?.focus();
  }, [shown]);
  useEffect(() => {
    if (moved.current) textRef.current?.focus();
    shownAt.current = Date.now();
  }, [index]);
  useEffect(() => {
    if (load.state === 'ended') endRef.current?.focus();
  }, [load.state]);

  if (load.state === 'loading')
    return (
      <Page title="screen.session">
        <Loading />
      </Page>
    );

  if (load.state === 'none')
    return (
      <Page title="screen.session">
        <Card>
          <p>{t('daily.session.none')}</p>
          <div>
            <Button variant="filled" onClick={() => go('/today')}>
              {t('daily.backToday')}
            </Button>
          </div>
        </Card>
      </Page>
    );

  if (load.state === 'error')
    return (
      <Page title="screen.session">
        <ErrorCard message={t(load.message)} actionLabel={t('daily.backToday')} onAction={() => go('/today')} details={load.detail} />
      </Page>
    );

  if (load.state === 'ended') {
    const { summary } = load;
    return (
      <Page title="screen.session">
        <Card>
          <p className={styles.endLine}>{t('daily.session.end', { done: summary.answered, right: summary.correct })}</p>
          <div>
            <Button ref={endRef} variant="filled" onClick={() => go('/today')}>
              {t('daily.backToday')}
            </Button>
          </div>
        </Card>
      </Page>
    );
  }

  const { view } = load;
  const item = view.items[index];
  if (!item) return null;
  const total = view.items.length;
  const isLast = index >= total - 1;
  const answered = view.answers.filter((a) => a !== null).length + (shown && view.answers[index] === null ? 1 : 0);
  const keys = api.prefs.get().keys;
  const hidden = isWhyHidden(item.qid);

  const onAnswer = (choice: Choice) => {
    if (shown) return;
    const r = api.answer({ sessionId: view.id, index, choice, ms: Date.now() - shownAt.current });
    setChosen(choice);
    setShown({ correct: r.correct, answerTrue: r.answerTrue, why: r.why, meaning: r.meaning });
    r.saved.catch((e: unknown) => setLoad({ state: 'error', message: 'daily.session.saveError', detail: errText(e) }));
  };

  const onNext = () => {
    const answers = view.answers.slice();
    answers[index] = chosen;
    const next: SessionView = { ...view, answers };
    if (isLast) {
      setFinishing(true);
      void finish(next);
      return;
    }
    moved.current = true;
    setLoad({ state: 'ready', view: next });
    setChosen(null);
    setShown(null);
    setIndex(index + 1);
  };

  const enlarge = (src: string) => {
    setFigure(src);
    lightbox.current?.showModal?.();
  };

  const issueHref = () => {
    const q = new URLSearchParams({
      title: `Explanation looks wrong: ${item.qid}`,
      body: `Question: ${item.qid}\nLanguage: ${lang}\nApp version: ${import.meta.env.VITE_APP_VERSION ?? 'dev'}`,
    });
    return `${ISSUES_URL}/new?${q.toString()}`;
  };

  return (
    <>
      <SessionBar n={answered} total={total} label={reasonText(t, view.reason, view.topic) || undefined} exit="pause" onStop={() => go('/today')} />
      <Page title="screen.session" heading={<span className="sr-only">{t('screen.session')}</span>}>
        <div className={styles.stage}>
          <Statement key={item.qid} ref={textRef} text={item.text} figure={item.figure} onEnlarge={enlarge} />
          <div className={styles.answers}>
            <AnswerButtons mode="practice" chosen={chosen} onAnswer={onAnswer} disabled={!!shown} keys={keys} />
          </div>
          {shown && (
            <Verdict correct={shown.correct} answerTrue={shown.answerTrue}>
              <WhyLine
                key={item.qid}
                why={hidden ? null : shown.why}
                meaning={shown.meaning}
                defaultOpen={!shown.correct}
                onReport={() => report.current?.showModal?.()}
              />
            </Verdict>
          )}
        </div>
        {shown && (
          <div className={styles.pin}>
            <Button ref={nextRef} variant="filled" onClick={onNext} disabled={finishing}>
              {isLast ? t('common.finish') : t('common.next')}
            </Button>
          </div>
        )}
      </Page>

      <dialog ref={lightbox} className={styles.lightbox} aria-label={t('daily.lightbox')} onClose={() => setFigure(null)}>
        {figure && <img src={figure} alt={t('statement.figure')} className={styles.big} />}
        <Button onClick={() => lightbox.current?.close()} autoFocus>
          {t('common.close')}
        </Button>
      </dialog>

      <dialog ref={report} aria-labelledby="report-title" className={styles.sheet}>
        <h2 id="report-title">{t('why.report')}</h2>
        <div className={styles.sheetActions}>
          <Button
            variant="filled"
            onClick={() => {
              report.current?.close();
              void hideWhy(item.qid);
            }}
          >
            {t('daily.report.hide')}
          </Button>
          <Button
            onClick={() => {
              report.current?.close();
              void openExternal(issueHref());
            }}
          >
            {t('daily.report.github')}
          </Button>
          <p className={styles.small}>{t('daily.report.sends')}</p>
          <Button variant="text" onClick={() => report.current?.close()}>
            {t('common.close')}
          </Button>
        </div>
      </dialog>
    </>
  );
}
