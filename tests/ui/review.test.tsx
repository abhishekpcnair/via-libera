// @vitest-environment happy-dom
// Review screens (UI-SPEC 5.9, 5.10, 5.11): Mistakes, Words, Progress. The facade is mocked; screens never import model or store.
import { readFileSync } from 'node:fs';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GoalStatus, MistakeRow, MistakesView, ProgressView, WordView } from '../../src/app/api';

const h = vi.hoisted(() => ({
  getMistakes: vi.fn(),
  getWords: vi.fn(),
  getProgress: vi.fn(),
  getToday: vi.fn(),
  getGoalStatus: vi.fn(),
  keepGoalPlan: vi.fn(),
  chaptersWithRules: vi.fn(),
  startReview: vi.fn(),
  statementOf: vi.fn(),
  setPrefs: vi.fn(),
  showSession: vi.fn(),
}));

vi.mock('../../src/app/api', () => ({
  api: {
    subscribe: () => () => {},
    version: () => 1,
    getMistakes: h.getMistakes,
    getWords: h.getWords,
    getProgress: h.getProgress,
    getToday: h.getToday,
    prefs: { get: () => ({}), set: h.setPrefs },
  },
  getGoalStatus: h.getGoalStatus,
  keepGoalPlan: h.keepGoalPlan,
  chaptersWithRules: h.chaptersWithRules,
  startReview: h.startReview,
  statementOf: h.statementOf,
  figureSources: (n: number) => ({ src: `/content/fig/${n}.svg`, fallback: null }),
  REVIEW_MAX: 20,
}));
vi.mock('../../src/ui/screens/Session', () => ({ showSession: h.showSession }));

import { fmtDate, setLang } from '../../src/i18n/t';
import { Mistakes, MISTAKES_PAGE, TOPIC_ROWS } from '../../src/ui/screens/Mistakes';
import { Progress } from '../../src/ui/screens/Progress';
import { clearGoalMove } from '../../src/ui/screens/GoalCard';
import { Words } from '../../src/ui/screens/Words';

const row = (qid: string, chapter: number, extra: Partial<MistakeRow> = {}): MistakeRow => ({
  item: { qid, text: `Frase ${qid}`, figure: null, chapter },
  lastTs: Date.parse('2027-03-03T10:00:00'),
  due: '2027-03-05',
  dueToday: false,
  isNew: false,
  ...extra,
});

const mistakes = (over: Partial<MistakesView> = {}): MistakesView => ({
  learned: 34,
  dueToday: 2,
  groups: [
    { chapter: 4, name: 'Right of way (Precedenza e incroci)', rows: [row('q1', 4, { dueToday: true }), row('q2', 4, { isNew: true })] },
    { chapter: 7, name: 'Signs (Segnali)', rows: [row('q3', 7, { dueToday: true })] },
  ],
  ...over,
});

const goal = (over: Partial<GoalStatus> = {}): GoalStatus => ({
  kind: 'noDate',
  minutes: 30,
  examDate: null,
  lo: '2027-03-10',
  hi: '2027-04-02',
  needMinutes: null,
  moveTo: null,
  studied: null,
  firstGuess: false,
  startsToday: false,
  kept: false,
  ...over,
});

const progress = (over: Partial<ProgressView> = {}): ProgressView => ({
  stops: [
    { id: 'M0', state: 'done', progress: 1, checks: [] },
    {
      id: 'M1', state: 'now', progress: 0.4,
      checks: [
        { key: 'trapAnswers', have: 24, need: 60, ok: false },
        { key: 'trapRate', have: 12, need: 13, ok: true, atMost: true },
      ],
    },
    { id: 'M2', state: 'later', progress: 0.2, checks: [] },
    { id: 'M3', state: 'later', progress: 0, checks: [] },
    { id: 'M4', state: 'later', progress: 0, checks: [] },
    { id: 'M5', state: 'later', progress: 0, checks: [] },
  ],
  repeated: [],
  topics: [
    { chapter: 9, name: 'Lights (Luci)', right: 0, total: 0, weight: 1 },
    { chapter: 4, name: 'Right of way (Precedenza e incroci)', right: 6, total: 10, weight: 2 },
    { chapter: 7, name: 'Signs (Segnali)', right: 9, total: 10, weight: 1 },
  ],
  mocks: [],
  studyDays: 4,
  ...over,
});

beforeEach(() => {
  setLang('en');
  location.hash = '#/mistakes';
  Object.values(h).forEach((f) => f.mockReset());
  h.chaptersWithRules.mockResolvedValue(new Set([4]));
  h.getGoalStatus.mockResolvedValue(goal());
  h.statementOf.mockImplementation((qid: string) => ({ qid, text: `Frase ${qid}`, figure: null, chapter: 1 }));
});

afterEach(() => {
  cleanup();
  clearGoalMove();
  vi.useRealTimers();
});

