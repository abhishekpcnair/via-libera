// @vitest-environment happy-dom
// Mock (UI-SPEC 5.7) and Debrief (5.8) screens against a stubbed facade.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MockDebriefView, SessionView, StatementView } from '../../src/app/api';

const h = vi.hoisted(() => ({
  api: {
    getToday: vi.fn(),
    startSession: vi.fn(),
    answer: vi.fn(),
    finishSession: vi.fn(),
    getProgress: vi.fn(() => Promise.resolve({ stops: [], repeated: [], topics: [], mocks: [], studyDays: 0 })),
    prefs: { get: () => ({ keys: true }) },
  },
  getOpenSession: vi.fn(),
  getTimedOutMock: vi.fn(),
  getMockDebrief: vi.fn(),
  startMockReview: vi.fn(),
  errorReviewOn: vi.fn(() => false),
  startErrorReview: vi.fn(),
}));

vi.mock('../../src/app/api', () => ({
  api: h.api,
  getOpenSession: h.getOpenSession,
  getTimedOutMock: h.getTimedOutMock,
  getMockDebrief: h.getMockDebrief,
  startMockReview: h.startMockReview,
  errorReviewOn: h.errorReviewOn,
  startErrorReview: h.startErrorReview,
  figureSources: (n: number) => ({ src: `/content/fig/${n}.svg`, fallback: null }),
}));

import { setLang } from '../../src/i18n/t';
import { Debrief } from '../../src/ui/screens/Debrief';
import { debriefLines } from '../../src/ui/screens/Debrief';
import { FROM_PLAN_KEY, Mock, TIME_UP_KEY } from '../../src/ui/screens/Mock';

