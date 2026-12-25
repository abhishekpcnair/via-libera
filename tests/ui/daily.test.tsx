// @vitest-environment happy-dom
// Component tests for the daily screens: Today (UI-SPEC 5.5), the practice Session with its verdict (5.6)
// and the Debrief's next step (5.8). The facade is mocked: screens only ever talk to src/app/api.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GoalStatus, MockDebriefView, SessionView, TodayExtras, TodayStep, TodayView } from '../../src/app/api';
import { fmtDate, setLang } from '../../src/i18n/t';
import { Debrief } from '../../src/ui/screens/Debrief';
import { FirstRunHint, resetHintsForTest } from '../../src/ui/screens/FirstRunHints';
import { Session } from '../../src/ui/screens/Session';
import { Today } from '../../src/ui/screens/Today';
import { clearGoalMove } from '../../src/ui/screens/GoalCard';
import { clearRestored, noteRestored } from '../../src/ui/screens/restoredNote';
import { LiveRegion } from '../../src/ui/shared/LiveRegion';

const m = vi.hoisted(() => ({
  getToday: vi.fn(),
  startSession: vi.fn(),
  answer: vi.fn(),
  finishSession: vi.fn(),
  prefsGet: vi.fn(),
  prefsSet: vi.fn(),
  getSessionView: vi.fn(),
  getLatestOpenSession: vi.fn(),
  hideWhy: vi.fn(),
  isWhyHidden: vi.fn(),
  openExternal: vi.fn(),
  getTodayExtras: vi.fn(),
  dismissTodayNotice: vi.fn(),
  markBackupSaved: vi.fn(),
  saveBackupFile: vi.fn(),
  promptInstall: vi.fn(),
  keepGoalPlan: vi.fn(),
  figuresReady: vi.fn(),
  offlineStatus: { current: { kind: 'none' } as Record<string, unknown> },
  getMockDebrief: vi.fn(),
  startMockReview: vi.fn(),
  getWordHelp: vi.fn(),
  setWordSaved: vi.fn(),
  mockInProgress: vi.fn(),
}));

vi.mock('../../src/app/api', () => ({
  api: {
    subscribe: () => () => undefined,
    version: () => 0,
    getToday: m.getToday,
    startSession: m.startSession,
    answer: m.answer,
    finishSession: m.finishSession,
    getProgress: () => Promise.resolve({ stops: [], repeated: [], topics: [], mocks: [], studyDays: 0 }),
    prefs: { get: m.prefsGet, set: m.prefsSet },
    topicName: (ch: number) => `Topic ${ch} (Argomento ${ch})`,
  },
  // the IT pack's trap-word help (M-04: only these words and the marked ones are tappable in Italian)
  getTraps: () => Promise.resolve({ intro: '', end: '', rateText: '', classes: {}, words: [{ w: 'sempre', does: '', end: '' }] }),
  ISSUES_URL: 'https://github.com/example/via-libera/issues',
  figureSources: (n: number) => ({ src: `/content/img/${n}.png`, fallback: null }),
  getSessionView: m.getSessionView,
  getLatestOpenSession: m.getLatestOpenSession,
  hideWhy: m.hideWhy,
  isWhyHidden: m.isWhyHidden,
  openExternal: m.openExternal,
  getTodayExtras: m.getTodayExtras,
  dismissTodayNotice: m.dismissTodayNotice,
  markBackupSaved: m.markBackupSaved,
  saveBackupFile: m.saveBackupFile,
  promptInstall: m.promptInstall,
  keepGoalPlan: m.keepGoalPlan,
  figuresReady: m.figuresReady,
  useOfflineStatus: () => m.offlineStatus.current,
  getMockDebrief: m.getMockDebrief,
  startMockReview: m.startMockReview,
  errorReviewOn: () => false,
  startErrorReview: vi.fn(),
  getWordHelp: m.getWordHelp,
  setWordSaved: m.setWordSaved,
  mockInProgress: m.mockInProgress,
  HINT_STEPS: 3,
  // the facade's U-08 helper over the mocked prefs: the object prefsGet returns is updated, as the real store is
  saveHintStep: async (n: number) => {
    const patch = n >= 3 ? { hintStep: n, hintsSeen: true } : n === 0 ? { hintStep: 0, hintsSeen: false } : { hintStep: n };
    Object.assign(m.prefsGet() as object, patch);
    await m.prefsSet(patch);
    return n;
  },
  wordUnits: (text: string) =>
    text.split(/(\s+)/).map((t) => ({ t, key: /\p{L}/u.test(t) ? t.toLowerCase() : null, mark: t === 'sempre' })),
}));

const PREFS = {
  lang: 'en',
  minutes: 30,
  examDate: null,
  theme: 'system',
  textSize: 0,
  keys: true,
  setupDone: true,
  checkState: 'done',
  hintsSeen: true,
};

function step(over: Partial<TodayStep>): TodayStep {
  return {
    id: 's1',
    kind: 'practice',
    reason: 'shareTop',
    topic: 'Right of way (Precedenza e incroci)',
    chapter: 4,
    weight: 2,
    size: 10,
    minutes: 4,
    state: 'next',
    answered: 0,
    msLeft: null,
    ...over,
  };
}

function todayView(steps: TodayStep[], over: Partial<TodayView> = {}): TodayView {
  return { day: '2026-12-20', steps, minutesLeft: 30, done: false, checkAnswered: 60, checkToday: false, ...over };
}

function sessionView(over: Partial<SessionView> = {}): SessionView {
  return {
    id: 'p1',
    kind: 'practice',
    stepId: 's1',
    reason: 'due',
    topic: null,
    items: [
      { qid: 'q1', text: 'Il conducente deve dare la precedenza.', figure: null, chapter: 4 },
      { qid: 'q2', text: 'Il semaforo giallo indica di accelerare.', figure: null, chapter: 4 },
      { qid: 'q3', text: 'La linea continua si può superare.', figure: null, chapter: 4 },
    ],
    answers: [null, null, null],
    startedAt: 1,
    deadline: null,
    ...over,
  };
}

function goal(over: Partial<GoalStatus> = {}): GoalStatus {
  return {
    kind: 'noDate', minutes: 30, examDate: null, lo: null, hi: null, needMinutes: null, moveTo: null, studied: null, firstGuess: false, startsToday: false, kept: false,
    ...over,
  };
}

function extras(over: Partial<TodayExtras> = {}): TodayExtras {
  return { studyDays: 4, welcomeBack: false, goal: goal(), pace: null, notice: null, ...over };
}

const flush = () => act(async () => {});

beforeAll(() => {
  // jsdom has <dialog> but not its modal methods
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
});

