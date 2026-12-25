// Practice session (UI-SPEC 5.6): statement, VERO / FALSO, the verdict panel with Why, then "Next".
// A session is state, not a URL: showSession() remembers the id for this tab, and a reload resumes it
// from the store at the first unanswered statement. Back and "Stop for now" leave to Today; nothing is lost.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  api,
  errorReviewOn,
  ISSUES_URL,
  getLatestOpenSession,
  getSessionView,
  getTraps,
  getWordHelp,
  hideWhy,
  isWhyHidden,
  openExternal,
  startErrorReview,
  wordUnits,
  type Choice,
  type RuleCardView,
  type SameRuleView,
  type SessionSummary,
  type SessionView,
  type WordHelp,
} from '../../app/api';
import { go } from '../../app/router';
import { type Key, type Translator, useT } from '../../i18n/t';
import { SessionBar } from '../session/SessionBar';
import { WordSheet } from '../session/WordSheet';
import { AnswerButtons, answerKey } from '../shared/AnswerButtons';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ErrorCard } from '../shared/ErrorCard';
import { Lightbox } from '../shared/Lightbox';
import { clearAnnouncement } from '../shared/LiveRegion';
import { Page } from '../shared/Page';
import { Statement } from '../shared/Statement';
import { tappable } from '../shared/StatementWords';
import { ChapterName } from '../shared/ChapterName';
import { SameRule } from '../shared/SameRule';
import { Verdict } from '../shared/Verdict';
import { WhyLine } from '../shared/WhyLine';
import styles from './Session.module.css';

const ACTIVE_KEY = 'vl.session';
const NO_WORDS: ReadonlySet<string> = new Set();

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

/** Reasons that are about one topic: the topic name goes in front ("Safe distance: one of your weakest topics."). */
const TOPIC_REASONS: ReadonlySet<string> = new Set(['shareTop', 'shareRank', 'share', 'explore', 'contrast', 'rules']);

/**
 * The reason sentence for a reason code (`reason.<code>`), or '' without one.
 * `withTopic: false` leaves the topic out, for places where the title just above already names it (Today).
 */
export function reasonText(
  t: Translator['t'],
  reason: string | null,
  topic: string | null,
  weight: number | null = null,
  { withTopic = true }: { withTopic?: boolean } = {},
): string {
  if (!reason) return '';
  // the rank sentences need the exam weight; without it they fall back to the plain weak-topic sentence
  const code = (reason === 'shareTop' || reason === 'shareRank') && weight === null ? 'share' : reason;
  const sentence = t(`reason.${code}` as Key, { count: weight ?? 0 });
  if (!topic || !withTopic || !TOPIC_REASONS.has(code)) return sentence;
  return `${topic}: ${sentence.charAt(0).toLocaleLowerCase()}${sentence.slice(1)}`;
}

/** Height of the soft fade drawn above the pinned "Next" (--s-4), and the clear room kept above it. */
const FADE = 16;
const CLEAR = 16;

/** The lowest point a line of text or a focused control may reach: above the pinned "Next", its fade and 16px. */
function clearFloor(pin: HTMLElement | null): number {
  if (!pin || getComputedStyle(pin).position !== 'fixed') return window.innerHeight;
  return pin.getBoundingClientRect().top - FADE - CLEAR;
}

/** The top of the fade over the pinned "Next" (the window's bottom when nothing is pinned): a card that starts below it
 *  is seen to go on under "Next"; one that starts above it, even inside the 16px clear room, sits half behind it. */
function fadeTop(pin: HTMLElement | null): number {
  if (!pin || getComputedStyle(pin).position !== 'fixed') return window.innerHeight;
  return pin.getBoundingClientRect().top - FADE;
}

const barBottom = (): number => document.querySelector('[data-session-bar]')?.getBoundingClientRect().bottom ?? 0;

/** Scroll a focused control in the verdict panel clear of the pinned "Next" and of the session bar. */
function keepClear(el: Element, pin: HTMLElement | null) {
  const r = el.getBoundingClientRect();
  const floor = clearFloor(pin);
  const top = barBottom() + CLEAR;
  if (r.bottom > floor) window.scrollBy({ top: r.bottom - floor, behavior: 'auto' });
  else if (r.top < top) window.scrollBy({ top: r.top - top, behavior: 'auto' });
}

/** How far the verdict panel is drawn below its place by its entrance slide (0 once the slide has ended). */
function slide(v: HTMLElement): number {
  const panel = v.firstElementChild;
  if (!(panel instanceof HTMLElement) || typeof DOMMatrixReadOnly !== 'function') return 0;
  const tf = getComputedStyle(panel).transform;
  if (!tf || tf === 'none') return 0;
  try {
    return new DOMMatrixReadOnly(tf).m42;
  } catch {
    return 0;
  }
}