beforeAll(() => {
  // jsdom has no modal dialogs: a minimal stand-in that toggles `open` and fires "close"
  const proto = HTMLDialogElement.prototype as HTMLDialogElement & { showModal: () => void; close: () => void };
  proto.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  proto.close = function (this: HTMLDialogElement) {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
});

const stmt = (i: number, chapter = 0): StatementView => ({ qid: `q${i}`, text: `Frase numero ${i}`, figure: null, chapter });

function session(over: Partial<SessionView> = {}): SessionView {
  const items = Array.from({ length: 30 }, (_, i) => stmt(i + 1));
  return {
    id: 'mock-1',
    kind: 'mock',
    stepId: null,
    reason: 'mock',
    topic: null,
    items,
    answers: items.map(() => null),
    startedAt: Date.now(),
    deadline: Date.now() + 20 * 60_000,
    ...over,
  };
}

const okAnswer = () => ({ correct: true, answerTrue: true, why: null, meaning: null, saved: Promise.resolve() });

beforeEach(() => {
  setLang('en');
  location.hash = '#/mock';
  sessionStorage.clear();
  localStorage.clear();
  h.getOpenSession.mockReturnValue(null);
  h.getTimedOutMock.mockReturnValue(null);
  h.api.getToday.mockResolvedValue({ day: '2026-12-20', steps: [], minutesLeft: 0, done: true, checkAnswered: 0 });
  h.api.startSession.mockImplementation(async () => session());
  h.api.answer.mockImplementation(okAnswer);
  h.api.finishSession.mockResolvedValue({});
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.useRealTimers();
});

const dots = () => within(screen.getByRole('group', { name: /^Statements/ })).getAllByRole('button');

describe('Mock: confirm', () => {
  it('shows the confirm card with one filled start button', () => {
    render(<Mock />);
    expect(screen.getByRole('heading', { level: 1, name: 'Mock exam' })).toBeTruthy();
    expect(screen.getByText('30 statements, 20 minutes, no help (no English, no word explanations) and no pause. You pass with 3 errors at most.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Start the mock' })).toBeTruthy();
    expect(h.api.startSession).not.toHaveBeenCalled();
  });

  it('says that English comes after the hand-in, and that it is early before the All topics stop (G1)', async () => {
    h.api.getProgress.mockResolvedValueOnce({ stops: [{ id: 'M2', state: 'now', progress: 0.2, checks: [] }], repeated: [], topics: [], mocks: [], studyDays: 1 });
    render(<Mock />);
    expect(screen.getByText('English meanings show after you hand in.')).toBeTruthy();
    expect(await screen.findByTestId('mock-early')).toBeTruthy();
  });

  it("a mock that is today's plan step has no early line, even before All topics (M-02)", async () => {
    h.api.getProgress.mockResolvedValueOnce({ stops: [{ id: 'M2', state: 'now', progress: 0.2, checks: [] }], repeated: [], topics: [], mocks: [], studyDays: 1 });
    h.api.getToday.mockResolvedValue({ day: '2026-12-20', steps: [{ id: 'b3', kind: 'mock', state: 'next' }], minutesLeft: 20, done: false, checkAnswered: 0 });
    render(<Mock />);
    await waitFor(() => expect(h.api.getToday).toHaveBeenCalled());
    await act(async () => undefined);
    expect(screen.queryByTestId('mock-early')).toBeNull();
  });

  it('says "English meanings show after you hand in" in English only (M-05)', () => {
    setLang('it');
    render(<Mock />);
    expect(screen.getByRole('button', { name: 'Inizia la simulazione' })).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/in inglese compare dopo la consegna|English meanings/i);
  });

  it('has no early line once All topics is reached', async () => {
    h.api.getProgress.mockResolvedValueOnce({ stops: [{ id: 'M2', state: 'done', progress: 1, checks: [] }], repeated: [], topics: [], mocks: [], studyDays: 9 });
    render(<Mock />);
    await waitFor(() => expect(h.api.getProgress).toHaveBeenCalled());
    await act(async () => undefined);
    expect(screen.queryByTestId('mock-early')).toBeNull();
  });

  it('starts a free mock and shows statement 1, the timer and 30 named dots', async () => {
    render(<Mock />);
    fireEvent.click(screen.getByRole('button', { name: 'Start the mock' }));
    await screen.findByText('Statement 1 of 30');
    expect(h.api.startSession).toHaveBeenCalledWith({ kind: 'mock' });
    // statement 1 takes focus as every later one does, so V and F work at once (M-10)
    await waitFor(() => expect(document.activeElement?.textContent).toBe('Frase numero 1'));
    expect(screen.getByText('Frase numero 1').getAttribute('lang')).toBe('it');
    expect(screen.getByText(/^Time left: (20:00|19:59)$/)).toBeTruthy();
    const d = dots();
    expect(d).toHaveLength(30);
    expect(d[11]?.getAttribute('aria-label')).toBe('Statement 12, not answered');
    expect(d[0]?.getAttribute('aria-current')).toBe('step');
    // no "I don't know" in a mock
    expect(screen.queryByRole('button', { name: "I don't know" })).toBeNull();
  });

  it("uses today's mock step when the plan has one", async () => {
    h.api.getToday.mockResolvedValue({
      day: '2026-12-20',
      steps: [{ id: 'b3', kind: 'mock', state: 'next' }],
      minutesLeft: 20,
      done: false,
      checkAnswered: 0,
    });
    render(<Mock />);
    fireEvent.click(screen.getByRole('button', { name: 'Start the mock' }));
    await screen.findByText('Statement 1 of 30');
    expect(h.api.startSession).toHaveBeenCalledWith({ kind: 'step', stepId: 'b3' });
  });

  it('shows an error card with Try again when the mock cannot start', async () => {
    h.api.startSession.mockRejectedValueOnce(new Error('boom'));
    render(<Mock />);
    fireEvent.click(screen.getByRole('button', { name: 'Start the mock' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByText('The mock did not start.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    await screen.findByText('Statement 1 of 30');
  });

  it('speaks natural Italian', () => {
    setLang('it');
    render(<Mock />);
    expect(screen.getByRole('button', { name: 'Inizia la simulazione' })).toBeTruthy();
    expect(screen.getByText('30 domande, 20 minuti, senza aiuti (niente inglese, niente spiegazioni delle parole) e senza pausa. Si passa con al massimo 3 errori.')).toBeTruthy();
  });

  it('says once that time ran out while the app was closed', () => {
    h.getTimedOutMock.mockReturnValue({ id: 'old-mock', day: '2026-12-19' });
    render(<Mock />);
    expect(screen.getByRole('status').textContent).toBe('Time ran out while the app was closed. This mock is not counted.');
    expect(screen.getByRole('button', { name: 'Start the mock' })).toBeTruthy();
    cleanup();
    render(<Mock />);
    expect(screen.queryByText(/Time ran out while the app was closed/)).toBeNull();
  });
});

describe('Mock: running', () => {
  it('resumes an open mock at the first unanswered statement, without the confirm card', () => {
    const answers = session().answers.map((_, i) => (i < 4 ? ('V' as const) : null));
    h.getOpenSession.mockReturnValue(session({ answers }));
    render(<Mock />);
    expect(screen.queryByRole('button', { name: 'Start the mock' })).toBeNull();
    expect(screen.getByText('Statement 5 of 30')).toBeTruthy();
    expect(dots()[3]?.getAttribute('aria-label')).toBe('Statement 4, answered');
  });

  it('marks the chosen answer, lets it change, and moves on with Next', () => {
    h.getOpenSession.mockReturnValue(session());
    render(<Mock />);
    const vero = screen.getByRole('button', { name: 'VERO' });
    fireEvent.click(vero);
    expect(vero.getAttribute('aria-pressed')).toBe('true');
    expect(h.api.answer).toHaveBeenLastCalledWith(expect.objectContaining({ sessionId: 'mock-1', index: 0, choice: 'V' }));
    // stays on the statement and the answer can change
    expect(screen.getByText('Statement 1 of 30')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'FALSO' }));
    expect(screen.getByRole('button', { name: 'FALSO' }).getAttribute('aria-pressed')).toBe('true');
    expect(h.api.answer).toHaveBeenLastCalledWith(expect.objectContaining({ index: 0, choice: 'F' }));
    expect(dots()[0]?.getAttribute('aria-label')).toBe('Statement 1, answered');
    fireEvent.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Statement 2 of 30')).toBeTruthy();
  });

  it('jumps with a dot; the grid is one tab stop moved with the arrow keys', () => {
    h.getOpenSession.mockReturnValue(session());
    render(<Mock />);
    const d = dots();
    expect(d.filter((b) => b.tabIndex === 0)).toHaveLength(1);
    d[0]?.focus();
    fireEvent.keyDown(d[0] as HTMLElement, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(d[1]);
    fireEvent.keyDown(d[1] as HTMLElement, { key: 'ArrowDown' });
    expect(document.activeElement).toBe(d[16]);
    fireEvent.keyDown(d[16] as HTMLElement, { key: 'End' });
    expect(document.activeElement).toBe(d[29]);
    expect(d.filter((b) => b.tabIndex === 0)).toEqual([d[29]]);
    fireEvent.click(d[29] as HTMLElement);
    expect(screen.getByText('Statement 30 of 30')).toBeTruthy();
    // last statement: no Next
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
  });

  it('asks before hand-in and names the blanks; Go back keeps the mock', async () => {
    h.getOpenSession.mockReturnValue(session());
    render(<Mock />);
    fireEvent.click(screen.getByRole('button', { name: 'VERO' }));
    fireEvent.click(screen.getByRole('button', { name: 'Hand in' }));
    const dlg = screen.getByRole('dialog', { name: 'Hand in the mock?' });
    // the hand-in sheet shows no answer data: no right or wrong, no changed answers (D-34, D-55)
    expect(within(dlg).queryByText(/You changed|right answer wrong/)).toBeNull();
    expect(within(dlg).getByText('29 not answered. They count as errors.')).toBeTruthy();
    // the sheet has its context: answered count and time left (m-17)
    expect(within(dlg).getByTestId('mock-handin-status').textContent).toMatch(/^1 of 30 answered · (20:00|19:59) left$/);
    fireEvent.click(within(dlg).getByRole('button', { name: 'Go back' }));
    expect(h.api.finishSession).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Hand in' }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Hand in the mock?' })).getByRole('button', { name: 'Hand in' }));
    await waitFor(() => expect(h.api.finishSession).toHaveBeenCalledWith('mock-1', 'handIn'));
    await waitFor(() => expect(location.hash).toBe('#/debrief'));
  });

  it('asks a plain question when all 30 are answered', () => {
    h.getOpenSession.mockReturnValue(session({ answers: session().answers.map(() => 'F' as const) }));
    render(<Mock />);
    fireEvent.click(screen.getByRole('button', { name: 'Hand in' }));
    const dlg = screen.getByRole('dialog', { name: 'Hand in the mock?' });
    expect(within(dlg).queryByText(/not answered/)).toBeNull();
    expect(within(dlg).getByTestId('mock-handin-status').textContent).toMatch(/^All 30 answered · (20:00|19:59) left$/);
  });

  it('leaves the mock after one confirmation', async () => {
    h.getOpenSession.mockReturnValue(session());
    render(<Mock />);
    fireEvent.click(screen.getByRole('button', { name: 'Leave the mock' }));
    const dlg = screen.getByRole('dialog', { name: 'Leave the mock?' });
    fireEvent.click(within(dlg).getByRole('button', { name: 'Leave' }));
    await waitFor(() => expect(h.api.finishSession).toHaveBeenCalledWith('mock-1', 'leave'));
    await waitFor(() => expect(location.hash).toBe('#/today'));
  });

  it('hands in by itself when time runs out and flags the notice for the debrief', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: false });
    h.getOpenSession.mockReturnValue(session({ deadline: Date.now() + 1500 }));
    render(<Mock />);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2100);
    });
    expect(h.api.finishSession).toHaveBeenCalledWith('mock-1', 'handIn');
    expect(sessionStorage.getItem(TIME_UP_KEY)).toBe('mock-1');
    expect(location.hash).toBe('#/debrief');
  });

  it('turns the timer to the warning state at 5 minutes with a clock icon', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: false });
    h.getOpenSession.mockReturnValue(session({ deadline: Date.now() + 5 * 60_000 + 500 }));
    render(<Mock />);
    expect(screen.getByText(/^Time left: 5:01$/)).toBeTruthy();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    const timer = screen.getByText(/^Time left: 5:00$/).parentElement as HTMLElement;
    expect(timer.querySelector('svg')).toBeTruthy();
  });

  it('shows the error card when an answer cannot be saved', async () => {
    h.getOpenSession.mockReturnValue(session());
    h.api.answer.mockImplementation(() => ({ ...okAnswer(), saved: Promise.reject(new Error('quota')) }));
    render(<Mock />);
    fireEvent.click(screen.getByRole('button', { name: 'VERO' }));
    expect(await screen.findByText('Your answer was not saved.')).toBeTruthy();
  });
});