beforeEach(() => {
  vi.clearAllMocks();
  setLang('en');
  m.prefsGet.mockReturnValue({ ...PREFS });
  m.prefsSet.mockResolvedValue({ ...PREFS });
  m.isWhyHidden.mockReturnValue(false);
  m.hideWhy.mockResolvedValue(undefined);
  m.getSessionView.mockReturnValue(null);
  m.getLatestOpenSession.mockReturnValue(null);
  m.getTodayExtras.mockResolvedValue(extras());
  m.dismissTodayNotice.mockResolvedValue(undefined);
  m.markBackupSaved.mockResolvedValue(undefined);
  m.keepGoalPlan.mockResolvedValue(undefined);
  m.figuresReady.mockResolvedValue(undefined);
  m.mockInProgress.mockReturnValue(null);
  sessionStorage.clear();
  localStorage.clear();
  resetHintsForTest();
  clearRestored();
  history.replaceState(null, '', '#/today');
});

afterEach(() => {
  cleanup();
  clearGoalMove();
  vi.useRealTimers();
});

// ---------------- Today ----------------

describe('Today', () => {
  it('shows what is left, the open next step with reason, size and the one filled Start button', async () => {
    m.getToday.mockResolvedValue(
      todayView([step({ id: 'd0', kind: 'due', reason: 'due', topic: null, state: 'done' }), step({}), step({ id: 's2', kind: 'mock', reason: 'mock', topic: null, size: 30, minutes: 20, state: 'later' })]),
    );
    render(<Today />);
    await flush();
    expect(screen.getByText('2 steps, about 30 minutes')).toBeTruthy();
    // a full stop also without the check line (w4-r1 review)
    expect(screen.getByText('2 steps, about 30 minutes').parentElement?.textContent).toBe('2 steps, about 30 minutes.');
    const route = screen.getByRole('list', { name: "Today's steps" });
    const items = within(route).getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[1]?.getAttribute('aria-current')).toBe('step');
    expect(within(items[1] as HTMLElement).getByRole('heading', { name: 'Practice: Right of way (Precedenza e incroci)' })).toBeTruthy();
    expect(screen.getByText('This costs you the most errors. The exam has about 2 statements on this topic.')).toBeTruthy();
    expect(screen.getByText('10 statements, about 4 minutes')).toBeTruthy();
    expect(within(items[0] as HTMLElement).getByText('Done')).toBeTruthy();
    expect(within(items[2] as HTMLElement).getByText('Later')).toBeTruthy();
    // only the next step has a button
    expect(screen.getAllByRole('button').map((b) => b.textContent)).toEqual(['Start']);
  });

  it('starts the next practice step and opens the session', async () => {
    m.getToday.mockResolvedValue(todayView([step({})]));
    m.startSession.mockResolvedValue(sessionView({ id: 'new1' }));
    render(<Today />);
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    await flush();
    expect(m.startSession).toHaveBeenCalledWith({ kind: 'step', stepId: 's1' });
    expect(sessionStorage.getItem('vl.session')).toBe('new1');
    expect(location.hash).toBe('#/session');
  });

  it('says Continue for a half-done step, and the time left for a mock in progress', async () => {
    m.getToday.mockResolvedValue(todayView([step({ kind: 'mock', reason: 'mock', topic: null, size: 30, minutes: 20, answered: 7, msLeft: 11.5 * 60_000 })]));
    m.startSession.mockResolvedValue(sessionView({ id: 'mk', kind: 'mock' }));
    render(<Today />);
    await flush();
    expect(screen.getByText('30 statements, 20 minutes')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Continue: 12 minutes left' }));
    await flush();
    // the Mock screen resumes it (or shows its confirm card) and links the step; Today does not start it
    expect(location.hash).toBe('#/mock');
    expect(m.startSession).not.toHaveBeenCalled();

    cleanup();
    m.getToday.mockResolvedValue(todayView([step({ answered: 3 })]));
    render(<Today />);
    await flush();
    expect(screen.getByRole('button', { name: 'Continue' })).toBeTruthy();
  });

  it('sends "Finish the check" to the check and rules to the revision screen', async () => {
    m.getToday.mockResolvedValue(todayView([step({ id: 'check', kind: 'check', reason: 'check', topic: null, size: 60, answered: 12 })], { checkAnswered: 12 }));
    render(<Today />);
    await flush();
    expect(screen.getByRole('heading', { name: 'Finish the check (12 of 60)' })).toBeTruthy();
    expect(screen.getByText('48 statements, about 4 minutes')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Continue' }));
    expect(location.hash).toBe('#/check');
    expect(m.startSession).not.toHaveBeenCalled();

    cleanup();
    m.getToday.mockResolvedValue(todayView([step({ kind: 'rules', reason: 'rules', chapter: 7, minutes: 2 })]));
    render(<Today />);
    await flush();
    expect(screen.getByText('A short read, about 2 minutes')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Start' }));
    expect(location.hash).toBe('#/revision/7');
  });

  it('when all is done: the done line and one outlined "Practise more", no filled button', async () => {
    m.getToday.mockResolvedValue(todayView([step({ state: 'done' })], { done: true, minutesLeft: 0 }));
    render(<Today />);
    await flush();
    expect(screen.getByText('Done for today. See you tomorrow.')).toBeTruthy();
    const more = screen.getByRole('button', { name: 'Practise more' });
    expect(screen.getAllByRole('button')).toHaveLength(1);
    fireEvent.click(more);
    expect(location.hash).toBe('#/practice');
  });

  it('shows the error card when the plan cannot be built, and tries again', async () => {
    m.getToday.mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce(todayView([step({})]));
    render(<Today />);
    await flush();
    const alert = screen.getByRole('alert');
    expect(within(alert).getByText("We could not build today's plan.")).toBeTruthy();
    expect(within(alert).getByText('Your progress is safe.')).toBeTruthy();
    fireEvent.click(within(alert).getByRole('button', { name: 'Try again' }));
    await flush();
    expect(m.getToday).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('button', { name: 'Start' })).toBeTruthy();
  });

  it('shows a skeleton only after 300ms of loading', async () => {
    vi.useFakeTimers();
    m.getToday.mockReturnValue(new Promise(() => undefined));
    render(<Today />);
    expect(screen.queryByTestId('skeleton')).toBeNull();
    await act(async () => {
      vi.advanceTimersByTime(310);
    });
    expect(screen.getByTestId('skeleton').getAttribute('aria-busy')).toBe('true');
  });

  it('walks the three first-run hints and stores that they were seen', async () => {
    m.prefsGet.mockReturnValue({ ...PREFS, hintsSeen: false });
    m.getToday.mockResolvedValue(todayView([step({})]));
    // the third hint hangs under the Progress tab, which the shell renders (App passes it to AppShell)
    render(
      <>
        <Today />
        <FirstRunHint at="progress" />
      </>,
    );
    await flush();
    expect(screen.getByText('This is your next step. Do the steps in order. In practice, word meanings show after you answer.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(screen.getByText('This says why the coach chose it.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(screen.getByText('The Progress tab shows how close you are to the exam.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(screen.queryByRole('button', { name: 'Got it' })).toBeNull();
    expect(m.prefsSet).toHaveBeenCalledWith({ hintStep: 3, hintsSeen: true });
  });

  it('"Got it" moves focus to the next hint, then to the open stop\'s Start; the index is stored each time (U-08)', async () => {
    m.prefsGet.mockReturnValue({ ...PREFS, hintsSeen: false, hintStep: 0 });
    m.getToday.mockResolvedValue(todayView([step({})]));
    render(
      <>
        <Today />
        <FirstRunHint at="progress" />
      </>,
    );
    await flush();
    const frame = () => act(async () => new Promise<void>((r) => requestAnimationFrame(() => r())));
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    await frame();
    expect(m.prefsSet).toHaveBeenCalledWith({ hintStep: 1 });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Got it' }));
    expect(screen.getByText('This says why the coach chose it.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    await frame();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Got it' }));
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    await frame();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Start' }));
  });

  it('a stored hint index resumes the tour at the next hint after a reload (U-08)', async () => {
    m.prefsGet.mockReturnValue({ ...PREFS, hintsSeen: false, hintStep: 1 });
    m.getToday.mockResolvedValue(todayView([step({})]));
    render(<Today />);
    await flush();
    expect(screen.queryByText('This is your next step. Do the steps in order. In practice, word meanings show after you answer.')).toBeNull();
    expect(screen.getByText('This says why the coach chose it.')).toBeTruthy();
  });

  it('on a phone the third hint sits inline on Today, not under the tab, so it does not cover the heading', async () => {
    const mm = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes('max-width: 719px'), media: q, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
    try {
      m.prefsGet.mockReturnValue({ ...PREFS, hintsSeen: false, hintStep: 2 });
      m.getToday.mockResolvedValue(todayView([step({})]));
      render(
        <>
          <Today />
          <div data-testid="tab">
            <FirstRunHint at="progress" />
          </div>
        </>,
      );
      await flush();
      expect(screen.getAllByText('The Progress tab shows how close you are to the exam.')).toHaveLength(1);
      expect(within(screen.getByTestId('tab')).queryByRole('complementary')).toBeNull();
      expect(screen.getByRole('main').contains(screen.getByRole('complementary', { name: 'Hint' }))).toBe(true);
    } finally {
      window.matchMedia = mm;
    }
  });

  it('a mock in progress: a card with the time left and "Continue the mock"; the step\'s button is outlined (U-07)', async () => {
    m.mockInProgress.mockReturnValue({ id: 'm1', remainingSec: 754, startedAt: 1 });
    m.getToday.mockResolvedValue(todayView([step({})]));
    render(<Today />);
    await flush();
    const card = screen.getByTestId('mock-open');
    expect(card.textContent).toContain('Mock in progress, time left 12:34');
    fireEvent.click(within(card).getByRole('button', { name: 'Continue the mock' }));
    expect(location.hash).toBe('#/mock');
    expect(screen.getByRole('button', { name: 'Start' }).className).not.toMatch(/filled/);
  });

  it('the goal card on Today gives the one-line reason under its sentence (U-04)', async () => {
    m.getToday.mockResolvedValue(todayView([step({})]));
    m.getTodayExtras.mockResolvedValue(
      extras({ notice: 'goal', goal: goal({ kind: 'behind', examDate: '2027-03-12', needMinutes: 60, moveTo: '2027-04-02', reasonKey: 'gaps' }) }),
    );
    render(<Today />);
    await flush();
    const card = screen.getByTestId('notice-goal');
    expect(within(card).getByText('There were days without study: the estimate uses the pace you really keep.')).toBeTruthy();
    expect(card.querySelectorAll('[data-goal-state]')).toHaveLength(1);
  });

  it('after a mock done today: one quiet line about its mistakes', async () => {
    m.getToday.mockResolvedValue(todayView([step({ id: 'mk', kind: 'mock', reason: 'mock', topic: null, size: 30, state: 'done' }), step({ id: 's2' })]));
    render(<Today />);
    await flush();
    expect(screen.getByText('Mock done today. Its mistakes are saved in Mistakes for review.')).toBeTruthy();
  });

  it('holds the hints while the check has not reached a Result, and says why the check comes first (D-47)', async () => {
    m.prefsGet.mockReturnValue({ ...PREFS, checkState: 'partial', hintsSeen: false });
    m.getToday.mockResolvedValue(todayView([step({ id: 'check', kind: 'check', reason: 'check', topic: null, size: 60, answered: 0 })]));
    render(
      <>
        <Today />
        <FirstRunHint at="progress" />
      </>,
    );
    await flush();
    expect(screen.getByText('Take the knowledge check')).toBeTruthy();
    expect(screen.getByText('It shows where you stand, so the plan fits you.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Got it' })).toBeNull();
  });

  it('after a restore: says how many answers came in, also when the note arrives late, and holds the hints', async () => {
    m.prefsGet.mockReturnValue({ ...PREFS, hintsSeen: false });
    m.getToday.mockResolvedValue(todayView([step({})]));
    const view = render(
      <>
        <LiveRegion />
        <Today />
      </>,
    );
    await flush();
    // the route guard opens Today before Welcome has the count
    act(() => noteRestored(92));
    expect(screen.getByText('Restored: 92 answers.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Got it' })).toBeNull();
    await waitFor(() => expect(screen.getByTestId('live-region').textContent).toBe('Restored: 92 answers.'));
    // gone on the next visit; the hints start then
    view.unmount();
    act(() => {
      history.replaceState(null, '', '#/practice');
      window.dispatchEvent(new Event('hashchange'));
      history.replaceState(null, '', '#/today');
    });
    render(<Today />);
    await flush();
    expect(screen.queryByText('Restored: 92 answers.')).toBeNull();
    expect(screen.getByRole('button', { name: 'Got it' })).toBeTruthy();
  });

  it('says that the check counts on the day it was done', async () => {
    m.getToday.mockResolvedValue(todayView([step({})], { checkToday: true }));
    render(<Today />);
    await flush();
    expect(screen.getByText('You already studied today with the check: these steps are extra.')).toBeTruthy();
  });

  it('speaks natural Italian', async () => {
    setLang('it');
    m.getToday.mockResolvedValue(todayView([step({ topic: 'Precedenza e incroci' }), step({ id: 's2', state: 'later' })]));
    render(<Today />);
    await flush();
    expect(screen.getByText('2 tappe, circa 30 minuti')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Esercizi: Precedenza e incroci' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Inizia' })).toBeTruthy();
  });

  it('opens with "Welcome back" after a long break, and shows the pace line', async () => {
    m.getToday.mockResolvedValue(todayView([step({})]));
    m.getTodayExtras.mockResolvedValue(extras({ welcomeBack: true, pace: { planned: 30, studied: 12, readyAround: '2027-04-20' } }));
    render(<Today />);
    await flush();
    expect(screen.getByText('Welcome back. Your plan is updated for today.')).toBeTruthy();
    expect(screen.getByText(/^You planned 30 minutes a day and study about 12\. At this pace you are ready around .*20/)).toBeTruthy();
  });

  it('still shows the route when the extras fail', async () => {
    m.getToday.mockResolvedValue(todayView([step({})]));
    m.getTodayExtras.mockRejectedValue(new Error('no model'));
    render(<Today />);
    await flush();
    expect(screen.getByRole('button', { name: 'Start' })).toBeTruthy();
    expect(screen.queryByRole('complementary', { name: 'Notice' })).toBeNull();
  });

  it('goal warning: equal outlined options, and "Keep my plan"', async () => {
    m.getToday.mockResolvedValue(todayView([step({})]));
    m.getTodayExtras.mockResolvedValue(
      extras({ notice: 'goal', goal: goal({ kind: 'behind', examDate: '2027-03-12', needMinutes: 50, moveTo: '2027-04-02' }) }),
    );
    render(<Today />);
    await flush();
    const card = screen.getByRole('complementary', { name: 'Notice' });
    expect(within(card).getByText(/^At 30 minutes a day you would likely not be ready by .*12/)).toBeTruthy();
    const study = within(card).getByRole('button', { name: 'Study 50 minutes a day' });
    fireEvent.click(study);
    await flush();
    expect(m.prefsSet).toHaveBeenCalledWith({ minutes: 50 });
    expect(within(card).getByText('Check with your driving school first: your exam application has a deadline and a limited number of attempts.')).toBeTruthy();
    fireEvent.click(within(card).getByRole('button', { name: 'Keep my plan' }));
    await flush();
    expect(m.keepGoalPlan).toHaveBeenCalledTimes(1);
    // the step keeps the one filled button
    expect(screen.getByRole('button', { name: 'Start' }).className).toMatch(/filled/);
    expect(study.className).not.toMatch(/filled/);
  });

  it('moving the date takes two steps, is announced, keeps focus in the card and can be undone (M-01)', async () => {
    m.getToday.mockResolvedValue(todayView([step({})]));
    m.getTodayExtras.mockResolvedValue(
      extras({ notice: 'goal', goal: goal({ kind: 'behind', examDate: '2027-03-12', needMinutes: 50, moveTo: '2027-04-02' }) }),
    );
    render(
      <>
        <Today />
        <LiveRegion />
      </>,
    );
    await flush();
    const card = screen.getByRole('complementary', { name: 'Notice' });
    const move = within(card).getByRole('button', { name: /^Ask to move your exam to about/ });
    fireEvent.click(move);
    await flush();
    // step 1 changes nothing: it asks
    expect(m.prefsSet).not.toHaveBeenCalledWith({ examDate: '2027-04-02' });
    expect(move.getAttribute('aria-expanded')).toBe('true');
    const ask = within(card).getByRole('group', { name: 'Change the date here only after your driving school has moved your exam.' });
    const confirm = within(ask).getByRole('button', { name: `I asked my driving school: set the date to ${fmtDate('2027-04-02', 'en')}` });
    await waitFor(() => expect(document.activeElement).toBe(confirm));
    // Cancel: nothing changes, focus back on the move button
    fireEvent.click(within(ask).getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(document.activeElement).toBe(move));
    expect(within(card).queryByRole('group')).toBeNull();
    // step 2: the date moves, it is announced, and the note with Undo has the focus
    fireEvent.click(move);
    await flush();
    fireEvent.click(within(card).getByRole('button', { name: /^I asked my driving school/ }));
    await flush();
    expect(m.prefsSet).toHaveBeenCalledWith({ examDate: '2027-04-02' });
    const note = await screen.findByTestId('notice-goal-moved');
    const moved = within(note).getByText(`Your exam date is now ${fmtDate('2027-04-02', 'en')}.`);
    await waitFor(() => expect(document.activeElement).toBe(moved));
    await waitFor(() => expect(screen.getByTestId('live-region').textContent).toBe(`Your exam date is now ${fmtDate('2027-04-02', 'en')}.`));
    fireEvent.click(within(note).getByRole('button', { name: 'Undo' }));
    await flush();
    expect(m.prefsSet).toHaveBeenLastCalledWith({ examDate: '2027-03-12' });
    await waitFor(() => expect(screen.getByTestId('live-region').textContent).toBe(`Your exam date is back to ${fmtDate('2027-03-12', 'en')}.`));
    expect(screen.queryByTestId('notice-goal-moved')).toBeNull();
  });

  it('a first-guess goal is soft: "First estimate" and one line, no state word and no buttons (B-03)', async () => {
    m.getToday.mockResolvedValue(todayView([step({})]));
    m.getTodayExtras.mockResolvedValue(
      extras({ notice: 'goal', goal: goal({ kind: 'behind', examDate: '2027-03-12', needMinutes: null, moveTo: '2027-10-02', firstGuess: true, reasonKey: 'studyDays' }) }),
    );
    render(<Today />);
    await flush();
    const card = screen.getByRole('complementary', { name: 'Notice' });
    expect(card.textContent).toContain('First estimate');
    expect(card.textContent).toContain('we do not suggest changing your date or minutes yet');
    expect(card.querySelector('[data-goal-state]')).toBeNull();
    expect(card.textContent).not.toMatch(/Even 120|Not reachable/);
    expect(within(card).queryAllByRole('button')).toHaveLength(0);
  });

  for (const kind of ['tight', 'behind'] as const)
    it(`"Even 120 minutes" only when not reachable, never when tight (${kind}, B-03)`, async () => {
      m.getToday.mockResolvedValue(todayView([step({})]));
      m.getTodayExtras.mockResolvedValue(extras({ notice: 'goal', goal: goal({ kind, examDate: '2027-03-12', needMinutes: null, moveTo: '2027-04-02' }) }));
      render(<Today />);
      await flush();
      const card = screen.getByRole('complementary', { name: 'Notice' });
      expect(/Even 120 minutes a day would not make this date safe/.test(card.textContent ?? '')).toBe(kind === 'behind');
    });

  for (const lang of ['en', 'it'] as const)
    it(`tight date (${lang}): tight sentence and state, minutes option first, above the route (D-49, w4-r1 B1 B2)`, async () => {
      setLang(lang);
      m.getToday.mockResolvedValue(todayView([step({})]));
      m.getTodayExtras.mockResolvedValue(
        extras({ notice: 'goal', goal: goal({ kind: 'tight', minutes: 60, examDate: '2027-02-26', needMinutes: 65, moveTo: '2027-03-05' }) }),
      );
      render(<Today />);
      await flush();
      const card = screen.getByRole('complementary', { name: lang === 'en' ? 'Notice' : 'Avviso' });
      const date = fmtDate('2027-02-26', lang);
      expect(
        within(card).getByText(
          lang === 'en'
            ? `Your date, ${date}, is tight. At 60 minutes a day you could be ready in time, but it is not a safe date: a slower week would make you late.`
            : `Per il ${date} i tempi sono stretti. Con 60 minuti al giorno potresti farcela, ma non è una data sicura: basta una settimana più lenta per arrivare in ritardo.`,
        ),
      ).toBeTruthy();
      expect(card.textContent).not.toMatch(/likely not be ready|probabilmente non/);
      expect(card.querySelector('[data-goal-state="tight"]')?.textContent).toBe(lang === 'en' ? 'Tight' : 'Tempi stretti');
      const opts = within(card).getAllByRole('button');
      expect(opts[0]?.textContent).toBe(lang === 'en' ? 'Study 65 minutes a day' : 'Studia 65 minuti al giorno');
      expect(opts[1]?.textContent).toMatch(lang === 'en' ? /^Ask to move your exam to about/ : /^Chiedi di spostare l'esame/);
      // in view on a long day: before the route in the page order
      const route = screen.getByRole('list');
      expect(card.compareDocumentPosition(route) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    });

  it('two review blocks are named part 1 of 2 and part 2 of 2 (w4-r1 review)', async () => {
    m.getToday.mockResolvedValue(
      todayView([
        step({ id: 'rev0', kind: 'due', reason: 'due', topic: null, part: { n: 1, of: 2 } }),
        step({ id: 'rev1', kind: 'due', reason: 'due', topic: null, state: 'later', part: { n: 2, of: 2 } }),
      ]),
    );
    render(<Today />);
    await flush();
    expect(screen.getByRole('heading', { name: 'Mistakes to review, part 1 of 2' })).toBeTruthy();
    expect(screen.getByText('Mistakes to review, part 2 of 2')).toBeTruthy();
  });

  it('goal warning when the date has passed: one way to set a new date', async () => {
    m.getToday.mockResolvedValue(todayView([step({})]));
    m.getTodayExtras.mockResolvedValue(extras({ notice: 'goal', goal: goal({ kind: 'past', examDate: '2026-12-01' }) }));
    render(<Today />);
    await flush();
    expect(screen.getByText('Your exam date has passed.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Set a new date' }));
    expect(location.hash).toBe('#/settings');
  });

  it('backup card: saves a copy and records it, or goes away with "Not now"', async () => {
    m.getToday.mockResolvedValue(todayView([step({})]));
    m.getTodayExtras.mockResolvedValue(extras({ notice: 'backup' }));
    m.saveBackupFile.mockResolvedValue({ fileName: 'via-libera-2027-03-03.json', where: 'downloads' });
    render(<Today />);
    await flush();
    const card = screen.getByTestId('notice-backup');
    expect(within(card).getByText('Save a copy of your progress')).toBeTruthy();
    fireEvent.click(within(card).getByRole('button', { name: 'Save a copy' }));
    await flush();
    expect(m.saveBackupFile).toHaveBeenCalledTimes(1);
    expect(m.markBackupSaved).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('notice-backup')).toBeNull();

    cleanup();
    render(<Today />);
    await flush();
    fireEvent.click(within(screen.getByTestId('notice-backup')).getByRole('button', { name: 'Not now' }));
    await flush();
    expect(m.dismissTodayNotice).toHaveBeenCalledWith('backup');
    expect(screen.queryByTestId('notice-backup')).toBeNull();
  });

  it('backup card: a closed save dialog records nothing', async () => {
    m.getToday.mockResolvedValue(todayView([step({})]));
    m.getTodayExtras.mockResolvedValue(extras({ notice: 'backup' }));
    m.saveBackupFile.mockResolvedValue({ fileName: 'x.json', where: 'cancelled' });
    render(<Today />);
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'Save a copy' }));
    await flush();
    expect(m.markBackupSaved).not.toHaveBeenCalled();
    expect(screen.getByText('No copy was saved.')).toBeTruthy();
  });

  it('install card: Install prompts; "Not now" dismisses it for good', async () => {
    m.getToday.mockResolvedValue(todayView([step({})]));
    m.getTodayExtras.mockResolvedValue(extras({ notice: 'install' }));
    m.promptInstall.mockResolvedValue(true);
    render(<Today />);
    await flush();
    fireEvent.click(within(screen.getByTestId('notice-install')).getByRole('button', { name: 'Install' }));
    await flush();
    expect(m.promptInstall).toHaveBeenCalledTimes(1);
    expect(screen.queryByTestId('notice-install')).toBeNull();

    cleanup();
    render(<Today />);
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'Not now' }));
    await flush();
    expect(m.dismissTodayNotice).toHaveBeenCalledWith('install');
  });

  it('shows no notice while a first-run hint is open', async () => {
    m.prefsGet.mockReturnValue({ ...PREFS, hintsSeen: false });
    m.getToday.mockResolvedValue(todayView([step({})]));
    m.getTodayExtras.mockResolvedValue(extras({ notice: 'backup' }));
    render(<Today />);
    await flush();
    expect(screen.getByText('This is your next step. Do the steps in order. In practice, word meanings show after you answer.')).toBeTruthy();
    expect(screen.queryByTestId('notice-backup')).toBeNull();
  });

  it('offline line: "Getting ready…" while the cache fills, then "Ready…" once', async () => {
    vi.useFakeTimers();
    let done: () => void = () => undefined;
    m.figuresReady.mockReturnValue(new Promise<void>((r) => (done = r)));
    m.getToday.mockResolvedValue(todayView([step({})]));
    render(<Today />);
    await act(async () => {
      vi.advanceTimersByTime(310);
    });
    expect(screen.getByText('Getting ready to work without internet…')).toBeTruthy();
    await act(async () => done());
    expect(screen.getByText('Ready to use without internet.')).toBeTruthy();

    cleanup();
    m.figuresReady.mockReturnValue(new Promise<void>((r) => (done = r)));
    render(<Today />);
    await act(async () => {
      vi.advanceTimersByTime(310);
    });
    await act(async () => done());
    expect(screen.queryByText('Ready to use without internet.')).toBeNull();
  });

  it('offline line: a failed install says it comes later, never "Ready" (D-65)', async () => {
    vi.useFakeTimers();
    let done: (v: string) => void = () => undefined;
    m.figuresReady.mockReturnValue(new Promise<string>((r) => (done = r)));
    m.getToday.mockResolvedValue(todayView([step({})]));
    render(<Today />);
    await act(async () => {
      vi.advanceTimersByTime(310);
    });
    expect(screen.getByText('Getting ready to work without internet…')).toBeTruthy();
    await act(async () => done('failed'));
    expect(screen.getByText('We could not save the app for use without internet. We will try again the next time you open the app.')).toBeTruthy();
    expect(screen.queryByText('Ready to use without internet.')).toBeNull();
    expect(screen.queryByText('Getting ready to work without internet…')).toBeNull();
  });

  it('offline line: the file count follows the status line while it saves, outside the live region', async () => {
    vi.useFakeTimers();
    m.figuresReady.mockReturnValue(new Promise<string>(() => undefined));
    m.offlineStatus.current = { kind: 'saving', done: 120, total: 458, stalled: false };
    m.getToday.mockResolvedValue(todayView([step({})]));
    try {
      render(<Today />);
      await act(async () => {
        vi.advanceTimersByTime(310);
      });
      expect(screen.getByRole('status').textContent).toBe('Getting ready to work without internet…');
      expect(screen.getByText(/120 of 458 files saved\.$/)).toBeTruthy();
    } finally {
      m.offlineStatus.current = { kind: 'none' };
    }
  });

  it('says nothing about offline when the cache is ready at once', async () => {
    m.getToday.mockResolvedValue(todayView([step({})]));
    render(<Today />);
    await flush();
    expect(screen.queryByText(/without internet/)).toBeNull();
  });

  it('Italian notices read naturally', async () => {
    setLang('it');
    m.getToday.mockResolvedValue(todayView([step({})]));
    m.getTodayExtras.mockResolvedValue(extras({ notice: 'backup', welcomeBack: true }));
    render(<Today />);
    await flush();
    expect(screen.getByText('Eccoti di nuovo. Il tuo piano è aggiornato per oggi.')).toBeTruthy();
    expect(screen.getByText('Salva una copia dei tuoi progressi')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Non ora' })).toBeTruthy();
  });
});

