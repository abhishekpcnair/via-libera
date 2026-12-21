// Today (UI-SPEC 5.5): the daily route. Only the next step is an open card with the one filled button.
// Done steps collapse to a ticked line, later steps are closed lines. First-run hints (D-30) are inline.
// Around the route: "Welcome back", the pace line, one notice at most (D-29: goal → backup → install; none on day
// one or while a hint is open) and the quiet offline line.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  api,
  dismissTodayNotice,
  figuresReady,
  getTodayExtras,
  keepGoalPlan,
  markBackupSaved,
  promptInstall,
  saveBackupFile,
  type GoalStatus,
  type TodayExtras,
  type TodayNotice,
  type TodayStep,
  type TodayView,
} from '../../app/api';
import { go, pathOf } from '../../app/router';
import { type Translator, useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ErrorCard } from '../shared/ErrorCard';
import { announce } from '../shared/LiveRegion';
import { Page } from '../shared/Page';
import { RouteSteps, type RouteStep } from '../shared/RouteSteps';
import { FirstRunHint, useCurrentHint } from './FirstRunHints';
import { Loading, reasonText, showSession } from './Session';
import styles from './Today.module.css';

type Load = { state: 'loading' } | { state: 'ready'; view: TodayView } | { state: 'error'; detail: string };

const OFFLINE_SHOWN_KEY = 'vl.offlineReadyShown';
const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));

export function stepTitle(t: Translator['t'], s: TodayStep): string {
  switch (s.kind) {
    case 'check':
      return t('step.check', { n: s.answered, total: s.size });
    case 'practice':
      return s.topic ? t('daily.step.practiceTopic', { topic: s.topic }) : t('step.practice');
    case 'due':
      return t('step.due');
    case 'mock':
      return t('step.mock');
    case 'rules':
      return t('step.rules');
  }
}

export function stepSize(t: Translator['t'], s: TodayStep): string {
  if (s.kind === 'mock') return t('daily.size.mock');
  if (s.kind === 'rules') return t('daily.size.rules', { count: s.minutes });
  const count = s.kind === 'check' ? Math.max(0, s.size - s.answered) : s.size;
  return t('route.size', { count, min: s.minutes });
}

function stepAction(t: Translator['t'], s: TodayStep): string {
  if (s.kind === 'mock' && s.msLeft !== null) return t('daily.continueMock', { count: Math.max(1, Math.ceil(s.msLeft / 60_000)) });
  return s.answered > 0 ? t('common.continue') : t('common.start');
}