function debrief(over: Partial<MockDebriefView> = {}): MockDebriefView {
  return {
    id: 'mock-1',
    day: '2026-12-20',
    answered: 30,
    errors: 2,
    passed: true,
    wrong: [
      { item: { ...stmt(3, 1), sub: 'Incrocio con semaforo' }, choice: 'V', answerTrue: false, why: 'Because the sign forbids it.', topic: 'Right of way (Precedenza e incroci)' },
      { item: stmt(9, 1), choice: null, answerTrue: true, why: null, topic: 'Right of way (Precedenza e incroci)' },
    ],
    weakest: { chapter: 1, name: 'Right of way (Precedenza e incroci)', errors: 2 },
    weakRules: [],
    changed: { n: 0, rightToWrong: 0 },
    counted: true,
    perDay: 2,
    ...over,
  };
}

describe('Debrief', () => {
  beforeEach(() => {
    location.hash = '#/debrief';
  });

  it('says how many answers changed before hand-in, in EN and IT, only when some did (D-55)', async () => {
    h.getMockDebrief.mockResolvedValue(debrief({ changed: { n: 3, rightToWrong: 1 } }));
    const { unmount } = render(<Debrief />);
    expect(await screen.findByText('You changed 3 answers. 1 of the changes made a right answer wrong.')).toBeTruthy();
    unmount();
    setLang('it');
    render(<Debrief />);
    expect(await screen.findByText('Hai cambiato 3 risposte. 1 volta una risposta giusta è diventata sbagliata.')).toBeTruthy();
    cleanup();
    h.getMockDebrief.mockResolvedValue(debrief());
    render(<Debrief />);
    await screen.findByTestId('verdict');
    expect(screen.queryByTestId('debrief-changed')).toBeNull();
  });

  it('names the rule on each wrong row, the topic when the bank has none, and the rules behind the errors (ruling #8)', async () => {
    h.getMockDebrief.mockResolvedValue(
      debrief({
        weakRules: [
          { key: '1:4', name: 'Incrocio con semaforo', chapter: 1, topic: 'Right of way (Precedenza e incroci)', errors: 2 },
          { key: '1:9', name: null, chapter: 1, topic: 'Right of way (Precedenza e incroci)', errors: 1 },
        ],
      }),
    );
    render(<Debrief />);
    const rules = await screen.findByTestId('debrief-rules');
    // m-09: only the rules with 2 errors or more
    expect(rules.textContent).toBe('The rule you got wrong more than once: Incrocio con semaforo (2 errors).');
    expect(within(rules).getByText('Incrocio con semaforo').getAttribute('lang')).toBe('it');
    expect(screen.getAllByText('Rule:').length).toBe(1);
    expect(screen.getByText('Topic: Right of way (Precedenza e incroci)')).toBeTruthy();
  });

  it('a mock past the first 2 of a day says it is scored but not counted, with no ordinal (ruling #10, D-78), in EN and IT', async () => {
    h.getMockDebrief.mockResolvedValue(debrief({ counted: false }));
    const { unmount } = render(<Debrief />);
    expect((await screen.findByTestId('debrief-not-counted')).textContent).toBe(
      'This mock is scored, but it does not count: only the first 2 mocks of a day count toward “Mock-ready” and “Book the exam”.',
    );
    unmount();
    setLang('it');
    render(<Debrief />);
    expect((await screen.findByTestId('debrief-not-counted')).textContent).toContain('contano solo le prime 2 simulazioni del giorno');
    cleanup();
    setLang('en');
    h.getMockDebrief.mockResolvedValue(debrief());
    render(<Debrief />);
    await screen.findByTestId('verdict');
    expect(screen.queryByTestId('debrief-not-counted')).toBeNull();
  });

  it('shows the verdict in words, the fixed line, the wrong statements and the weakest topic', async () => {
    h.getMockDebrief.mockResolvedValue(debrief());
    render(<Debrief />);
    expect(await screen.findByText('Passed: 2 errors.')).toBeTruthy();
    expect(screen.getByText('To be safe, aim for about 2 errors or fewer in your mocks.')).toBeTruthy();
    expect(screen.queryByText(/all'esame/)).toBeNull(); // IT only
    // answered-wrong statements in one list; the blank ones in a second one, open, under their own title
    const [list, blankList] = screen.getAllByRole('list');
    expect(within(list!).getAllByRole('listitem')).toHaveLength(1);
    expect(within(list!).getByText('Your answer: VERO')).toBeTruthy();
    expect(within(list!).getByText('The answer is FALSO.')).toBeTruthy();
    expect(screen.getByRole('heading', { name: '1 statement not answered: it counts as an error' })).toBeTruthy();
    expect(within(blankList!).getAllByRole('listitem')).toHaveLength(1);
    expect(within(blankList!).getByText('You did not answer')).toBeTruthy();
    expect(within(blankList!).getByText('The answer is VERO.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Back to today' })).toBeNull(); // one next step
    // Why is folded
    const why = within(list!).getByText('Why?').closest('details') as HTMLDetailsElement;
    expect(why.open).toBe(false);
    expect(screen.getByText('Most of your errors were in: Right of way (Precedenza e incroci).')).toBeTruthy();
  });

  it('"Show all" counts its own list: the wrong ones and the blank ones apart', async () => {
    const wrong = Array.from({ length: 22 }, (_, i) => ({ item: stmt(i + 1, 2), choice: i < 14 ? ('F' as const) : null, answerTrue: true, why: null }));
    h.getMockDebrief.mockResolvedValue(debrief({ errors: 22, passed: false, wrong }));
    render(<Debrief />);
    fireEvent.click(await screen.findByRole('button', { name: 'Show all 14 wrong' }));
    expect(screen.getByRole('button', { name: 'Show all 8 not answered' })).toBeTruthy();
    expect(within(screen.getAllByRole('list')[0]!).getAllByRole('listitem')).toHaveLength(14);
  });

  it('offers "Practise these N" and opens a review session', async () => {
    h.getMockDebrief.mockResolvedValue(debrief());
    h.startMockReview.mockResolvedValue({ id: 'practice-1' });
    render(<Debrief />);
    fireEvent.click(await screen.findByRole('button', { name: 'Practise these 2' }));
    await waitFor(() => expect(h.startMockReview).toHaveBeenCalledWith('mock-1'));
    await waitFor(() => expect(location.hash).toBe('#/session'));
  });

  it('with the error review on (D-57): "Practise the rules you missed" opens it instead of the re-ask', async () => {
    h.errorReviewOn.mockReturnValue(true);
    try {
      h.getMockDebrief.mockResolvedValue(debrief());
      h.startErrorReview.mockResolvedValue({ id: 'practice-2' });
      render(<Debrief />);
      fireEvent.click(await screen.findByRole('button', { name: 'Practise the rules you missed' }));
      await waitFor(() => expect(h.startErrorReview).toHaveBeenCalledWith({ mockId: 'mock-1' }));
      expect(h.startMockReview).not.toHaveBeenCalledWith('mock-1');
      await waitFor(() => expect(location.hash).toBe('#/session'));
    } finally {
      h.errorReviewOn.mockReturnValue(false);
    }
  });

  it('names no topic when the errors are spread, and reassures an early fail with a link to the plan (U-05, G1)', async () => {
    h.api.getProgress.mockResolvedValue({ stops: [{ id: 'M2', state: 'now', progress: 0.3, checks: [] }], repeated: [], topics: [], mocks: [], studyDays: 2 });
    const wrong = Array.from({ length: 6 }, (_, i) => ({ item: stmt(i + 1, i), choice: 'F' as const, answerTrue: true, why: null, topic: `T${i}` }));
    h.getMockDebrief.mockResolvedValue(debrief({ errors: 6, passed: false, wrong, weakest: { chapter: 0, name: 'T0', errors: 1 } }));
    render(<Debrief />);
    expect(await screen.findByTestId('debrief-spread')).toBeTruthy();
    expect(screen.queryByText(/^Most of your errors were in/)).toBeNull();
    const early = await screen.findByTestId('debrief-early');
    expect(early.textContent).toContain('It is early for mocks: follow the plan on Today.');
    // a text Button, not a link (m-09)
    fireEvent.click(within(early).getByRole('button', { name: 'See the plan' }));
    expect(location.hash).toBe('#/today');
    h.api.getProgress.mockResolvedValue({ stops: [], repeated: [], topics: [], mocks: [], studyDays: 0 });
  });

  it('the first mock the plan offered is the baseline: no "early" line (M-02)', async () => {
    sessionStorage.setItem(FROM_PLAN_KEY, 'mock-1');
    h.api.getProgress.mockResolvedValue({ stops: [{ id: 'M2', state: 'now', progress: 0.3, checks: [] }], repeated: [], topics: [], mocks: [{ id: 'mock-1', day: '2026-12-20', errors: 12 }], studyDays: 2 });
    h.getMockDebrief.mockResolvedValue(debrief({ errors: 12, passed: false }));
    render(<Debrief />);
    expect((await screen.findByTestId('debrief-baseline')).textContent).toBe('This first mock is your starting point. Keep following Today.');
    expect(screen.queryByTestId('debrief-early')).toBeNull();
    expect(document.body.textContent).not.toContain('It is early for mocks');
    cleanup();
    // a later plan mock that fails early: the reassurance stays, "it is early for mocks" goes
    h.api.getProgress.mockResolvedValue({
      stops: [{ id: 'M2', state: 'now', progress: 0.3, checks: [] }], repeated: [], topics: [],
      mocks: [{ id: 'mock-0', day: '2026-12-18', errors: 14 }, { id: 'mock-1', day: '2026-12-20', errors: 12 }], studyDays: 4,
    });
    render(<Debrief />);
    const early = await screen.findByTestId('debrief-early');
    expect(early.textContent).toContain('Many errors are normal at the start');
    expect(early.textContent).not.toContain('It is early for mocks');
    expect(screen.queryByTestId('debrief-baseline')).toBeNull();
    h.api.getProgress.mockResolvedValue({ stops: [], repeated: [], topics: [], mocks: [], studyDays: 0 });
  });

  it('m-09: a topic only with more than half of the errors, rules only with 2 errors or more', () => {
    const w = (n: number) => Array.from({ length: n }, (_, i) => ({ item: stmt(i), choice: 'F' as const, answerTrue: true, why: null, topic: 'T' }));
    const rule = (errors: number, key = `k${errors}`) => ({ key, name: 'R', chapter: 0, topic: 'T', errors });
    // 2 of 6 in one topic: not "most of your errors", the spread line
    expect(debriefLines({ wrong: w(6), weakest: { chapter: 0, name: 'T', errors: 2 }, spread: false, weakRules: [] })).toEqual({ topic: null, spread: true, rules: [] });
    // 4 of 6: named
    expect(debriefLines({ wrong: w(6), weakest: { chapter: 0, name: 'T', errors: 4 }, spread: false, weakRules: [] }).topic).toBe('T');
    // exactly half (3 of 6): not more than half
    expect(debriefLines({ wrong: w(6), weakest: { chapter: 0, name: 'T', errors: 3 }, spread: false, weakRules: [] }).topic).toBeNull();
    // every rule with 1 error: no rules line
    expect(debriefLines({ wrong: w(3), weakest: null, spread: true, weakRules: [rule(1, 'a'), rule(1, 'b'), rule(1, 'c')] }).rules).toEqual([]);
    expect(debriefLines({ wrong: w(3), weakest: null, spread: true, weakRules: [rule(2), rule(1)] }).rules.map((r) => r.errors)).toEqual([2]);
  });

  it('shows the spread line for the facade shape: no topic named, spread set (U-05, weakestOf)', async () => {
    const wrong = Array.from({ length: 6 }, (_, i) => ({ item: stmt(i + 1, i), choice: 'F' as const, answerTrue: true, why: null, topic: `T${i}` }));
    h.getMockDebrief.mockResolvedValue(debrief({ errors: 6, passed: false, wrong, weakest: null, spread: true }));
    render(<Debrief />);
    expect(await screen.findByTestId('debrief-spread')).toBeTruthy();
    expect(screen.queryByText(/^Most of your errors were in/)).toBeNull();
  });

  it('one error: no topic line and no spread line, the rule line names its rule (D-78)', async () => {
    const wrong = [{ item: { ...stmt(3, 1), sub: 'Incrocio con semaforo' }, choice: 'V' as const, answerTrue: false, why: null, topic: 'Right of way (Precedenza e incroci)' }];
    h.getMockDebrief.mockResolvedValue(debrief({ errors: 1, wrong, weakest: null, spread: false }));
    render(<Debrief />);
    await screen.findByTestId('verdict');
    expect(screen.queryByTestId('debrief-spread')).toBeNull();
    expect(screen.queryByText(/^Most of your errors were in/)).toBeNull();
  });

  it('"Show all" moves focus to the first row it added; English users get the meaning in each row', async () => {
    const wrong = Array.from({ length: 7 }, (_, i) => ({ item: stmt(i + 1, 2), choice: 'F' as const, answerTrue: true, why: 'Perché sì.', topic: 'T', meaning: `Meaning ${i + 1}` }));
    h.getMockDebrief.mockResolvedValue(debrief({ errors: 7, passed: false, wrong, weakest: { chapter: 2, name: 'T', errors: 7 } }));
    render(<Debrief />);
    expect(await screen.findByText('Meaning 1')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Show all 7 wrong' }));
    await waitFor(() => expect(document.activeElement?.textContent).toContain('Frase numero 6'));
    expect(document.activeElement?.tagName).toBe('LI');
  });

  it('says Non superato in Italian with the exam term once', async () => {
    setLang('it');
    const wrong = Array.from({ length: 6 }, (_, i) => ({ item: stmt(i + 1, 2), choice: 'F' as const, answerTrue: true, why: null }));
    h.getMockDebrief.mockResolvedValue(debrief({ errors: 6, passed: false, wrong, weakest: { chapter: 2, name: 'Segnali di pericolo', errors: 6 } }));
    render(<Debrief />);
    expect(await screen.findByText('Non superato: 6 errori. Si passa con al massimo 3.')).toBeTruthy();
    expect(screen.getAllByText("(all'esame: respinto)")).toHaveLength(1);
    expect(screen.getByText('Per andare sul sicuro, punta a circa 2 errori o meno nelle simulazioni.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Esercitati su queste 6' })).toBeTruthy();
  });

  // w4-r2 (UI-SPEC 5.8, D-45, D-51): the exam's word is shown in English too, marked as Italian
  it('shows the exam term in English too, with the Italian word marked', async () => {
    h.getMockDebrief.mockResolvedValue(debrief({ errors: 6, passed: false }));
    render(<Debrief />);
    const verdict = await screen.findByTestId('verdict');
    expect(verdict.textContent).toContain('(at the exam: respinto)');
    const word = within(verdict).getByText('respinto');
    expect(word.getAttribute('lang')).toBe('it');
    cleanup();
    h.getMockDebrief.mockResolvedValue(debrief({ errors: 2, passed: true, wrong: [] }));
    render(<Debrief />);
    expect((await screen.findByTestId('verdict')).textContent).toContain('(at the exam: idoneo)');
  });

  it('with no errors says so and goes back to today', async () => {
    h.getMockDebrief.mockResolvedValue(debrief({ errors: 0, wrong: [], weakest: null }));
    render(<Debrief />);
    expect(await screen.findByText('No errors. Nothing to review.')).toBeTruthy();
    expect(screen.getByText('Passed: 0 errors.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Back to today' }));
    expect(location.hash).toBe('#/today');
  });

  it('shows the time-up notice once for that mock', async () => {
    sessionStorage.setItem(TIME_UP_KEY, 'mock-1');
    h.getMockDebrief.mockResolvedValue(debrief());
    render(<Debrief />);
    expect(await screen.findByText('Time is up. The mock was handed in.')).toBeTruthy();
    expect(sessionStorage.getItem(TIME_UP_KEY)).toBeNull();
  });

  it('has an empty state when there is no mock', async () => {
    h.getMockDebrief.mockResolvedValue(null);
    render(<Debrief />);
    expect(await screen.findByText('There is no mock to show yet.')).toBeTruthy();
  });

  it('shows an error card and retries', async () => {
    h.getMockDebrief.mockRejectedValueOnce(new Error('db closed')).mockResolvedValue(debrief());
    render(<Debrief />);
    expect(await screen.findByText('The mock result did not load.')).toBeTruthy();
    expect(screen.getByText('Your progress is safe.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('Passed: 2 errors.')).toBeTruthy();
  });
});