// ---------------- Session ----------------

function answerResult(correct: boolean, answerTrue: boolean, extra: { why?: string | null; meaning?: string | null; saved?: Promise<void>; sameRule?: unknown } = {}) {
  return { correct, answerTrue, why: extra.why ?? null, meaning: extra.meaning ?? null, sameRule: extra.sameRule ?? null, saved: extra.saved ?? Promise.resolve() };
}

describe('Session (practice)', () => {
  it('resumes at the first unanswered statement, in Italian with lang="it"', async () => {
    sessionStorage.setItem('vl.session', 'p1');
    m.getSessionView.mockReturnValue(sessionView({ answers: ['V', null, null] }));
    render(<Session />);
    await flush();
    expect(m.getSessionView).toHaveBeenCalledWith('p1');
    const text = screen.getByText('Il semaforo giallo indica di accelerare.');
    expect(text.getAttribute('lang')).toBe('it');
    expect(screen.getByText('2 of 3')).toBeTruthy(); // the count names the statement on screen
    expect(screen.getByText('Mistakes that are due again today.')).toBeTruthy();
    const vero = screen.getByRole('button', { name: 'VERO' });
    expect(vero.getAttribute('lang')).toBe('it');
    expect(screen.queryByRole('button', { name: "I don't know" })).toBeNull();
  });

  it('falls back to the latest open practice after a reload', async () => {
    m.getLatestOpenSession.mockReturnValue(sessionView());
    render(<Session />);
    await flush();
    expect(m.getLatestOpenSession).toHaveBeenCalledWith('practice');
    expect(screen.getByText('Il conducente deve dare la precedenza.')).toBeTruthy();
  });

  it('a wrong answer: chosen button pressed, verdict with icon and word, Why open, focus on Next', async () => {
    m.getLatestOpenSession.mockReturnValue(sessionView());
    m.answer.mockReturnValue(answerResult(false, false, { why: 'Il giallo indica di fermarsi.' }));
    render(<Session />);
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'VERO' }));
    await flush();
    expect(m.answer).toHaveBeenCalledWith(expect.objectContaining({ sessionId: 'p1', index: 0, choice: 'V' }));
    const vero = screen.getByRole('button', { name: 'VERO' });
    expect(vero.getAttribute('aria-pressed')).toBe('true');
    expect((vero as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText('Not right. The answer is FALSO.')).toBeTruthy();
    const details = screen.getByText('Why?').closest('details');
    expect(details?.open).toBe(true);
    expect(screen.getByText('Explanation written for this app. The official answer is above.')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('1 of 3')).toBeTruthy(); // still on statement 1 until Next
  });

  it('a wrong answer with a true statement on the same rule: the card under the Why, Italian, VERO (D-56)', async () => {
    m.getLatestOpenSession.mockReturnValue(sessionView());
    m.answer.mockReturnValue(
      answerResult(false, false, {
        why: 'Il giallo indica di fermarsi.',
        sameRule: { item: { qid: 'q9', text: 'Con il giallo ci si deve fermare.', figure: null, chapter: 4 }, meaning: 'On amber you must stop.' },
      }),
    );
    render(<Session />);
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'VERO' }));
    await flush();
    const card = document.querySelector('[data-same-rule]') as HTMLElement;
    expect(card).toBeTruthy();
    expect(within(card).getByText('Another statement on the same topic')).toBeTruthy();
    expect(within(card).getByText('Con il giallo ci si deve fermare.').getAttribute('lang')).toBe('it');
    expect(within(card).getByText('VERO').getAttribute('lang')).toBe('it');
    expect(within(card).getByText('On amber you must stop.').getAttribute('lang')).toBe('en');
    // a reading, not a question: no answer buttons in it
    expect(within(card).queryByRole('button', { name: 'VERO' })).toBeNull();
  });

  it('the error review shows the rule card before a rule\'s first statement only (D-57)', async () => {
    m.getLatestOpenSession.mockReturnValue(
      sessionView({ reason: 'errors', rules: [{ title: 'Semafori', lines: ['Il giallo vuol dire fermarsi.'] }, null, null] }),
    );
    render(<Session />);
    await flush();
    const rule = screen.getByRole('complementary', { name: 'The rule' });
    expect(within(rule).getByText('Semafori')).toBeTruthy();
    expect(within(rule).getByText('Il giallo vuol dire fermarsi.')).toBeTruthy();
    expect(screen.getByText('Same rules as your mistakes, new questions.')).toBeTruthy();
  });

  it('a right answer folds Why; EN users also get the English meaning', async () => {
    m.getLatestOpenSession.mockReturnValue(sessionView());
    m.answer.mockReturnValue(answerResult(true, true, { why: 'Because.', meaning: 'The driver must give way.' }));
    render(<Session />);
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'VERO' }));
    await flush();
    expect(screen.getByText('Correct. The answer is VERO.')).toBeTruthy();
    expect(screen.getByText('Why?').closest('details')?.open).toBe(false);
    expect(screen.getByText('English meaning')).toBeTruthy();
    expect(screen.getByText('The driver must give way.').getAttribute('lang')).toBe('en');
  });

  it('shows "No explanation yet." when there is no Why or the learner hid it', async () => {
    m.getLatestOpenSession.mockReturnValue(sessionView());
    m.isWhyHidden.mockReturnValue(true);
    m.answer.mockReturnValue(answerResult(false, true, { why: 'Hidden one.' }));
    render(<Session />);
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'FALSO' }));
    await flush();
    expect(screen.getByText('No explanation yet.')).toBeTruthy();
    expect(screen.queryByText('Hidden one.')).toBeNull();
  });

  it('answers with the V and F keys only inside the answer group', async () => {
    m.getLatestOpenSession.mockReturnValue(sessionView());
    m.answer.mockReturnValue(answerResult(true, false));
    render(<Session />);
    await flush();
    fireEvent.keyDown(document.body, { key: 'f' });
    expect(m.answer).not.toHaveBeenCalled();
    fireEvent.keyDown(screen.getByRole('group', { name: 'Your answer' }), { key: 'f' });
    await flush();
    expect(m.answer).toHaveBeenCalledWith(expect.objectContaining({ choice: 'F' }));
  });

  it('Next moves on and focuses the new statement; Finish on the last item ends with one button back to Today', async () => {
    sessionStorage.setItem('vl.session', 'p1');
    m.getSessionView.mockReturnValue(sessionView({ answers: ['V', 'F', null] }));
    m.answer.mockReturnValue(answerResult(true, true));
    m.finishSession.mockResolvedValue({ id: 'p1', kind: 'practice', answered: 3, correct: 2, errors: 1, passed: null, wrong: [] });
    render(<Session />);
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'VERO' }));
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'Finish' }));
    await flush();
    expect(m.finishSession).toHaveBeenCalledWith('p1', 'done');
    expect(screen.getByText('3 done, 2 correct')).toBeTruthy();
    // where the wrong one went (G1 U-09): a line and a link, not a second button
    expect(screen.getByTestId('end-saved').textContent).toBe('Your mistake is in Mistakes: you review it over the next few days. Open Mistakes');
    expect(screen.getByRole('link', { name: 'Open Mistakes' }).getAttribute('href')).toBe('#/mistakes');
    const back = screen.getByRole('button', { name: 'Back to today' });
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(document.activeElement).toBe(back);
    expect(sessionStorage.getItem('vl.session')).toBeNull();
    fireEvent.click(back);
    expect(location.hash).toBe('#/today');
  });

  it('the session bar gives the reason on the first statement, then only the topic (w6 G4)', async () => {
    m.getLatestOpenSession.mockReturnValue(sessionView({ reason: 'share', topic: 'Right of way (Precedenza)', weight: 3 }));
    m.answer.mockReturnValue(answerResult(true, true));
    render(<Session />);
    await flush();
    const bar = () => document.querySelector('[data-session-bar] p')?.textContent ?? '';
    expect(bar()).toMatch(/^1 of 3Right of way: /);
    fireEvent.click(screen.getByRole('button', { name: 'VERO' }));
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    await flush();
    expect(bar()).toBe('2 of 3Right of way');
  });

  it('a words review names itself in the session bar (w6 G4)', async () => {
    m.getLatestOpenSession.mockReturnValue(sessionView({ stepId: 'review-words', reason: null }));
    render(<Session />);
    await flush();
    expect(document.querySelector('[data-session-bar] p')?.textContent).toBe('1 of 3Word review');
  });

  it('Next goes to the next statement and moves focus to it', async () => {
    m.getLatestOpenSession.mockReturnValue(sessionView());
    m.answer.mockReturnValue(answerResult(true, true));
    render(<Session />);
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'VERO' }));
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    await flush();
    const text = screen.getByText('Il semaforo giallo indica di accelerare.');
    expect(document.activeElement).toBe(text);
    expect(screen.queryByText(/The answer is/)).toBeNull();
    expect(screen.getByRole('button', { name: 'VERO' }).getAttribute('aria-pressed')).toBe('false');
  });

  it('shows a plain card when no practice is open', async () => {
    render(<Session />);
    await flush();
    expect(screen.getByText('There is no practice open right now.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Back to today' }));
    expect(location.hash).toBe('#/today');
  });

  it('shows the error card when an answer cannot be stored', async () => {
    m.getLatestOpenSession.mockReturnValue(sessionView());
    const saved = Promise.reject(new Error('quota'));
    saved.catch(() => undefined); // the screen attaches its own handler; this keeps the runner quiet
    m.answer.mockReturnValue(answerResult(true, true, { saved }));
    render(<Session />);
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'VERO' }));
    await flush();
    expect(within(screen.getByRole('alert')).getByText('Your last answer could not be saved.')).toBeTruthy();
  });

  it('"This explanation looks wrong": hide it on this device, or report it on GitHub', async () => {
    m.getLatestOpenSession.mockReturnValue(sessionView());
    m.answer.mockReturnValue(answerResult(false, false, { why: 'Spiegazione.' }));
    render(<Session />);
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'VERO' }));
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'This explanation looks wrong' }));
    const sheet = screen.getByRole('dialog', { name: 'This explanation looks wrong' });
    expect(within(sheet).getByText('The GitHub page already holds the question number, the version of the explanations, the language and the app version. Nothing is sent until you post it yourself.')).toBeTruthy();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Report the mistake (needs a free GitHub account)' }));
    expect(m.openExternal).toHaveBeenCalledTimes(1);
    const url = String(m.openExternal.mock.calls[0]?.[0]);
    expect(url.startsWith('https://github.com/example/via-libera/issues/new?')).toBe(true);
    expect(new URL(url).searchParams.get('body')).toContain('Question: q1');

    fireEvent.click(screen.getByRole('button', { name: 'This explanation looks wrong' }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'This explanation looks wrong' })).getByRole('button', { name: 'Hide this explanation for me' }));
    expect(m.hideWhy).toHaveBeenCalledWith('q1');
  });
});