/** Frames, and the time, the push below is checked again after the verdict shows. */
const HOLD_FRAMES = 12;
const HOLD_MS = 1500;

/**
 * Move the same-rule card down until, with the page scrolled to `rest`, its top sits at the top of the fade over the
 * pinned "Next" (w6 G4, D-78). The margin only grows. It is set at once, then again whenever the verdict or the card
 * changes size (figures, fonts), on the next frames and where the scroll comes to rest, so a late layout under load
 * cannot leave the card half behind "Next" (B-02). The learner comes first: the first key, tap, click or wheel ends the
 * hold, so a control focused in the card and scrolled clear of "Next" is never pushed back under it. Returns the cleanup.
 */
function holdBelowFade(card: HTMLElement, v: HTMLElement, pinRef: { current: HTMLElement | null }, rest: number): () => void {
  const push = () => {
    if (!card.isConnected) return;
    const fade = fadeTop(pinRef.current);
    let mt = parseFloat(getComputedStyle(card).marginTop) || 0;
    for (let k = 0; k < 3; k++) {
      // the card's top in the document, as laid out (the slide taken off), less where the page rests
      const top = card.getBoundingClientRect().top - slide(v) + window.scrollY - rest;
      const gap = fade + 1 - top;
      if (gap <= 0.5) break;
      mt += gap;
      card.style.marginTop = `${Math.ceil(mt)}px`;
    }
  };
  push();
  let frames = 0;
  let raf = 0;
  const tick = () => {
    push();
    if (++frames < HOLD_FRAMES) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(push) : null;
  ro?.observe(v);
  ro?.observe(card);
  const onEnd = () => push();
  window.addEventListener('scrollend', onEnd);
  const timers = [setTimeout(push, 450)];
  const INPUT = ['keydown', 'pointerdown', 'wheel', 'touchstart'] as const;
  const stop = () => {
    cancelAnimationFrame(raf);
    ro?.disconnect();
    window.removeEventListener('scrollend', onEnd);
    INPUT.forEach((e) => window.removeEventListener(e, stop, true));
    timers.forEach(clearTimeout);
  };
  INPUT.forEach((e) => window.addEventListener(e, stop, { capture: true, passive: true }));
  // the panel's slide (200ms) and a smooth scroll are long over by then
  timers.push(
    setTimeout(() => {
      push();
      stop();
    }, HOLD_MS),
  );
  return stop;
}

/** The first sentence only: the exam weight after it is already on Today, and the session bar is narrow. */
const firstSentence = (s: string): string => s.replace(/(\.)\s.*$/, '$1');

/** The topic without its Italian name in brackets, for the one-line session bar ("Right-of-way signs"). */
export function shortTopic(topic: string | null): string | null {
  return topic ? topic.replace(/\s*\([^)]*\)\s*$/, '') : null;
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
  /** A true statement on the same rule, after a wrong answer (D-56). */
  sameRule: SameRuleView | null;
  /** The statement has a figure (it may scroll up so an open Why is read in full). */
  figure: boolean;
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

/** The rule of a missed subtopic, before its first new statement in the error review (D-57). */
function RuleCard({ r }: { r: RuleCardView }) {
  const { t } = useT();
  return (
    <aside className={styles.rule} aria-label={t('errors.rule')} data-rule-card>
      <h2 className={styles.ruleTitle}>{r.title}</h2>
      {r.lines.map((x, i) => (
        <p key={i}>{x}</p>
      ))}
    </aside>
  );
}

export function Session() {
  const { t, lang } = useT();
  useSyncExternalStore(api.subscribe, api.version);
  const [start] = useState(initial);
  const [load, setLoad] = useState<Load>(start.load);
  const [index, setIndex] = useState(start.index);
  /** The statement the block was opened on: the bar gives the reason there, then only the topic (w6 G4). */
  const [blockStart, setBlockStart] = useState(start.index);
  const [chosen, setChosen] = useState<Choice | null>(null);
  const [shown, setShown] = useState<Shown | null>(null);
  const [finishing, setFinishing] = useState(false);
  const [figure, setFigure] = useState<string | null>(null);
  const shownAt = useRef(0);
  const nextRef = useRef<HTMLButtonElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const endRef = useRef<HTMLButtonElement>(null);
  const [word, setWord] = useState<WordHelp | null>(null);
  const report = useRef<HTMLDialogElement>(null);
  /** The same-rule card that holds a push (its marginTop), so it is cleared only when the card changes (B-02). */
  const pushed = useRef<HTMLElement | null>(null);
  /** IT pack: the words that have help in Italian (the trap words of traps.json); null until loaded, or in English. */
  const [helpWords, setHelpWords] = useState<ReadonlySet<string> | null>(null);
  const verdictRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const [more, setMore] = useState(false);
  /** Below 560px nothing is pinned: "Next" is past the panel, so a line says Enter goes on (200% zoom, w6 G4). */
  const [enterCue, setEnterCue] = useState(false);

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
    if (!shown) return;
    nextRef.current?.focus({ preventScroll: true });
    // When the verdict runs under the pinned "Next" and its fade, scroll it up, but never the statement out of view:
    // the learner reads the wrong statement next to its explanation. Two exceptions: an open Why must be read in full,
    // so with a figure the page may go up until the verdict line meets the session bar (D-45); and a statement so long
    // that the verdict line itself is hidden may lose its first lines.
    const v = verdictRef.current;
    if (!v) return;
    const stops: (() => void)[] = [];
    // the panel slides in (verdict-in, 8px): everything inside it is measured where it lands, not where it is drawn
    // now, so what is worked out here still holds once the slide ends, however late this effect runs (B-02)
    const at = (el: Element) => {
      const r = el.getBoundingClientRect();
      const s = slide(v);
      return { top: r.top - s, bottom: r.bottom - s };
    };
    const box = v.getBoundingClientRect();
    const floor = clearFloor(pinRef.current);
    const bar = barBottom();
    const first = v.querySelector('p');
    const line = first ? at(first).bottom : box.top;
    const stage = v.parentElement?.getBoundingClientRect().top ?? box.top;
    const keepTop = stage - bar - 4;
    let by = Math.min(box.bottom - floor, keepTop);
    const body = v.querySelector('details[open] [data-why-body]');
    const need = body ? at(body).bottom - floor : 0;
    if (need > by) by = shown.figure ? Math.min(need, box.top - bar - 8) : Math.max(by, Math.min(need, keepTop));
    const lineMin = line + 8 - floor;
    by = Math.max(by, lineMin);
    // the "True, on the same rule" card (D-56) is read in full when the statement can stay in view (D-45). It never
    // pushes the statement under the session bar, and it never sits half behind the pinned "Next": when its heading and
    // two lines cannot clear the fade, it starts below the fade and the fade says there is more (w6 G4)
    const card = v.querySelector('[data-same-rule]');
    if (card instanceof HTMLElement) {
      // a push belongs to its card: cleared only when the card is another one, never under a card it still holds up
      if (pushed.current !== card) {
        if (pushed.current) pushed.current.style.marginTop = '';
        card.style.marginTop = '';
        pushed.current = card;
      }
      const c = at(card);
      by = Math.max(by, Math.min(c.bottom - floor, keepTop));
      const h2 = card.querySelector('h2');
      const head = Math.min((h2 ? at(h2).bottom : c.top + 24) + 2 * 24, c.bottom);
      // "below the fade" is below the fade's top, not below the clear room over it: a card whose top came to rest in
      // those 16px had its heading under the fade and was left there (B-02, seen at 1024x640, largest text)
      const fade = fadeTop(pinRef.current);
      if (c.top - by < fade && head - by > floor + 1) {
        const below = c.top - fade - 1;
        if (below >= Math.max(lineMin, 0)) by = Math.min(by, below);
        else {
          // the card already starts above the fade with no scroll at all. Its heading and two lines are brought clear
          // as far as the statement allows (w5-r1-ux M1); a short statement never goes under the bar for it (D-45,
          // D-78). When that is not enough, the card moves down to start below the fade, which says there is more
          by = Math.max(by, Math.min(head - floor, Math.max(keepTop, lineMin)));
          if (head - by > floor + 1) {
            // where the verdict scroll comes to rest, in document coordinates
            const rest = window.scrollY + Math.max(by, 0);
            stops.push(holdBelowFade(card, v, pinRef, rest));
          }
        }
      }
    }
    if (by > 0) {
      const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      window.scrollBy({ top: by, behavior: smooth ? 'smooth' : 'auto' });
    }
    // nothing pinned and "Next" below the window: the cue under the verdict line says Enter goes on
    const pinned = !!pinRef.current && getComputedStyle(pinRef.current).position === 'fixed';
    const nb = nextRef.current?.getBoundingClientRect();
    setEnterCue(!pinned && !!nb && nb.bottom - Math.max(by, 0) > window.innerHeight);
    return () => stops.forEach((f) => f());
  }, [shown]);
  // While "Next" is pinned, a control that takes focus in the panel must sit clear of it and of its fade, so the
  // focus ring is always seen (US-18, UI-SPEC 11). The browser's own focus scroll honours scroll-padding.
  useEffect(() => {
    if (!shown) return;
    const root = document.documentElement;
    const pin = pinRef.current;
    if (!pin || getComputedStyle(pin).position !== 'fixed') return;
    root.style.scrollPaddingBottom = `${pin.offsetHeight + FADE + CLEAR}px`;
    root.style.scrollPaddingTop = `${barBottom() + CLEAR}px`;
    return () => {
      root.style.scrollPaddingBottom = '';
      root.style.scrollPaddingTop = '';
    };
  }, [shown]);
  // the fade above "Next" shows only while part of the page is still below the fold
  useEffect(() => {
    if (!shown) return;
    const check = () => {
      const root = document.documentElement;
      setMore(window.scrollY + window.innerHeight < root.scrollHeight - 4);
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
    };
  }, [shown]);
  // focus on the statement text, the first one of the block included, as the check does, so V and F work at once
  // (D-70, M-10). It runs after the Page's own focus on its heading (a child's effect runs first)
  const viewId = load.state === 'ready' ? load.view.id : null;
  useEffect(() => {
    clearAnnouncement(); // the last verdict belongs to the previous statement
    textRef.current?.focus();
    shownAt.current = performance.now();
  }, [index, viewId]);
  // the IT pack underlines only the words that have help in Italian: the trap words, and words with an Italian gloss
  // once one ships (M-04). English keeps every content word tappable (glossary)
  useEffect(() => {
    if (lang !== 'it') return;
    let live = true;
    void getTraps().then(
      (tr) => live && setHelpWords(new Set((tr?.words ?? []).map((w) => w.w))),
      () => live && setHelpWords(NO_WORDS),
    );
    return () => {
      live = false;
    };
  }, [lang]);
  useEffect(() => {
    if (load.state !== 'ended') return;
    clearAnnouncement(); // the session is over: no verdict outlives it
    endRef.current?.focus();
  }, [load.state]);

  if (load.state === 'loading')
    return (
      <Page title="screen.session" strip>
        <Loading />
      </Page>
    );

  if (load.state === 'none')
    return (
      <Page title="screen.session" strip>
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
      <Page title="screen.session" strip>
        <ErrorCard message={t(load.message)} actionLabel={t('daily.backToday')} onAction={() => go('/today')} details={load.detail} />
      </Page>
    );

  if (load.state === 'ended') {
    const { summary } = load;
    return (
      <Page title="screen.session" strip>
        <Card>
          <p className={styles.endLine}>{t('daily.session.end', { done: summary.answered, right: summary.correct })}</p>
          {/* where the wrong ones went (G1 U-09): a link, so the card keeps its one button */}
          {summary.correct < summary.answered && (
            <p data-testid="end-saved">
              {t('daily.session.endErrors', { count: summary.answered - summary.correct })} <a href="#/mistakes">{t('daily.session.toMistakes')}</a>
            </p>
          )}
          <div className={styles.endActions}>
            {/* the error review (D-57), only when it is on and the session had errors; never after an error review */}
            {errorReviewOn('practice') && load.view && load.view.reason !== 'errors' && summary.correct < summary.answered && (
              <Button
                variant="filled"
                onClick={() =>
                  void startErrorReview({ sessionId: load.view!.id }).then(
                    (v) => {
                      // the same screen goes on with the new session
                      try {
                        sessionStorage.setItem(ACTIVE_KEY, v.id);
                      } catch {
                        /* private mode */
                      }
                      setChosen(null);
                      setShown(null);
                      setIndex(0);
                      setBlockStart(0);
                      setLoad({ state: 'ready', view: v });
                    },
                    () => go('/today'),
                  )
                }
              >
                {t('errors.practise')}
              </Button>
            )}
            <Button ref={endRef} variant={errorReviewOn('practice') && load.view?.reason !== 'errors' && summary.correct < summary.answered ? 'outlined' : 'filled'} onClick={() => go('/today')}>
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
  // the reason is read once, on the block's first statement; after that the bar names only the topic
  // a words review has no reason and no topic: the bar says what it is (w6 G4)
  const barLabel =
    view.stepId === 'review-words'
      ? t('daily.session.words')
      : index === blockStart
        ? firstSentence(reasonText(t, view.reason, shortTopic(view.topic), view.weight))
        : (shortTopic(view.topic) ?? '');
  // practice on one chosen topic (Practice tab) has no step, so no reason and no topic: the bar names the chapter, in
  // English with the Italian name in brackets for EN users (m-27)
  const chapter = !view.stepId && view.reason === null && view.items.every((x) => x.chapter === item.chapter) ? api.topicName(item.chapter) : '';
  const label = barLabel ? barLabel : chapter ? <ChapterName name={chapter} /> : undefined;

  const onAnswer = (choice: Choice) => {
    if (shown) return;
    const r = api.answer({ sessionId: view.id, index, choice, ms: performance.now() - shownAt.current });
    setChosen(choice);
    setShown({ correct: r.correct, answerTrue: r.answerTrue, why: r.why, meaning: r.meaning, sameRule: r.sameRule ?? null, figure: item.figure !== null });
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
    setLoad({ state: 'ready', view: next });
    setChosen(null);
    setShown(null);
    setEnterCue(false);
    setIndex(index + 1);
  };

  const openWord = (key: string) => {
    void getWordHelp(key).then(setWord, () => undefined);
  };

  const issueHref = () => {
    const q = new URLSearchParams({
      title: `Explanation looks wrong: ${item.qid}`,
      body: `Question: ${item.qid}\nPack: why.${lang}\nLanguage: ${lang}\nApp version: ${import.meta.env.VITE_APP_VERSION ?? 'dev'}`,
    });
    return `${ISSUES_URL}/new?${q.toString()}`;
  };

  return (
    <>
      <SessionBar n={answered} total={total} countText={t('session.progress', { n: index + 1, total })} label={label} labelText={barLabel || chapter || undefined} exit="pause" onStop={() => go('/today')} />
      <Page title="screen.session" session>
        <div
          className={shown ? `${styles.stage} ${styles.answered}` : styles.stage}
          onKeyDown={(e) => {
            // V / F on the statement text, where focus lands on each new statement (D-b)
            if (shown || e.target !== textRef.current) return;
            const c = answerKey(e, 'practice', keys);
            if (!c) return;
            e.preventDefault();
            onAnswer(c);
          }}
        >
          {view.rules?.[index] && <RuleCard r={view.rules[index]!} />}
          <Statement key={item.qid} ref={textRef} text={item.text} figure={item.figure} onEnlarge={setFigure} words={shown ? wordUnits(item.text) : null} onWord={openWord} helpWords={lang === 'it' ? (helpWords ?? NO_WORDS) : null} />
          <div className={styles.answers}>
            <AnswerButtons mode="practice" chosen={chosen} onAnswer={onAnswer} disabled={!!shown} revealed={!!shown} keys={keys} />
          </div>
          {shown && (
            <div
              ref={verdictRef}
              className={styles.verdict}
              onFocus={(e) => {
                const el = e.target;
                // after the browser's own focus scroll, so the check measures the final place
                requestAnimationFrame(() => keepClear(el, pinRef.current));
              }}
            >
            <Verdict correct={shown.correct} answerTrue={shown.answerTrue}>
              {enterCue && (
                <p className={styles.cue} aria-hidden="true" data-enter-cue>
                  {t('session.enterCue', { next: isLast ? t('common.finish') : t('common.next') })}
                </p>
              )}
              {/* under the verdict line, next to the statement it is about (G1) */}
              {/* M-04: in Italian the underlined words have help but no meaning, so the hint only offers to save one,
                  and a statement with no word to tap has no hint (D-85) */}
              {lang !== 'it' ? (
                <p className={styles.small}>{t('word.hint')}</p>
              ) : (
                wordUnits(item.text).some((u) => tappable(u, helpWords ?? NO_WORDS)) && <p className={styles.small}>{t('word.hintSave')}</p>
              )}
              <WhyLine
                key={item.qid}
                why={hidden ? null : shown.why}
                meaning={shown.meaning}
                defaultOpen={!shown.correct}
                onReport={() => report.current?.showModal?.()}
              />
              {shown.sameRule && <SameRule s={shown.sameRule} onEnlarge={setFigure} />}
            </Verdict>
            </div>
          )}
        </div>
        {shown && (
          <div ref={pinRef} className={more ? `${styles.pin} ${styles.more}` : styles.pin}>
            <Button ref={nextRef} variant="filled" onClick={onNext} disabled={finishing}>
              {isLast ? t('common.finish') : t('common.next')}
            </Button>
          </div>
        )}
      </Page>

      <Lightbox src={figure} onClose={() => setFigure(null)} />
      <WordSheet help={word} qid={item.qid} onClose={() => setWord(null)} />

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
          <Button variant="text" className={styles.closeSheet} onClick={() => report.current?.close()}>
            {t('common.close')}
          </Button>
        </div>
      </dialog>
    </>
  );
}
