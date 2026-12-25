// Today (UI-SPEC 5.5): the daily route. Only the next step is an open card with the one filled button.
// Done steps collapse to a ticked line, later steps are closed lines. First-run hints (D-30) are inline.
// Around the route: "Welcome back", the line after a mock done today, the "Mock in progress" card (U-07: a running mock
// with its time left and the one filled "Continue the mock"), the pace line, one notice at most (D-29: goal → update →
// backup → install; none on day one or while a hint is open) and the quiet offline line.
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import {
  api,
  dismissTodayNotice,
  figuresReady,
  getTodayExtras,
  useOfflineStatus,
  markBackupSaved,
  mockInProgress,
  promptInstall,
  saveBackupFile,
  type GoalStatus,
  type TodayExtras,
  type TodayNotice,
  type TodayStep,
  type TodayView,
} from '../../app/api';
import { go, pathOf, useRoute } from '../../app/router';
import { UpdateNotice, useUpdateNotice } from '../../platform/UpdateNotice';
import { type Translator, useT } from '../../i18n/t';
import { Button } from '../shared/Button';
import { Card } from '../shared/Card';
import { ErrorCard } from '../shared/ErrorCard';
import { announce } from '../shared/LiveRegion';
import { Page } from '../shared/Page';
import { RouteSteps, type RouteStep } from '../shared/RouteSteps';
import { CHECK_MIN_RESULT } from './Check';
import { FirstRunHint, holdHints, useCurrentHint } from './FirstRunHints';
import { GoalCard, GoalMovedNote, useGoalMove } from './GoalCard';
import { useRestored } from './restoredNote';
import { Loading, reasonText, showSession } from './Session';
import styles from './Today.module.css';

type Load = { state: 'loading' } | { state: 'ready'; view: TodayView } | { state: 'error'; detail: string };

const OFFLINE_SHOWN_KEY = 'vl.offlineReadyShown';
const errText = (e: unknown) => (e instanceof Error ? e.message : String(e));