describe('Session: words, sheets and Esc', () => {
  const start = async () => {
    const v = sessionView();
    v.items[0] = { qid: 'q1', text: 'Il casco va sempre allacciato', figure: 43, chapter: 4 };
    m.getLatestOpenSession.mockReturnValue(v);
    m.answer.mockReturnValue(answerResult(false, false, { why: 'Because.' }));
    render(<Session />);
    await flush();
  };
  const answer = async () => {
    fireEvent.click(screen.getByRole('button', { name: 'VERO' }));
    await flush();
  };
  const open = () => document.querySelectorAll('dialog[open]');

  it('marks trap words and makes words tappable only after the answer', async () => {
    await start();
    expect(screen.queryByRole('button', { name: 'sempre' })).toBeNull();
    expect(document.querySelector('[data-mark]')).toBeNull();
    await answer();
    expect(screen.getByRole('button', { name: 'sempre' }).hasAttribute('data-mark')).toBe(true);
    expect(screen.getByRole('button', { name: 'casco' }).hasAttribute('data-mark')).toBe(false);
    // the whole statement is one tab stop; the arrows move inside it
    // a function word ("Il") is plain text: nothing to keep (w6 G4); every other word is tappable
    expect(screen.queryByRole('button', { name: 'Il' })).toBeNull();
    const words = ['casco', 'va', 'sempre', 'allacciato'].map((name) => screen.getByRole('button', { name }));
    expect(words.filter((w) => w.tabIndex === 0)).toHaveLength(1);
    fireEvent.keyDown(words[0]!, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(words[1]);
  });

  it('a tapped word shows its help and can be kept', async () => {
    m.getWordHelp.mockResolvedValue({ word: 'casco', meaning: 'helmet', trap: null, saved: false });
    m.setWordSaved.mockResolvedValue(undefined);
    await start();
    await answer();
    fireEvent.click(screen.getByRole('button', { name: 'casco' }));
    await flush();
    const sheet = screen.getByRole('dialog', { name: 'casco' });
    expect(within(sheet).getByText('helmet')).toBeTruthy();
    fireEvent.click(within(sheet).getByRole('button', { name: 'Add to my words' }));
    await flush();
    expect(m.setWordSaved).toHaveBeenCalledWith('casco', 'q1', true);
    expect(within(sheet).getByRole('button', { name: 'Remove from my words' })).toBeTruthy();
  });

  it('Italian: a trap word shows the true example first and ends with the fixed line', async () => {
    setLang('it');
    m.getWordHelp.mockResolvedValue({
      word: 'sempre',
      meaning: null,
      trap: { does: 'Non ammette eccezioni.', vero: 'Frase vera', falso: 'Frase falsa', rate: 'spesso falso, non sempre', end: 'Non basta la parola: leggi tutta la frase.' },
      saved: false,
    });
    await start();
    await answer();
    fireEvent.click(screen.getByRole('button', { name: 'sempre' }));
    await flush();
    const text = screen.getByRole('dialog', { name: 'sempre' }).textContent ?? '';
    const at = ['Frase vera', 'Frase falsa', 'spesso falso, non sempre', 'Non basta la parola: leggi tutta la frase.'].map((x) => text.indexOf(x));
    expect(at.every((x) => x > 0)).toBe(true);
    expect([...at].sort((a, b) => a - b)).toEqual(at);
  });

  it('the word sheet opens on the word, scrolled to the top, and announces add and remove (w6 G4)', async () => {
    m.getWordHelp.mockResolvedValue({ word: 'casco', meaning: 'helmet', trap: null, saved: false });
    m.setWordSaved.mockResolvedValue(undefined);
    render(<LiveRegion />);
    await start();
    await answer();
    fireEvent.click(screen.getByRole('button', { name: 'casco' }));
    await flush();
    const sheet = screen.getByRole('dialog', { name: 'casco' });
    expect(document.activeElement).toBe(within(sheet).getByRole('heading', { name: 'casco' }));
    fireEvent.click(within(sheet).getByRole('button', { name: 'Add to my words' }));
    await flush();
    await waitFor(() => expect(screen.getByTestId('live-region').textContent).toBe('“casco” added to your words.'));
  });

  it('V and F answer while focus is on the statement text (D-b)', async () => {
    await start();
    const text = screen.getByText('Il casco va sempre allacciato');
    text.focus();
    fireEvent.keyDown(text, { key: 'f' });
    await flush();
    expect(m.answer).toHaveBeenCalledWith(expect.objectContaining({ choice: 'F' }));
  });

  it('Esc with the lightbox or the report sheet open does not open Pause', async () => {
    await start();
    fireEvent.click(screen.getByRole('button', { name: 'Enlarge the figure' }));
    expect(open()).toHaveLength(1);
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: 'Paused' })).toBeNull();
    expect(open().length).toBeLessThanOrEqual(1);
    screen.getByRole('dialog', { name: 'Enlarged figure' }).querySelector('button')?.click();
    await answer();
    fireEvent.click(screen.getByRole('button', { name: 'This explanation looks wrong' }));
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(open()).toHaveLength(1);
    open().forEach((d) => (d as HTMLDialogElement).close());
    // the Esc that has just closed a dialog does not go on to open Pause (w6 G4)
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(open()).toHaveLength(0);
    await act(() => new Promise((r) => setTimeout(r, 450)));
    fireEvent.keyDown(document.body, { key: 'Escape' });
    expect(open()).toHaveLength(1); // nothing open: Esc is Pause
    expect(open()[0]?.getAttribute('aria-labelledby')).toBe('session-sheet-title');
  });
});