/** "Getting ready to work without internet…" while the offline cache fills, then "Ready…" once. Nothing if it is quick. */
function useOfflineLine(): 'pending' | 'ready' | null {
  const [line, setLine] = useState<'pending' | 'ready' | null>(null);
  useEffect(() => {
    let alive = true;
    let waiting = false;
    const timer = setTimeout(() => {
      waiting = true;
      if (alive) setLine('pending');
    }, 300);
    figuresReady().then(
      () => {
        clearTimeout(timer);
        if (!alive || !waiting) return;
        let shown = false;
        try {
          shown = localStorage.getItem(OFFLINE_SHOWN_KEY) === '1';
          localStorage.setItem(OFFLINE_SHOWN_KEY, '1');
        } catch {
          /* private mode */
        }
        setLine(shown ? null : 'ready');
      },
      () => clearTimeout(timer),
    );
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, []);
  return line;
}

// ---------- the notice slot ----------

function GoalNotice({ goal }: { goal: GoalStatus }) {
  const { t, fmtDate } = useT();
  const [busy, setBusy] = useState(false);
  const act = (f: () => Promise<unknown>) => async () => {
    setBusy(true);
    try {
      await f();
    } finally {
      setBusy(false);
    }
  };
  if (goal.kind === 'past')
    return (
      <Card tone="check" as="aside" aria-label={t('daily.notice.label')} data-testid="notice-goal">
        <p>{t('review.goal.past')}</p>
        <div className={styles.actions}>
          <Button variant="outlined" onClick={() => go('/settings')}>
            {t('review.goal.setDate')}
          </Button>
        </div>
      </Card>
    );
  return (
    <Card tone="check" as="aside" aria-label={t('daily.notice.label')} data-testid="notice-goal">
      <p>{t('review.goal.behind', { minutes: goal.minutes, date: fmtDate(goal.examDate ?? '') })}</p>
      <div className={styles.actions}>
        {goal.needMinutes !== null && (
          <Button variant="outlined" disabled={busy} onClick={act(() => api.prefs.set({ minutes: goal.needMinutes as number }))}>
            {t('review.goal.study', { minutes: goal.needMinutes })}
          </Button>
        )}
        {goal.moveTo && (
          <Button variant="outlined" disabled={busy} onClick={act(() => api.prefs.set({ examDate: goal.moveTo }))}>
            {t('review.goal.move', { date: fmtDate(goal.moveTo) })}
          </Button>
        )}
      </div>
      {goal.moveTo && <p className={styles.helper}>{t('review.goal.moveHelp')}</p>}
      <div>
        <Button variant="text" disabled={busy} onClick={act(keepGoalPlan)}>
          {t('review.goal.keep')}
        </Button>
      </div>
    </Card>
  );
}

function BackupNotice({ onGone }: { onGone: () => void }) {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const save = async () => {
    setBusy(true);
    setMsg(null);
    try {
      const r = await saveBackupFile();
      if (r.where === 'cancelled') {
        setMsg(t('settings.backup.cancelled'));
        setBusy(false);
        return;
      }
      await markBackupSaved();
      const text =
        r.where === 'downloads' ? t('settings.backup.savedDownloads', { file: r.fileName }) : t('settings.backup.savedChosen', { file: r.fileName });
      announce(text);
      onGone();
    } catch {
      setMsg(t('settings.backup.saveFailed'));
      setBusy(false);
    }
  };
  return (
    <Card tone="check" as="aside" aria-label={t('daily.notice.label')} data-testid="notice-backup">
      <p>{t('daily.notice.backup')}</p>
      <div className={styles.actions}>
        <Button variant="outlined" disabled={busy} onClick={() => void save()}>
          {t('settings.backup.save')}
        </Button>
        <Button variant="text" disabled={busy} onClick={() => void dismissTodayNotice('backup').finally(onGone)}>
          {t('daily.notice.notNow')}
        </Button>
      </div>
      {msg && (
        <p className={styles.helper} role="status">
          {msg}
        </p>
      )}
    </Card>
  );
}

function InstallNotice({ onGone }: { onGone: () => void }) {
  const { t } = useT();
  const [busy, setBusy] = useState(false);
  const install = async () => {
    setBusy(true);
    try {
      await promptInstall();
    } finally {
      onGone();
    }
  };
  return (
    <Card as="aside" aria-label={t('daily.notice.label')} data-testid="notice-install">
      <p>{t('daily.notice.install')}</p>
      <div className={styles.actions}>
        <Button variant="outlined" disabled={busy} onClick={() => void install()}>
          {t('settings.help.install')}
        </Button>
        <Button variant="text" disabled={busy} onClick={() => void dismissTodayNotice('install').finally(onGone)}>
          {t('daily.notice.notNow')}
        </Button>
      </div>
    </Card>
  );
}

function NoticeSlot({ extras }: { extras: TodayExtras }) {
  const [gone, setGone] = useState<TodayNotice | null>(null);
  const notice = extras.notice;
  if (!notice || gone === notice) return null;
  const hide = () => setGone(notice);
  if (notice === 'goal') return <GoalNotice goal={extras.goal} />;
  if (notice === 'backup') return <BackupNotice onGone={hide} />;
  return <InstallNotice onGone={hide} />;
}

// ---------- "Restored: N answers." after a restore from Welcome, shown once ----------

const RESTORED_KEY = 'vl.restored';

/** Welcome calls this after a restore; Today shows the confirmation once, in the restored language. */
export function noteRestored(answers: number): void {
  try {
    sessionStorage.setItem(RESTORED_KEY, String(answers));
  } catch {
    /* private mode: no confirmation line */
  }
}

function peekRestored(): number | null {
  try {
    const v = sessionStorage.getItem(RESTORED_KEY);
    if (v === null) return null;
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  } catch {
    return null;
  }
}

// ---------- the screen ----------

export function Today() {
  const { t, fmtDate } = useT();
  const version = useSyncExternalStore(api.subscribe, api.version);
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [extras, setExtras] = useState<TodayExtras | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const hint = useCurrentHint();
  const offline = useOfflineLine();
  const errorRef = useRef<HTMLDivElement>(null);
  const [restored] = useState(peekRestored);
  const restoredText =
    restored === null ? null : restored > 0 ? t('settings.restore.done', { count: restored }) : t('settings.restore.unchanged');

  const said = useRef(false);
  useEffect(() => {
    if (!restoredText || said.current) return;
    said.current = true;
    try {
      sessionStorage.removeItem(RESTORED_KEY);
    } catch {
      /* ignore */
    }
    announce(restoredText);
  }, [restoredText]);

  useEffect(() => {
    let alive = true;
    api.getToday().then(
      (view) => alive && setLoad({ state: 'ready', view }),
      (e: unknown) => alive && setLoad({ state: 'error', detail: errText(e) }),
    );
    // the extras are optional: if they fail, Today still shows the route
    getTodayExtras().then(
      (x) => alive && setExtras(x),
      () => alive && setExtras(null),
    );
    return () => {
      alive = false;
    };
  }, [version, attempt]);

  useEffect(() => {
    if (startError) errorRef.current?.querySelector('button')?.focus();
  }, [startError]);

  const start = useCallback(async (s: TodayStep) => {
    if (s.kind === 'check') return go('/check');
    if (s.kind === 'rules') return go(pathOf('revision', { chapter: s.chapter ?? 0 }));
    // the Mock screen shows the confirm card (or resumes the running mock) and links the plan step
    if (s.kind === 'mock') return go('/mock');
    setBusy(true);
    setStartError(null);
    try {
      const v = await api.startSession({ kind: 'step', stepId: s.id });
      showSession(v.id);
    } catch (e) {
      setStartError(errText(e));
      setBusy(false);
    }
  }, []);

  if (load.state === 'loading')
    return (
      <Page title="screen.today">
        <Loading />
      </Page>
    );

  if (load.state === 'error')
    return (
      <Page title="screen.today">
        <ErrorCard
          message={t('daily.today.error')}
          safe
          actionLabel={t('common.tryAgain')}
          onAction={() => {
            setLoad({ state: 'loading' });
            setAttempt((n) => n + 1);
          }}
          details={load.detail}
        />
      </Page>
    );

  const { view } = load;
  const left = view.steps.filter((s) => s.state !== 'done');
  const showNotice = hint === null && extras !== null;
  const offlineLine = offline && (
    <p className={styles.quiet} role="status">
      {offline === 'pending' ? t('daily.offline.pending') : t('daily.offline.ready')}
    </p>
  );
  const welcome = extras?.welcomeBack && <p className={styles.lead}>{t('daily.welcomeBack')}</p>;

  if (view.done || left.length === 0)
    return (
      <Page title="screen.today">
        <div className={styles.stack}>
          {welcome}
          <Card>
            <p className={styles.lead}>{t('daily.today.done')}</p>
            <div>
              <Button variant="outlined" onClick={() => go('/practice')}>
                {t('daily.today.more')}
              </Button>
            </div>
          </Card>
          {showNotice && <NoticeSlot extras={extras} />}
          {offlineLine}
        </div>
      </Page>
    );

  const steps: RouteStep[] = view.steps.map((s) => {
    const base: RouteStep = { id: s.id, title: stepTitle(t, s), state: s.state };
    if (s.state !== 'next') return base;
    return {
      ...base,
      // the title already names the topic: the reason line does not say it again
      reason: reasonText(t, s.reason, s.topic, s.weight, { withTopic: !(s.topic && base.title.includes(s.topic)) }),
      size: stepSize(t, s),
      action: (
        <Button variant="filled" onClick={() => void start(s)} disabled={busy}>
          {stepAction(t, s)}
        </Button>
      ),
      hint: <FirstRunHint at="next" />,
      reasonHint: <FirstRunHint at="reason" />,
    };
  });

  return (
    <Page title="screen.today">
      <div className={styles.stack}>
        {welcome}
        {restoredText && <p className={styles.quiet}>{restoredText}</p>}
        <p className={styles.lead}>{t('daily.today.summary', { count: left.length, min: view.minutesLeft })}</p>
        {startError && (
          <div ref={errorRef}>
            <ErrorCard
              message={t('daily.today.startError')}
              safe
              actionLabel={t('common.tryAgain')}
              onAction={() => setStartError(null)}
              details={startError}
            />
          </div>
        )}
        <RouteSteps steps={steps} />
        {extras?.pace && (
          <p className={styles.pace}>
            {t('daily.pace', { planned: extras.pace.planned, studied: extras.pace.studied, date: fmtDate(extras.pace.readyAround) })}
          </p>
        )}
        {showNotice && <NoticeSlot extras={extras} />}
        {offlineLine}
      </div>
    </Page>
  );
}