export function stepTitle(t: Translator['t'], s: TodayStep): string {
  switch (s.kind) {
    case 'check':
      // nothing answered yet: "finish" would be odd, so the step asks to take the check, without a count
      return s.answered > 0 ? t('step.check', { n: s.answered, total: s.size }) : t('step.checkStart');
    case 'practice':
      return s.topic ? t('daily.step.practiceTopic', { topic: s.topic }) : t('step.practice');
    case 'due':
      return s.part ? t('step.duePart', { n: s.part.n, total: s.part.of }) : t('step.due');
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

/**
 * "Getting ready to work without internet…" while the offline cache fills, then "Ready…" once. Nothing if it is quick.
 * A failed install says offline use comes later (D-65); never "Ready" when it is not.
 */
function useOfflineLine(): 'pending' | 'ready' | 'later' | null {
  const [line, setLine] = useState<'pending' | 'ready' | 'later' | null>(null);
  useEffect(() => {
    let alive = true;
    let waiting = false;
    const timer = setTimeout(() => {
      waiting = true;
      if (alive) setLine('pending');
    }, 300);
    figuresReady().then(
      (outcome) => {
        clearTimeout(timer);
        if (!alive || !waiting) return;
        if (outcome === 'failed') {
          setLine('later');
          return;
        }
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

// ---------- a mock in progress (U-07) ----------

/** "mm:ss" for the time left on the mock clock. */
export const clockText = (sec: number): string => `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;

/** The running mock, re-read every second while there is one (its clock runs also while the app is closed). */
function useMockInProgress(version: number): ReturnType<typeof mockInProgress> {
  const [tick, setTick] = useState(0);
  const now = mockInProgress();
  const running = now !== null;
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setTick((n) => n + 1), 1000);
    return () => clearInterval(id);
  }, [running, version]);
  void tick;
  return now;
}

function MockOpenCard({ remainingSec }: { remainingSec: number }) {
  const { t } = useT();
  return (
    <Card as="section" aria-labelledby="mock-open" data-testid="mock-open">
      {/* not a live region: the time is read when the learner gets to it, never announced every second */}
      <p id="mock-open" className={styles.mockOpen}>
        {t('daily.mockOpen', { time: clockText(remainingSec) })}
      </p>
      <div>
        <Button variant="filled" onClick={() => go('/mock')}>
          {t('daily.mockOpenContinue')}
        </Button>
      </div>
    </Card>
  );
}

// ---------- the notice slot ----------

function GoalNotice({ goal }: { goal: GoalStatus }) {
  const { t, fmtDate } = useT();
  if (goal.kind === 'tight' || goal.kind === 'behind')
    return (
      <GoalCard
        goal={goal as GoalStatus & { kind: 'tight' | 'behind' }}
        t={t}
        fmtDate={fmtDate}
        as="aside"
        label={t('daily.notice.label')}
        testId="notice-goal"
        compact
      />
    );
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
  const { t } = useT();
  const [gone, setGone] = useState<TodayNotice | 'update' | null>(null);
  // a date just moved from the goal card: the note with Undo takes the card's place and its focus (M-01)
  const moved = useGoalMove();
  // the Windows app's "A new version is ready" comes right after the goal card (D-29, D-54)
  const update = useUpdateNotice() && extras.noticeDay;
  if (moved) return <GoalMovedNote move={moved} as="aside" label={t('daily.notice.label')} testId="notice-goal-moved" />;
  const notice = extras.notice;
  if (notice === 'goal') return <GoalNotice goal={extras.goal} />;
  // "Not now" on the update leaves the slot empty for this visit, as for the other notices
  if (gone === 'update') return null;
  if (update) return <UpdateNotice onGone={() => setGone('update')} />;
  if (!notice || gone === notice) return null;
  const hide = () => setGone(notice);
  if (notice === 'backup') return <BackupNotice onGone={hide} />;
  return <InstallNotice onGone={hide} />;
}

// ---------- the screen ----------

export function Today() {
  const { t, fmtDate } = useT();
  const version = useSyncExternalStore(api.subscribe, api.version);
  const [load, setLoad] = useState<Load>({ state: 'loading' });
  const [extras, setExtras] = useState<TodayExtras | null>(null);
  const moved = useGoalMove();
  const [attempt, setAttempt] = useState(0);
  const [busy, setBusy] = useState(false);
  const [startError, setStartError] = useState<string | null>(null);
  const hint = useCurrentHint();
  const offline = useOfflineLine();
  const offlineNow = useOfflineStatus();
  const errorRef = useRef<HTMLDivElement>(null);
  const restored = useRestored();
  const path = useRoute().path;
  const mockOpen = useMockInProgress(version);
  const restoredText =
    restored === null ? null : restored > 0 ? t('settings.restore.done', { count: restored }) : t('settings.restore.unchanged');

  // the live region is emptied on every route change: announce once the address is Today's
  const said = useRef(false);
  useEffect(() => {
    if (!restoredText || said.current || path !== '/today') return;
    said.current = true;
    announce(restoredText);
  }, [restoredText, path]);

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

  // no hints before the learner has seen a Result: the open check step has fewer answers than a Result needs
  useEffect(() => {
    if (load.state !== 'ready') return;
    holdHints(load.view.steps.some((s) => s.kind === 'check' && s.state !== 'done' && s.answered < CHECK_MIN_RESULT));
  }, [load]);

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
  const goalFirst = showNotice && (extras.notice === 'goal' || moved !== null);
  // while it saves, the count follows the status line, outside it: a count that changes every second is not announced
  const offlineCount = offline === 'pending' && offlineNow.kind === 'saving' && offlineNow.total > 0 ? offlineNow : null;
  const offlineLine = offline && (
    <p className={styles.quiet}>
      <span role="status">{t(offline === 'pending' ? 'daily.offline.pending' : offline === 'later' ? 'daily.offline.later' : 'daily.offline.ready')}</span>
      {offlineCount && <> {t('daily.offline.count', { done: offlineCount.done, total: offlineCount.total })}</>}
    </p>
  );
  // a mock handed in today: one quiet line, its mistakes are in Mistakes (U-09)
  const mockDone = view.steps.some((s) => s.kind === 'mock' && s.state === 'done');
  const welcome = (
    <>
      {extras?.welcomeBack && <p className={styles.lead}>{t('daily.welcomeBack')}</p>}
      {restoredText && <p className={styles.quiet}>{restoredText}</p>}
      {mockDone && !mockOpen && <p className={styles.quiet}>{t('daily.afterMock')}</p>}
    </>
  );
  // the running mock holds the one filled button; the open step's button is outlined meanwhile
  const mockCard = mockOpen && <MockOpenCard remainingSec={mockOpen.remainingSec} />;

  if (view.done || left.length === 0)
    return (
      <Page title="screen.today">
        <div className={styles.stack}>
          {welcome}
          {mockCard}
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
      reason: reasonText(t, s.kind === 'check' && s.answered === 0 ? 'checkStart' : s.reason, s.topic, s.weight, { withTopic: !(s.topic && base.title.includes(s.topic)) }),
      size: stepSize(t, s),
      action: (
        <Button variant={mockOpen ? 'outlined' : 'filled'} onClick={() => void start(s)} disabled={busy}>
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
        {/* "Welcome back" and the step count are one block, 8px apart (D-51) */}
        <div className={styles.head}>
          {welcome}
          <p className={styles.lead}>
            <span>{t('daily.today.summary', { count: left.length, min: view.minutesLeft })}</span>
            {'.'}
            {/* its own line, always: it stays clear of the floating Progress hint, and the page never moves when
                the hint opens or closes */}
            {view.checkToday && <span className={styles.leadMore}>{t('daily.today.checkCounts')}</span>}
          </p>
        </div>
        {/* on a phone the third hint sits here, in the flow, instead of floating over the heading */}
        <FirstRunHint at="progress" place="page" />
        {mockCard}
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
        {/* the goal notice sits under the step count, above the route, so it is in view on a long day (D-50) */}
        {goalFirst && <NoticeSlot extras={extras} />}
        <RouteSteps steps={steps} />
        {extras?.pace && (
          <p className={styles.pace}>
            {t('daily.pace', { planned: extras.pace.planned, studied: extras.pace.studied, date: fmtDate(extras.pace.readyAround) })}
          </p>
        )}
        {showNotice && !goalFirst && <NoticeSlot extras={extras} />}
        {offlineLine}
      </div>
    </Page>
  );
}