// ---------------- Debrief: the one next step (5.8) ----------------

function debrief(over: Partial<MockDebriefView> = {}): MockDebriefView {
  const item = { qid: 'q9', text: 'Il sorpasso è vietato in curva.', figure: null, chapter: 4 };
  return {
    id: 'mk1',
    day: '2026-12-20',
    answered: 30,
    errors: 1,
    passed: true,
    wrong: [{ item, choice: 'F', answerTrue: true, why: null, topic: 'Right of way (Precedenza e incroci)' }],
    weakest: { chapter: 4, name: 'Right of way (Precedenza e incroci)', errors: 1 },
    weakRules: [],
    changed: { n: 0, rightToWrong: 0 },
    counted: true,
    perDay: 2,
    ...over,
  };
}

describe('Debrief', () => {
  it('the filled next step opens a practice on the wrong statements', async () => {
    m.getMockDebrief.mockResolvedValue(debrief());
    m.startMockReview.mockResolvedValue(sessionView({ id: 'rv1' }));
    render(<Debrief />);
    await flush();
    const filled = screen.getAllByRole('button').filter((b) => /filled/.test(b.className));
    expect(filled).toHaveLength(1);
    fireEvent.click(filled[0] as HTMLElement);
    await flush();
    expect(m.startMockReview).toHaveBeenCalledWith('mk1');
    expect(location.hash).toBe('#/session');
  });

  it('a review row: the right answer in plain ink with no tick, and the "written for this app" line only inside Why (D-47)', async () => {
    const wrong = debrief().wrong[0]!;
    m.getMockDebrief.mockResolvedValue(debrief({ wrong: [{ ...wrong, why: 'Perché in curva non si vede.' }] }));
    render(<Debrief />);
    await flush();
    const right = screen.getByText('The answer is VERO.');
    expect(right.querySelector('svg')).toBeNull();
    expect(right.parentElement?.querySelector('svg')).toBeNull();
    const fixed = screen.getByText('Explanation written for this app. The official answer is above.');
    expect(fixed.closest('details')).not.toBeNull();
  });

  it('no errors: nothing to review, one button back to today', async () => {
    m.getMockDebrief.mockResolvedValue(debrief({ errors: 0, wrong: [], weakest: null }));
    render(<Debrief />);
    await flush();
    expect(screen.getByText('No errors. Nothing to review.')).toBeTruthy();
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });
});