describe('Mistakes', () => {
  it("says how many of the due mistakes today's plan includes; the rest is optional (M-07)", async () => {
    h.getMistakes.mockResolvedValue(mistakes({ dueToday: 58 }));
    h.getToday.mockResolvedValue({ day: '2027-03-03', steps: [{ id: 'r0', kind: 'due', size: 10 }, { id: 'p1', kind: 'practice', size: 10 }, { id: 'r1', kind: 'due', size: 6 }], minutesLeft: 20, done: false, checkAnswered: 60 });
    render(<Mistakes />);
    expect((await screen.findByTestId('plan-share')).textContent).toBe("Today's plan includes 16 of them; the rest is optional extra review.");
    expect(screen.getByRole('button', { name: 'Practise due mistakes (58)' })).toBeTruthy();
    cleanup();
    // none planned: still says so
    h.getToday.mockResolvedValue({ day: '2027-03-03', steps: [], minutesLeft: 0, done: true, checkAnswered: 60 });
    render(<Mistakes />);
    expect((await screen.findByTestId('plan-share')).textContent).toBe("Today's plan includes none of them; the rest is optional extra review.");
    cleanup();
    // all of them planned, or no plan to read: no line
    h.getToday.mockResolvedValue({ day: '2027-03-03', steps: [{ id: 'r0', kind: 'due', size: 58 }], minutesLeft: 20, done: false, checkAnswered: 60 });
    render(<Mistakes />);
    await screen.findByRole('button', { name: 'Practise due mistakes (58)' });
    expect(screen.queryByTestId('plan-share')).toBeNull();
    cleanup();
    h.getToday.mockRejectedValue(new Error('no plan'));
    render(<Mistakes />);
    await screen.findByRole('button', { name: 'Practise due mistakes (58)' });
    expect(screen.queryByTestId('plan-share')).toBeNull();
    setLang('it');
    cleanup();
    h.getToday.mockResolvedValue({ day: '2027-03-03', steps: [{ id: 'r0', kind: 'due', size: 4 }], minutesLeft: 20, done: false, checkAnswered: 60 });
    render(<Mistakes />);
    expect((await screen.findByTestId('plan-share')).textContent).toBe('Il piano di oggi ne include 4; il resto è ripasso in più, facoltativo.');
  });

  it('each row and each topic toggle is described by its own text, so equal names stay apart (m-18)', async () => {
    h.getToday.mockResolvedValue({ day: '2027-03-03', steps: [], minutesLeft: 0, done: true, checkAnswered: 60 });
    const many = Array.from({ length: 5 }, (_, i) => row(`m${i}`, 4));
    h.getMistakes.mockResolvedValue(mistakes({ groups: [{ chapter: 4, name: 'Right of way (Precedenza e incroci)', rows: many }] }));
    render(<Mistakes />);
    const chevrons = await screen.findAllByRole('button', { name: 'Show the answer and why' });
    const described = chevrons.map((b) => document.getElementById(b.getAttribute('aria-describedby') ?? '')?.textContent);
    expect(described).toEqual(['Frase m0', 'Frase m1', 'Frase m2']);
    const toggle = screen.getByRole('button', { name: 'Show all 5 in this topic' });
    expect(document.getElementById(toggle.getAttribute('aria-describedby') ?? '')?.textContent).toMatch(/^Right of way/);
  });

  it('shows learned count, groups by topic, tags and the one filled button', async () => {
    h.getMistakes.mockResolvedValue(mistakes());
    render(<Mistakes />);
    expect(await screen.findByText('34 learned')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Mistakes' })).toBeTruthy();
    const g1 = screen.getByRole('region', { name: /Right of way/ });
    // one of its two mistakes is due: the header counts only that one
    expect(within(g1).getByText('1 to review today')).toBeTruthy();
    expect(within(g1).getByText('Due today')).toBeTruthy();
    expect(within(g1).getByText('New to you')).toBeTruthy();
    expect(within(g1).getAllByText(`Last answered ${fmtDate('2027-03-03')}`)).toHaveLength(2);
    const stmt = within(g1).getByText('Frase q1');
    expect(stmt.getAttribute('lang')).toBe('it');
    const btn = screen.getByRole('button', { name: 'Practise due mistakes (2)' });
    expect(btn.className).toMatch(/filled/);
    expect(document.querySelectorAll('button[class*="filled"]')).toHaveLength(1);
  });

  it('marks the Italian part of an EN topic name with lang="it" (WCAG 3.1.2)', async () => {
    h.getMistakes.mockResolvedValue(mistakes());
    render(<Mistakes />);
    await screen.findByText('Right of way', { exact: false });
    const heads = [...document.querySelectorAll('h2')].map((e) => e.querySelector('[lang="it"]')?.textContent);
    expect(heads).toEqual(['Precedenza e incroci', 'Segnali']);
  });

  it('names the rule on a row when the bank has one, in Italian (ruling #8)', async () => {
    h.getMistakes.mockResolvedValue(
      mistakes({ groups: [{ chapter: 4, name: 'Right of way (Precedenza e incroci)', rows: [row('q1', 4, { item: { qid: 'q1', text: 'Frase q1', figure: null, chapter: 4, sub: 'Incrocio con semaforo' } }), row('q2', 4)] }] }),
    );
    render(<Mistakes />);
    const name = await screen.findByText('Incrocio con semaforo');
    expect(name.getAttribute('lang')).toBe('it');
    expect(name.parentElement!.textContent).toBe('Rule: Incrocio con semaforo');
    expect(screen.getAllByText('Rule:')).toHaveLength(1);
  });

  it('reserves the thumbnail box before the figure loads, so rows do not shift (DEF-24)', async () => {
    const withFig = row('q9', 4, { dueToday: true });
    h.getMistakes.mockResolvedValue(
      mistakes({ groups: [{ chapter: 4, name: 'Right of way (Precedenza e incroci)', rows: [{ ...withFig, item: { ...withFig.item, figure: 12 } }] }] }),
    );
    render(<Mistakes />);
    const img = (await screen.findByRole('button', { name: 'Enlarge the figure' })).querySelector('img');
    expect(img?.getAttribute('width')).toBe('86');
    expect(img?.getAttribute('height')).toBe('86');
  });

  it('starts the review and opens the session', async () => {
    h.getMistakes.mockResolvedValue(mistakes());
    h.startReview.mockResolvedValue({ id: 'practice-1' });
    render(<Mistakes />);
    fireEvent.click(await screen.findByRole('button', { name: 'Practise due mistakes (2)' }));
    await waitFor(() => expect(h.showSession).toHaveBeenCalledWith('practice-1'));
    expect(h.startReview).toHaveBeenCalledWith('mistakes');
  });

  it('shows an error card when the review cannot start, and retries', async () => {
    h.getMistakes.mockResolvedValue(mistakes());
    h.startReview.mockRejectedValueOnce(new Error('boom')).mockResolvedValueOnce({ id: 'p2' });
    render(<Mistakes />);
    fireEvent.click(await screen.findByRole('button', { name: 'Practise due mistakes (2)' }));
    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText('We could not start the review.')).toBeTruthy();
    fireEvent.click(within(alert).getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(h.showSession).toHaveBeenCalledWith('p2'));
  });

  it('says nothing is due and still offers the open mistakes as practice when no mistake is due', async () => {
    h.getMistakes.mockResolvedValue(mistakes({ dueToday: 0 }));
    render(<Mistakes />);
    expect(await screen.findByText('No mistakes to review today: they come back when it is time. If you like, review them now.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: /Practise due mistakes/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Practise these mistakes (3)' })).toBeTruthy();
  });

  it('with nothing due the topic header counts mistakes, and a long list says how many one block takes', async () => {
    const rows = Array.from({ length: 22 }, (_, i) => row(`q${i}`, 4, {}));
    h.getMistakes.mockResolvedValue({ learned: 0, dueToday: 0, groups: [{ chapter: 4, name: 'Topic', rows }] });
    render(<Mistakes />);
    expect(await screen.findByText('22 mistakes')).toBeTruthy();
    expect(screen.queryByText(/^\d+ to review today$/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Practise 20 of these mistakes' })).toBeTruthy();
  });

  it('empty state: one action, a first practice block (US-11, w4-r1 B3)', async () => {
    h.getMistakes.mockResolvedValue({ learned: 0, dueToday: 0, groups: [] });
    render(<Mistakes />);
    expect(await screen.findByText('No mistakes yet. They appear here after your first practice.')).toBeTruthy();
    expect(screen.queryByText(/learned/)).toBeNull();
    expect(screen.getByRole('button', { name: 'Start a practice block' }).className).toMatch(/outlined/);
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('every mistake learned: no "No mistakes yet", and "Practise more" (w4-r1 B3)', async () => {
    h.getMistakes.mockResolvedValue({ learned: 4, dueToday: 0, groups: [] });
    render(<Mistakes />);
    expect(await screen.findByText('4 learned')).toBeTruthy();
    expect(screen.getByText('No open mistakes. New ones appear here after practice.')).toBeTruthy();
    expect(screen.queryByText(/No mistakes yet/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Practise more' }));
    expect(location.hash).toBe('#/practice');
  });

  it('error state with Try again reloads', async () => {
    h.getMistakes.mockRejectedValueOnce(new Error('store down')).mockResolvedValueOnce(mistakes());
    render(<Mistakes />);
    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText('We could not load this page.')).toBeTruthy();
    expect(within(alert).getByText('Your progress is safe.')).toBeTruthy();
    fireEvent.click(within(alert).getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText('34 learned')).toBeTruthy();
  });

  it('loading: nothing visible before 300ms, then the skeleton', async () => {
    vi.useFakeTimers();
    h.getMistakes.mockReturnValue(new Promise(() => {}));
    render(<Mistakes />);
    const sk = screen.getByTestId('review-skeleton');
    expect(sk.getAttribute('aria-busy')).toBe('true');
    expect(sk.querySelectorAll('[aria-hidden="true"]')).toHaveLength(0);
    act(() => {
      vi.advanceTimersByTime(310);
    });
    expect(sk.querySelectorAll('[aria-hidden="true"]').length).toBeGreaterThan(0);
  });

  it('a topic shows 3 rows, then "Show all N in this topic" opens and folds it again', async () => {
    const rows = Array.from({ length: 7 }, (_, i) => row(`t${i}`, 4));
    h.getMistakes.mockResolvedValue({ learned: 0, dueToday: 0, groups: [{ chapter: 4, name: 'Signs (Segnali)', rows }] });
    render(<Mistakes />);
    await screen.findByText('Frase t0');
    const listed = () => screen.getAllByRole('listitem').filter((li) => li.textContent?.startsWith('Frase')).length;
    expect(listed()).toBe(TOPIC_ROWS);
    const all = screen.getByRole('button', { name: 'Show all 7 in this topic' });
    expect(all.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(all);
    expect(listed()).toBe(7);
    const fewer = screen.getByRole('button', { name: 'Show fewer' });
    expect(fewer.getAttribute('aria-expanded')).toBe('true');
    fireEvent.click(fewer);
    expect(listed()).toBe(TOPIC_ROWS);
  });

  it('every row opens to the whole statement, the official answer, the Why and the meaning', async () => {
    const r = { ...row('q1', 4), answerTrue: false, why: 'Perché il segnale vieta la svolta.', meaning: 'The sign allows the turn.' };
    h.getMistakes.mockResolvedValue({ learned: 0, dueToday: 0, groups: [{ chapter: 4, name: 'Signs (Segnali)', rows: [r, row('q2', 4)] }] });
    render(<Mistakes />);
    const open = (await screen.findAllByRole('button', { name: 'Show the answer and why' }))[0]!;
    // every row has the control, not only the rows whose text is cut
    expect(screen.getAllByRole('button', { name: 'Show the answer and why' })).toHaveLength(2);
    expect(open.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByText('The answer is FALSO.')).toBeNull();
    fireEvent.click(open);
    expect(open.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByText('The answer is FALSO.')).toBeTruthy();
    expect(screen.getByText('Perché il segnale vieta la svolta.')).toBeTruthy();
    expect(screen.getByText('The sign allows the turn.')).toBeTruthy();
  });

  it('explains "New to you" once, and the figure button is told apart by its statement', async () => {
    const f = row('q9', 4, { isNew: true });
    h.getMistakes.mockResolvedValue(mistakes({ groups: [{ chapter: 4, name: 'Signs (Segnali)', rows: [{ ...f, item: { ...f.item, figure: 12 } }] }] }));
    render(<Mistakes />);
    expect(await screen.findByText("New to you: you chose I don't know in the check.")).toBeTruthy();
    const thumb = screen.getByRole('button', { name: 'Enlarge the figure' });
    expect(document.getElementById(thumb.getAttribute('aria-describedby')!)?.textContent).toBe('Frase q9');
    expect(thumb.querySelector('img')?.getAttribute('alt')).toBe('');
  });

  it('pages lists over 200 rows', async () => {
    const rows = Array.from({ length: MISTAKES_PAGE + 5 }, (_, i) => row(`r${i}`, 4));
    h.getMistakes.mockResolvedValue({ learned: 0, dueToday: 0, groups: [{ chapter: 4, name: 'Topic', rows }] });
    render(<Mistakes />);
    await screen.findByText('Frase r0');
    fireEvent.click(screen.getByRole('button', { name: `Show all ${MISTAKES_PAGE + 5} in this topic` }));
    expect(screen.getAllByRole('listitem').filter((li) => li.textContent?.startsWith('Frase'))).toHaveLength(MISTAKES_PAGE);
    fireEvent.click(screen.getByRole('button', { name: 'Show more' }));
    expect(screen.getByText(`Frase r${MISTAKES_PAGE + 4}`)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Show more' })).toBeNull();
  });

  it('has the Mistakes | Words sub-tabs with the current one marked', async () => {
    h.getMistakes.mockResolvedValue(mistakes());
    render(<Mistakes />);
    const nav = screen.getByRole('navigation', { name: 'Mistakes and words' });
    expect(within(nav).getByRole('link', { name: 'Mistakes' }).getAttribute('aria-current')).toBe('page');
    expect(within(nav).getByRole('link', { name: 'Words' }).getAttribute('href')).toBe('#/mistakes/words');
    await screen.findByText('34 learned');
  });

  it('Italian wording', async () => {
    setLang('it');
    h.getMistakes.mockResolvedValue(mistakes());
    render(<Mistakes />);
    expect(await screen.findByText('34 già imparati')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Ripassa gli errori di oggi (2)' })).toBeTruthy();
    expect(screen.getAllByText('Da ripassare oggi').length).toBeGreaterThan(0);
    expect(screen.getByText('Nuova per te')).toBeTruthy();
  });
});

describe('Words', () => {
  const words: WordView[] = [
    { word: 'sorpasso', meaning: 'overtaking', trap: null, own: null, qids: ['q1'] },
    { word: 'banchina', meaning: null, trap: null, own: null, qids: ['q2'] },
  ];

  it('EN: word, meaning, source statement and Review words', async () => {
    h.getWords.mockResolvedValue(words);
    h.startReview.mockResolvedValue({ id: 'w1' });
    location.hash = '#/mistakes/words';
    render(<Words />);
    const word = await screen.findByText('sorpasso');
    expect(word.getAttribute('lang')).toBe('it');
    expect(screen.getByText('overtaking')).toBeTruthy();
    expect(screen.queryByText('Your note')).toBeNull(); // no empty note row: notes cannot be written yet
    expect(screen.getByText('Frase q1').getAttribute('lang')).toBe('it');
    expect(screen.getByText('Meanings written for this app.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Words' }).getAttribute('aria-current')).toBe('page');
    // sorted alphabetically
    const items = screen.getAllByRole('listitem').map((li) => li.textContent ?? '');
    expect(items.findIndex((x) => x.startsWith('banchina'))).toBeLessThan(items.findIndex((x) => x.startsWith('sorpasso')));
    fireEvent.click(screen.getByRole('button', { name: 'Review words' }));
    await waitFor(() => expect(h.showSession).toHaveBeenCalledWith('w1'));
    expect(h.startReview).toHaveBeenCalledWith('words');
  });

  it('IT: own note, no glossary line', async () => {
    setLang('it');
    h.getWords.mockResolvedValue([{ word: 'sorpasso', meaning: null, trap: null, own: 'superare un veicolo', qids: ['q1'] }]);
    render(<Words />);
    expect(await screen.findByText('superare un veicolo')).toBeTruthy();
    expect(screen.getByText('La tua nota')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Parole che non conosco' })).toBeTruthy();
    expect(screen.queryByText('Significati scritti per questa app.')).toBeNull();
    expect(screen.queryByText('Spiegazioni scritte per questa app.')).toBeNull();
    expect(screen.getByRole('button', { name: 'Ripassa le parole' })).toBeTruthy();
  });

  it('IT: the trap-word text when there is no own note', async () => {
    setLang('it');
    h.getWords.mockResolvedValue([{ word: 'sempre', meaning: null, trap: 'Ammette poche eccezioni.', own: null, qids: ['q1'] }]);
    render(<Words />);
    expect(await screen.findByText('Ammette poche eccezioni.')).toBeTruthy();
    expect(screen.getByText('Parola trappola')).toBeTruthy();
    expect(screen.queryByText('La tua nota')).toBeNull();
    // the trap-word text is written for this app, so it is marked in Italian too (UI-SPEC 9, US-13)
    expect(screen.getByText('Spiegazioni scritte per questa app.')).toBeTruthy();
  });

  it('a kept word with no meaning or note says so in one plain line', async () => {
    h.getWords.mockResolvedValue(words);
    render(<Words />);
    const bare = (await screen.findByText('banchina')).closest('li')!;
    expect(within(bare).getByText('No explanation yet.')).toBeTruthy();
    const full = screen.getByText('sorpasso').closest('li')!;
    expect(within(full).queryByText('No explanation yet.')).toBeNull();
  });

  it('empty state', async () => {
    h.getWords.mockResolvedValue([]);
    render(<Words />);
    expect(await screen.findByText('After you answer, click or tap an underlined word to save it here.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Review words' })).toBeNull();
  });

  it('error state', async () => {
    h.getWords.mockRejectedValue(new Error('x'));
    render(<Words />);
    expect(await screen.findByRole('alert')).toBeTruthy();
  });
});

describe('Progress', () => {
  it('road: six stops, the current one with a label cue, and what moves it forward', async () => {
    h.getProgress.mockResolvedValue(progress());
    render(<Progress />);
    const region = await screen.findByRole('region', { name: 'Your road to the exam' });
    const stops = within(within(region).getAllByRole('list')[0]!).getAllByRole('listitem');
    expect(stops.map((s) => s.textContent)).toEqual([
      'CheckReached',
      'Trap wordsYou are here',
      'All topicsStill ahead',
      'Mistakes under controlStill ahead',
      'Mock-readyStill ahead',
      'Book the examStill aheadBook the exam after 3 mocks in a row, on 3 different days, with 2 errors or fewer and almost all fresh statements, and none of your last 5 above 5 errors. Driving schools often book a few weeks ahead.',
    ]);
    expect(stops[1]!.getAttribute('aria-current')).toBe('step');
    expect(within(region).getByText(/^Next: learn to spot trap words such as mai \(never\), sempre \(always\), solo \(only\)/)).toBeTruthy();
    expect(screen.queryByText('To be safe, aim for about 2 errors or fewer in your mocks.')).toBeNull();
  });

  it('the current stop: a bar with its value and each condition with its own numbers (ruling #24)', async () => {
    h.getProgress.mockResolvedValue(progress());
    render(<Progress />);
    const bar = await screen.findByRole('progressbar', { name: 'How far along: Trap words' });
    expect(bar.getAttribute('aria-valuenow')).toBe('40');
    const checks = within(screen.getByTestId('stop-checks')).getAllByRole('listitem').map((li) => li.textContent);
    expect(checks).toEqual(['Answers on statements with trap words: 24 of 60 (not yet)', 'Right on statements with trap words: 88 in 100 (goal: at least 87) (done) The goal follows how you do on statements without trap words, so it moves as you improve.']);
    expect(screen.queryByTestId('book-advice')).toBeNull();
  });

  it('on "Book the exam": a rule missed in 2 of the last 5 mocks is advice, named in Italian (ruling #9)', async () => {
    h.getProgress.mockResolvedValue(
      progress({
        stops: ['M0', 'M1', 'M2', 'M3', 'M4', 'M5'].map((id) => ({
          id, state: id === 'M5' ? ('now' as const) : ('done' as const), progress: id === 'M5' ? 0.7 : 1,
          checks: id === 'M5' ? [{ key: 'bookFresh' as const, have: 2, need: 3, ok: false }] : [],
        })),
        repeated: [{ key: '4:2', name: 'Incrocio con semaforo', chapter: 4, topic: 'Right of way (Precedenza e incroci)' }, { key: '9:0', name: null, chapter: 9, topic: 'Lights (Luci)' }],
      }),
    );
    render(<Progress />);
    const advice = await screen.findByTestId('book-advice');
    expect(advice.textContent).toBe('Advice before you book: you missed these rules in 2 of your last 5 mocks: Incrocio con semaforo, Lights (Luci).');
    expect(within(advice).getByText('Incrocio con semaforo').getAttribute('lang')).toBe('it');
    expect(screen.getByText('Of your last 3 mocks, mostly new statements: 2 of 3')).toBeTruthy();
  });

  it('topics: the judged ones weakest first, then one group under "Too few answers yet" (D-47)', async () => {
    h.getProgress.mockResolvedValue(
      progress({
        topics: [
          { chapter: 4, name: 'Right of way', right: 6, total: 10, weight: 2 },
          { chapter: 2, name: 'Motorways', right: 2, total: 2, weight: 1 },
          { chapter: 7, name: 'Signs', right: 9, total: 10, weight: 1 },
          { chapter: 9, name: 'Lights', right: 0, total: 0, weight: 1 },
        ],
      }),
    );
    render(<Progress />);
    const judged = await screen.findByTestId('topics-judged');
    expect(within(judged).getAllByRole('listitem').map((li) => li.textContent?.split('·')[0])).toEqual([
      'Right of way6 of 10 right ',
      'Signs9 of 10 right ',
    ]);
    expect(screen.getByRole('heading', { level: 3, name: 'Too few answers yet' })).toBeTruthy();
    const few = screen.getByRole('list', { name: 'Too few answers yet' });
    expect(within(few).getAllByRole('listitem').map((li) => li.textContent?.split('·')[0])).toEqual([
      'Motorways2 of 2 right ',
      'LightsNot practised yet ',
    ]);
  });

  it('shows the fixed "aim for 2" line once Book the exam is reached', async () => {
    h.getProgress.mockResolvedValue(
      progress({ stops: ['M0', 'M1', 'M2', 'M3', 'M4', 'M5'].map((id) => ({ id, state: 'done' as const, progress: 1, checks: [] })) }),
    );
    h.getGoalStatus.mockResolvedValue(goal({ kind: 'ready' }));
    render(<Progress />);
    expect(await screen.findByText('To be safe, aim for about 2 errors or fewer in your mocks.')).toBeTruthy();
    expect(screen.getByText('You have reached every stop.')).toBeTruthy();
    expect(screen.getByText('You are ready to book the exam.')).toBeTruthy();
  });

  it('goal: no date gives the ready range in one sentence', async () => {
    h.getProgress.mockResolvedValue(progress());
    render(<Progress />);
    expect(await screen.findByText(`At this pace you are ready between ${fmtDate('2027-03-10')} and ${fmtDate('2027-04-02')}.`)).toBeTruthy();
  });

  it('goal: before 5 study days the window "could be" so; from today it gives its end only', async () => {
    h.getProgress.mockResolvedValue(progress());
    h.getGoalStatus.mockResolvedValue(goal({ firstGuess: true }));
    render(<Progress />);
    // the booking date first, then the earliest day (w6/fix-2 copy)
    expect(
      await screen.findByText(
        `An exam date from ${fmtDate('2027-04-02')} on looks reachable at 30 minutes a day. This narrows as you study. ${fmtDate('2027-03-10')} at the earliest.`,
      ),
    ).toBeTruthy();
    cleanup();
    h.getGoalStatus.mockResolvedValue(goal({ startsToday: true }));
    render(<Progress />);
    expect(await screen.findByText(`At this pace you are ready by about ${fmtDate('2027-04-02')}.`)).toBeTruthy();
  });

  it('on track: tick and "On track" before the sentence, no card (D-49)', async () => {
    h.getProgress.mockResolvedValue(progress());
    h.getGoalStatus.mockResolvedValue(goal({ kind: 'onTrack', examDate: '2027-04-20' }));
    render(<Progress />);
    expect(await screen.findByText(`Your date, ${fmtDate('2027-04-20')}, looks reachable.`)).toBeTruthy();
    expect(document.querySelector('[data-goal-state="onTrack"]')?.textContent).toBe('On track');
    expect(screen.queryByRole('button', { name: 'Keep my plan' })).toBeNull();
  });

  for (const lang of ['en', 'it'] as const)
    it(`tight (${lang}): its own sentence, clock and state word, minutes option first, move, keep (D-49, w4-r1 B1 B2)`, async () => {
      setLang(lang);
      h.getProgress.mockResolvedValue(progress());
      h.getGoalStatus.mockResolvedValue(goal({ kind: 'tight', minutes: 60, examDate: '2027-02-26', needMinutes: 65, moveTo: '2027-03-05' }));
      h.setPrefs.mockResolvedValue({});
      render(<Progress />);
      const date = fmtDate('2027-02-26', lang);
      const text =
        lang === 'en'
          ? `Your date, ${date}, is tight. At 60 minutes a day you could be ready in time, but it is not a safe date: a slower week would make you late.`
          : `Per il ${date} i tempi sono stretti. Con 60 minuti al giorno potresti farcela, ma non è una data sicura: basta una settimana più lenta per arrivare in ritardo.`;
      expect(await screen.findByText(text)).toBeTruthy();
      // never the not-reachable sentence, never an on-track word
      expect(document.body.textContent).not.toMatch(lang === 'en' ? /likely not be ready|reachable|on track/i : /probabilmente non|raggiungibile|in linea/i);
      const state = document.querySelector('[data-goal-state="tight"]')!;
      expect(state.textContent).toBe(lang === 'en' ? 'Tight' : 'Tempi stretti');
      expect(state.querySelector('svg')).toBeTruthy();
      const opts = screen.getAllByRole('button').filter((b) => /outlined/.test(b.className));
      expect(opts.map((b) => b.textContent)).toEqual(
        lang === 'en'
          ? ['Study 65 minutes a day', `Ask to move your exam to about ${fmtDate('2027-03-05', lang)}`]
          : ['Studia 65 minuti al giorno', `Chiedi di spostare l'esame verso il ${fmtDate('2027-03-05', lang)}`],
      );
      fireEvent.click(opts[0]!);
      await waitFor(() => expect(h.setPrefs).toHaveBeenCalledWith({ minutes: 65 }));
      expect(screen.getByRole('button', { name: lang === 'en' ? 'Keep my plan' : 'Tieni il mio piano' })).toBeTruthy();
    });

  it('tight and not reachable differ by icon and word (D-49)', async () => {
    h.getProgress.mockResolvedValue(progress());
    h.getGoalStatus.mockResolvedValue(goal({ kind: 'behind', examDate: '2027-03-12', needMinutes: 50, moveTo: '2027-04-02' }));
    render(<Progress />);
    await screen.findByText(`At 30 minutes a day you would likely not be ready by ${fmtDate('2027-03-12')}.`);
    const behind = document.querySelector('[data-goal-state="behind"]')!;
    expect(behind.textContent).toBe('Not reachable');
    const behindIcon = behind.querySelector('svg')!.innerHTML;
    cleanup();
    h.getGoalStatus.mockResolvedValue(goal({ kind: 'tight', examDate: '2027-03-12', needMinutes: 50, moveTo: '2027-04-02' }));
    render(<Progress />);
    await screen.findByText(/is tight/);
    expect(document.querySelector('[data-goal-state="tight"] svg')!.innerHTML).not.toBe(behindIcon);
  });

  it('goal warning when behind: study more, move the date, keep my plan', async () => {
    h.getProgress.mockResolvedValue(progress());
    h.getGoalStatus.mockResolvedValue(
      goal({ kind: 'behind', examDate: '2027-03-12', needMinutes: 50, moveTo: '2027-04-02', studied: 12 }),
    );
    h.setPrefs.mockResolvedValue({});
    h.keepGoalPlan.mockResolvedValue(undefined);
    render(<Progress />);
    expect(await screen.findByText(`At 30 minutes a day you would likely not be ready by ${fmtDate('2027-03-12')}.`)).toBeTruthy();
    expect(screen.getByText('You planned 30 minutes a day and study about 12.')).toBeTruthy();
    expect(screen.getByText('Check with your driving school first: your exam application has a deadline and a limited number of attempts.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Study 50 minutes a day' }));
    await waitFor(() => expect(h.setPrefs).toHaveBeenCalledWith({ minutes: 50 }));
    fireEvent.click(screen.getByRole('button', { name: 'Keep my plan' }));
    await waitFor(() => expect(h.keepGoalPlan).toHaveBeenCalled());
    // the move takes two steps (M-01): ask, then confirm; the note with Undo replaces the card
    fireEvent.click(screen.getByRole('button', { name: `Ask to move your exam to about ${fmtDate('2027-04-02')}` }));
    expect(h.setPrefs).not.toHaveBeenCalledWith({ examDate: '2027-04-02' });
    fireEvent.click(await screen.findByRole('button', { name: `I asked my driving school: set the date to ${fmtDate('2027-04-02')}` }));
    await waitFor(() => expect(h.setPrefs).toHaveBeenCalledWith({ examDate: '2027-04-02' }));
    const note = await screen.findByTestId('goal-moved');
    await waitFor(() => expect(document.activeElement).toBe(within(note).getByText(`Your exam date is now ${fmtDate('2027-04-02')}.`)));
    fireEvent.click(within(note).getByRole('button', { name: 'Undo' }));
    await waitFor(() => expect(h.setPrefs).toHaveBeenLastCalledWith({ examDate: '2027-03-12' }));
    await waitFor(() => expect(screen.queryByTestId('goal-moved')).toBeNull());
  });

  it('after Keep my plan the status stays as one true line, without the card buttons', async () => {
    h.getProgress.mockResolvedValue(progress());
    h.getGoalStatus.mockResolvedValue(goal({ kind: 'behind', examDate: '2027-03-12', needMinutes: 50, moveTo: '2027-04-02', kept: true }));
    render(<Progress />);
    expect(await screen.findByText(`At 30 minutes a day you would likely not be ready by ${fmtDate('2027-03-12')}.`)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Keep my plan' })).toBeNull();
    // the collapsed line keeps its state, and the options stay one link away (w4-r1 review)
    expect(document.querySelector('[data-goal-state="behind"]')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Change the date or minutes' }).getAttribute('href')).toBe('#/settings');
  });

  it('after Keep my plan a tight date still says tight (D-49)', async () => {
    h.getProgress.mockResolvedValue(progress());
    h.getGoalStatus.mockResolvedValue(goal({ kind: 'tight', examDate: '2027-03-12', needMinutes: 50, moveTo: '2027-04-02', kept: true }));
    render(<Progress />);
    expect(await screen.findByText(`Your date, ${fmtDate('2027-03-12')}, is tight. At 30 minutes a day you could be ready in time, but it is not a safe date: a slower week would make you late.`)).toBeTruthy();
    expect(document.querySelector('[data-goal-state="tight"]')).toBeTruthy();
  });

  // w4-r2 B1 (D-51): the Result's "See your options" opens Progress at "Your goal", with the card's options
  it('opened at /progress/goal it focuses "Your goal" and shows the options', async () => {
    location.hash = '#/progress/goal';
    h.getProgress.mockResolvedValue(progress());
    h.getGoalStatus.mockResolvedValue(goal({ kind: 'tight', examDate: '2027-03-12', needMinutes: 50, moveTo: '2027-04-02' }));
    render(<Progress />);
    const heading = await screen.findByRole('heading', { name: 'Your goal' });
    await waitFor(() => expect(document.activeElement).toBe(heading));
    expect(screen.getByRole('button', { name: 'Study 50 minutes a day' })).toBeTruthy();
    expect(screen.getByRole('button', { name: `Ask to move your exam to about ${fmtDate('2027-04-02')}` })).toBeTruthy();
    cleanup();
    // at plain /progress focus stays on the page title
    location.hash = '#/progress';
    render(<Progress />);
    await screen.findByRole('heading', { name: 'Your goal' });
    expect(document.activeElement?.tagName).toBe('H1');
  });

  // w4-r3 B1 (D-52): the focused "Your goal" heading clears the sticky top bar when it is scrolled into view
  it('the focusable "Your goal" heading gets the scroll margin that clears the top bar', async () => {
    const base = readFileSync('src/styles/base.css', 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const rule = /main :is\(([^)]*)\)\s*\{\s*scroll-margin:\s*calc\(var\(--bar-h\) \+ var\(--s-5\)\)/.exec(base);
    expect(rule, 'base.css has the top-bar scroll margin').toBeTruthy();
    expect(rule![1]).toContain("[tabindex='-1']");
    location.hash = '#/progress/goal';
    h.getProgress.mockResolvedValue(progress());
    h.getGoalStatus.mockResolvedValue(goal({ kind: 'tight', examDate: '2027-03-12', needMinutes: 50, moveTo: '2027-04-02' }));
    render(<Progress />);
    const heading = await screen.findByRole('heading', { name: 'Your goal' });
    expect(heading.getAttribute('tabindex')).toBe('-1');
  });

  // w4-r3 issues (D-52): a failed last mock is said next to a ready date, in en and it
  for (const lang of ['en', 'it'] as const)
    it(`a failed last mock adds a line under the ready date (${lang})`, async () => {
      setLang(lang);
      const line =
        lang === 'en'
          ? 'Your last mock was not passed. Pass one before you trust this date.'
          : "L'ultima simulazione non è stata superata. Superane una prima di fidarti di questa data.";
      h.getProgress.mockResolvedValue(progress({ mocks: [{ id: 'a', day: '2026-12-20', errors: 25 }] }));
      h.getGoalStatus.mockResolvedValue(goal({ startsToday: true, firstGuess: true }));
      render(<Progress />);
      expect(await screen.findByText(line)).toBeTruthy();
      cleanup();
      // passed (3 errors or fewer): no line
      h.getProgress.mockResolvedValue(progress({ mocks: [{ id: 'a', day: '2026-12-20', errors: 25 }, { id: 'b', day: '2026-12-21', errors: 3 }] }));
      render(<Progress />);
      await screen.findByRole('heading', { name: lang === 'en' ? 'Your goal' : 'Il tuo obiettivo' });
      expect(screen.queryByText(line)).toBeNull();
      cleanup();
      // the tight card already warns: no second line
      h.getProgress.mockResolvedValue(progress({ mocks: [{ id: 'a', day: '2026-12-20', errors: 25 }] }));
      h.getGoalStatus.mockResolvedValue(goal({ kind: 'tight', examDate: '2027-03-12', needMinutes: 50, moveTo: '2027-04-02' }));
      render(<Progress />);
      await screen.findByRole('heading', { name: lang === 'en' ? 'Your goal' : 'Il tuo obiettivo' });
      expect(screen.queryByText(line)).toBeNull();
      setLang('en');
    });

  // w4-r2 issues (D-51): the helper belongs to the move button only, and shares its row with "Keep my plan"
  it('goal card: the helper sits with the move button, not with the minutes button', async () => {
    h.getProgress.mockResolvedValue(progress());
    h.getGoalStatus.mockResolvedValue(goal({ kind: 'tight', examDate: '2027-03-12', needMinutes: 50, moveTo: '2027-04-02' }));
    render(<Progress />);
    const helper = await screen.findByText('Check with your driving school first: your exam application has a deadline and a limited number of attempts.');
    const move = screen.getByRole('button', { name: `Ask to move your exam to about ${fmtDate('2027-04-02')}` });
    const study = screen.getByRole('button', { name: 'Study 50 minutes a day' });
    const group = move.parentElement!;
    expect(group.contains(helper)).toBe(true);
    expect(group.contains(study)).toBe(false);
    expect(helper.parentElement!.contains(screen.getByRole('button', { name: 'Keep my plan' }))).toBe(true);
    expect(screen.queryByText(/^Even 120 minutes a day/)).toBeNull();
  });

  for (const lang of ['en', 'it'] as const)
    it(`goal card with only the move (${lang}) says why there is no minutes option`, async () => {
      setLang(lang);
      h.getProgress.mockResolvedValue(progress());
      h.getGoalStatus.mockResolvedValue(goal({ kind: 'behind', examDate: '2027-01-04', needMinutes: null, moveTo: '2027-02-27' }));
      render(<Progress />);
      // "safe" is the booking level at the top of the hours, apart from "ready" (B-03)
      expect(
        await screen.findByText(
          lang === 'en'
            ? 'Even 120 minutes a day would not make this date safe: safe means reaching the level to book even if you need all the hours we estimate.'
            : 'Neanche 120 minuti al giorno renderebbero sicura questa data: sicura vuol dire arrivare al livello per prenotare anche se ti servissero tutte le ore stimate.',
        ),
      ).toBeTruthy();
      expect(screen.queryByRole('button', { name: /^(Study|Studia) / })).toBeNull();
      cleanup();
      // a tight date never gets the "even 120 minutes" line (B-03), and never a pass word
      h.getGoalStatus.mockResolvedValue(goal({ kind: 'tight', examDate: '2027-01-04', needMinutes: null, moveTo: '2027-02-27' }));
      render(<Progress />);
      await screen.findByRole('button', { name: lang === 'en' ? /^Ask to move/ : /^Chiedi di spostare/ });
      expect(document.body.textContent).not.toMatch(lang === 'en' ? /Even 120|reachable|on track/i : /Neanche 120|raggiungibile|in linea/i);
    });

  it('date passed offers a new date', async () => {
    h.getProgress.mockResolvedValue(progress());
    h.getGoalStatus.mockResolvedValue(goal({ kind: 'past', examDate: '2027-01-01' }));
    render(<Progress />);
    expect(await screen.findByText('Your exam date has passed.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Set a new date' }));
    expect(location.hash).toBe('#/settings');
  });

  it('mock chart: empty state', async () => {
    h.getProgress.mockResolvedValue(progress());
    render(<Progress />);
    expect(await screen.findByText('Your first mock appears here.')).toBeTruthy();
  });

  it('mock chart: a table view with each mock and its result, and the line at 3', async () => {
    h.getProgress.mockResolvedValue(
      progress({
        mocks: [
          { id: 'm1', day: '2027-03-01', errors: 6 },
          { id: 'm2', day: '2027-03-04', errors: 2 },
        ],
      }),
    );
    render(<Progress />);
    const table = await screen.findByRole('table', { name: 'Your last 2 mocks: errors in each, against the pass line at 3.' });
    const rows = within(table).getAllByRole('row').slice(1);
    expect(rows.map((r) => r.textContent)).toEqual([`${fmtDate('2027-03-01')}6Not passed`, `${fmtDate('2027-03-04')}2Passed`]);
    expect(screen.getByText('Dashed line: 3 errors, the most you can make and still pass.')).toBeTruthy();
    // the drawing is decorative; the table carries the data
    expect(document.querySelector('figure svg')?.getAttribute('aria-hidden')).toBe('true');
    // WCAG 1.4.10: a table keeps its content width, so it is clipped inside a block, not by its own class
    expect(table.parentElement?.className).toBe('sr-only');
  });

  it('topic bars: weakest first, unpractised last, "6 of 10 right", weight, rules link only where rules exist', async () => {
    h.getProgress.mockResolvedValue(progress());
    render(<Progress />);
    const region = await screen.findByRole('region', { name: 'Topics, weakest first' });
    const items = within(region).getAllByRole('listitem');
    expect(items[0]!.textContent).toContain('Right of way (Precedenza e incroci)');
    expect(items[0]!.textContent).toContain('6 of 10 right · about 2 questions in the exam');
    expect(items[1]!.textContent).toContain('9 of 10 right · usually 1 question in the exam');
    expect(items[2]!.textContent).toContain('Not practised yet');
    expect(within(items[1]!).queryByRole('button')).toBeNull();
    fireEvent.click(within(items[0]!).getByRole('button'));
    expect(location.hash).toBe('#/revision/4');
  });

  it('marks the Italian part of an EN topic name with lang="it" (WCAG 3.1.2)', async () => {
    h.getProgress.mockResolvedValue(progress());
    render(<Progress />);
    const region = await screen.findByRole('region', { name: 'Topics, weakest first' });
    const marked = [...region.querySelectorAll('[lang="it"]')].map((e) => e.textContent);
    expect(marked).toEqual(['Precedenza e incroci', 'Segnali', 'Luci']);
  });

  it('trap words: the next step says where they are met and links to Practice', async () => {
    h.getProgress.mockResolvedValue(progress());
    render(<Progress />);
    const where = await screen.findByTestId('trap-where');
    expect(screen.getByText(/Today's practice includes statements with trap words\.$/)).toBeTruthy();
    expect(within(where).getByRole('link', { name: 'Go to Practice' }).getAttribute('href')).toBe('#/practice');
  });

  it('the booking rule shows under the road until "Book the exam" is the current stop', async () => {
    h.getProgress.mockResolvedValue(progress());
    render(<Progress />);
    expect((await screen.findByTestId('book-rule')).textContent).toBe(
      'Book the exam after 3 mocks in a row, on 3 different days, with 2 errors or fewer and almost all fresh statements, and none of your last 5 above 5 errors. Driving schools often book a few weeks ahead.',
    );
    cleanup();
    const stops = progress().stops.map((x) => ({ ...x, state: x.id === 'M5' ? ('now' as const) : ('done' as const) }));
    h.getProgress.mockResolvedValue(progress({ stops }));
    render(<Progress />);
    await screen.findByText('Your road to the exam');
    expect(screen.queryByTestId('book-rule')).toBeNull();
  });

  it('topics say how they are ranked', async () => {
    h.getProgress.mockResolvedValue(progress());
    render(<Progress />);
    expect(await screen.findByText('At the top: the topics that can cost you the most errors in the exam, from how often you miss them and how many statements each one gets.')).toBeTruthy();
  });

  it('a first estimate is labelled on the goal card, with the reason (D-71)', async () => {
    h.getProgress.mockResolvedValue(progress());
    h.getGoalStatus.mockResolvedValue(
      goal({ kind: 'behind', examDate: '2027-03-12', needMinutes: 50, moveTo: '2027-04-02', firstGuess: true, firstEstimate: true, reasonKey: 'studyDays' }),
    );
    render(<Progress />);
    // B-03 (D-82): a first guess is soft: the tag and one line, no state word, no buttons, no reason line
    const soft = (await screen.findByText('First estimate')).closest('[data-goal-soft]') as HTMLElement;
    expect(soft).toBeTruthy();
    expect(soft.textContent).toContain('we do not suggest changing your date or minutes yet');
    expect(soft.querySelector('[data-goal-state]')).toBeNull();
    expect(within(soft).queryAllByRole('button')).toHaveLength(0);
    cleanup();
    h.getGoalStatus.mockResolvedValue(goal({ kind: 'behind', examDate: '2027-03-12', needMinutes: 50, moveTo: '2027-04-02' }));
    render(<Progress />);
    await screen.findByText('Your goal');
    expect(screen.queryByText('First estimate')).toBeNull();
  });

  it('back from "Rules for this topic", focus returns to the topic row that opened it', async () => {
    h.getProgress.mockResolvedValue(progress());
    render(<Progress />);
    const region = await screen.findByRole('region', { name: 'Topics, weakest first' });
    fireEvent.click(within(region).getByRole('button'));
    expect(location.hash).toBe('#/revision/4');
    cleanup();
    location.hash = '#/progress';
    render(<Progress />);
    const back = await screen.findByRole('region', { name: 'Topics, weakest first' });
    await waitFor(() => expect(document.activeElement).toBe(within(back).getByRole('button')));
    // only once: a later visit starts at the heading again
    cleanup();
    render(<Progress />);
    await screen.findByRole('region', { name: 'Topics, weakest first' });
    expect(document.activeElement?.tagName).toBe('H1');
  });

  it('one filled button: Go to today\'s plan', async () => {
    h.getProgress.mockResolvedValue(progress());
    h.getGoalStatus.mockResolvedValue(goal({ kind: 'behind', examDate: '2027-03-12', needMinutes: 50, moveTo: '2027-04-02' }));
    render(<Progress />);
    const go = await screen.findByRole('button', { name: "Go to today's plan" });
    expect(document.querySelectorAll('button[class*="filled"]')).toHaveLength(1);
    expect(go.className).toMatch(/filled/);
    fireEvent.click(go);
    expect(location.hash).toBe('#/today');
  });

  it('no pass percentage anywhere', async () => {
    h.getProgress.mockResolvedValue(progress({ mocks: [{ id: 'm1', day: '2027-03-01', errors: 2 }] }));
    render(<Progress />);
    await screen.findByText("Go to today's plan");
    expect(document.body.textContent).not.toMatch(/%/);
  });

  it('error and retry', async () => {
    h.getProgress.mockRejectedValueOnce(new Error('x')).mockResolvedValueOnce(progress());
    render(<Progress />);
    const alert = await screen.findByRole('alert');
    fireEvent.click(within(alert).getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('region', { name: 'Your road to the exam' })).toBeTruthy();
  });

  it('Italian wording', async () => {
    setLang('it');
    h.getProgress.mockResolvedValue(progress());
    render(<Progress />);
    expect(await screen.findByText('Parole trappola')).toBeTruthy();
    expect(screen.getByText('Sei qui')).toBeTruthy();
    expect(screen.getByText('Prenota l\'esame')).toBeTruthy();
    expect(screen.getByText("Con questo ritmo l'esame sarà alla tua portata tra il 10 marzo e il 2 aprile.")).toBeTruthy();
    expect(screen.getByText('La tua prima simulazione comparirà qui.')).toBeTruthy();
    expect(screen.getByText(/6 giuste su 10 · circa 2 domande all'esame/)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Vai al piano di oggi' })).toBeTruthy();
  });
});
