// @vitest-environment happy-dom
// Stats screen states (UI-SPEC 5.14, D-72, D-75; w7-r1 QA B1): getStats() is stubbed with a view per state, so each
// state the page can be in is rendered and its visible text checked, in EN and once in IT.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { StatsChapter, StatsView } from '../../src/app/statsView';

const h = vi.hoisted(() => ({ getStats: vi.fn() }));
vi.mock('../../src/app/stats', () => ({ getStats: h.getStats }));

import { fmtDate, setLang } from '../../src/i18n/t';
import { passOf10 } from '../../src/model/stats';
import { Stats } from '../../src/ui/screens/Stats';

const chapter = (over: Partial<StatsChapter> = {}): StatsChapter => ({
  chapter: 1,
  name: 'Signs (Segnali)',
  weight: 3,
  answers: 40,
  of10: { mid: 7, lo: 6, hi: 8 },
  sure: 'fair',
  rules: [],
  fewRules: 0,
  ...over,
});

const days = (n: number, answers = 0) =>
  Array.from({ length: n }, (_, k) => ({ day: `2027-03-${String(k + 1).padStart(2, '0')}`, answers, minutes: answers ? 20 : 0, answered: answers, right: Math.floor(answers / 2) }));

/** A ready view with every card in its plain state; each test changes what it is about. */
const view = (over: Partial<StatsView> = {}): StatsView => ({
  ready: true,
  checkAnswers: 60,
  answers: 400,
  firstEstimate: false,
  firstAnswers: 60,
  today: { mid: 5, lo: 3, hi: 7, pass: 3, passLo: 2, passHi: 5, passTop: false, passBottom: false },
  series: [
    { day: '2027-03-27', mid: 6, lo: 4, hi: 8, mockErrors: [] },
    { day: '2027-03-28', mid: 5, lo: 3, hi: 7, mockErrors: [5] },
  ],
  bandSince: null,
  days: days(28, 30),
  studyDays28: 28,
  medianMinutes: 20,
  weeks: Array.from({ length: 8 }, (_, k) => ({ start: `2027-02-${String(k + 1).padStart(2, '0')}`, answered: 100, right: 70 })),
  chapters: [chapter()],
  mistakes: { open: 4, closed: 10, dueToday: 1, planned: 1, days: days(7).map((d) => d.day), dueNext7: [1, 1, 0, 0, 1, 0, 1], week: 3, openSeries: [] },
  mocks: [{ id: 'm1', day: '2027-03-28', errors: 5, expected: 5 }],
  mocksPassed5: 0,
  mocksLast5: 1,
  plan: [],
  planDone: true,
  minutes: 30,
  calibration: {
    bins: [
      { group: 6, n: 120, expected: 6, actual: 6, x: 6.1, y: 6.2 },
      { group: 8, n: 200, expected: 8, actual: 8, x: 7.9, y: 8.1 },
    ],
    gap: 0.1,
    verdict: 'match',
  },
  calibrationGate: 300,
  ...over,
});

const card = (id: string) => screen.getByTestId(id);

async function show(v: StatsView) {
  h.getStats.mockResolvedValue(v);
  render(<Stats />);
  await screen.findByTestId('stats-exam');
}

beforeEach(() => {
  setLang('en');
  h.getStats.mockReset();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('Stats: the exam card', () => {
  it('the plain state: numbers in words and the "first visit today" line of the held day (D-71, D-75)', async () => {
    await show(view());
    const c = card('stats-exam');
    expect(within(c).getByText('About 5 errors in a mock')).toBeTruthy();
    expect(within(c).getByTestId('stats-pass').textContent).toBe('Out of 10 mocks today, you would pass about 3 (between 2 and 5).');
    expect(within(c).getByTestId('stats-held').textContent).toBe('Worked out at your first visit today, as on Progress. It changes tomorrow.');
    expect(within(c).queryByText('First estimate')).toBeNull();
    expect(c.textContent).not.toMatch(/The range is shown from/);
  });

  it('the first estimate: the tag and how many answers it rests on', async () => {
    await show(view({ firstEstimate: true, firstAnswers: 30, today: { mid: 6, lo: 2, hi: 10, pass: 2, passLo: 1, passHi: 6, passTop: false, passBottom: false } }));
    const c = card('stats-exam');
    expect(within(c).getByText('First estimate')).toBeTruthy();
    expect(within(c).getByText('It rests on 30 answers, so the range is wide.')).toBeTruthy();
  });

  it('"the range is shown from {date}" once the band has a first day, with its key', async () => {
    await show(view({ bandSince: '2027-03-27' }));
    const c = card('stats-exam');
    expect(within(c).getByText(`The range is shown from ${fmtDate('2027-03-27')}, when the app started keeping it.`)).toBeTruthy();
    expect(within(c).getByText('Shaded band: the likely range.')).toBeTruthy();
  });

  /** The Exam card's pass line for a pass chance and its range, through passOf10 as getStats() builds it. */
  const passText = async (pass: number, lo = pass, hi = pass) => {
    const r = passOf10(pass, lo, hi);
    await show(view({ today: { mid: 5, lo: 3, hi: 7, pass: r.n, passLo: r.lo, passHi: r.hi, passTop: r.top, passBottom: r.bottom } }));
    const text = card('stats-pass').textContent;
    cleanup();
    return text;
  };

  it('the pass count at the top says "9 or more" only when round(10 x pass) is 10, never "10 of 10" (D-75, D-76)', async () => {
    expect(await passText(0.96)).toBe('Out of 10 mocks today, you would pass 9 or more.');
    expect(await passText(0.96, 0.7, 1)).toBe('Out of 10 mocks today, you would pass 9 or more, and likely at least 7.');
    expect(await passText(0.86)).toBe('Out of 10 mocks today, you would pass about 9.');
    expect(await passText(0.86, 0.7, 0.97)).toBe('Out of 10 mocks today, you would pass about 9 (between 7 and 9).');
  });

  it('the pass count at the bottom says "1 or fewer" only when round(10 x pass) is 0, never "0 of 10" (D-75, D-76)', async () => {
    expect(await passText(0.03)).toBe('Out of 10 mocks today, you would pass 1 or fewer.');
    expect(await passText(0.03, 0, 0.3)).toBe('Out of 10 mocks today, you would pass 1 or fewer, and likely at most 3.');
    expect(await passText(0.12)).toBe('Out of 10 mocks today, you would pass about 1.');
    expect(await passText(0.12, 0.02, 0.3)).toBe('Out of 10 mocks today, you would pass about 1 (between 1 and 3).');
  });
});

describe('Stats: the other cards in their sparse states', () => {
  it('no study days in the last 28', async () => {
    await show(view({ days: days(28), studyDays28: 0, medianMinutes: 0 }));
    expect(within(card('stats-practice')).getByText('No day with 1 minute of study or more yet.')).toBeTruthy();
  });

  it('"Not sure yet" and "Too few answers yet" in the topic list and its table', async () => {
    await show(
      view({
        chapters: [
          chapter({ chapter: 1, name: 'Signs (Segnali)', sure: 'unsure', of10: { mid: 6, lo: 3, hi: 8 } }),
          chapter({ chapter: 2, name: 'Speed (Velocità)', sure: 'few', answers: 2, of10: { mid: 5, lo: 0, hi: 10 } }),
        ],
      }),
    );
    const c = card('stats-topics');
    const list = within(c).getByTestId('stats-chapters');
    expect(within(list).getByText(/Not sure yet/)).toBeTruthy();
    expect(within(list).getByText(/Too few answers yet/)).toBeTruthy();
    // a topic with too few answers has no "likely right" line; the other one does
    expect(within(list).getAllByText(/between 3 and 8|3 to 8/).length).toBeGreaterThan(0);
    const table = within(c).getByRole('table');
    expect(within(table).getByText('Not sure yet')).toBeTruthy();
    expect(within(table).getByText('Too few answers yet')).toBeTruthy();
  });

  it('the practice line counts days with 1 minute of study or more, from the first day (m-10)', async () => {
    await show(view({ days: days(5, 30), studyDays28: 4, medianMinutes: 20 }));
    expect(within(card('stats-practice')).getByText('Days with 1 minute of study or more: 4 of 5. About 20 minutes on those days.')).toBeTruthy();
    expect(within(card('stats-practice')).getByTestId('chart-days').getAttribute('aria-label')).toBe('4 days with study out of 5, up to 30 answers in a day.');
  });

  it("Stats says what today's plan includes; the rest is optional (M-07)", async () => {
    await show(view({ mistakes: { open: 74, closed: 0, dueToday: 74, planned: 12, days: days(7).map((d) => d.day), dueNext7: [74, 0, 0, 0, 0, 0, 0], week: 0, openSeries: [] } }));
    expect(within(card('stats-mistakes')).getByTestId('plan-share').textContent).toBe("Today's plan includes 12 of them; the rest is optional extra review.");
    cleanup();
    await show(view());
    expect(screen.queryByTestId('plan-share')).toBeNull();
  });

  it('the topics and guess tables have their own names, apart from the card headings (m-19)', async () => {
    await show(view({ answers: 400 }));
    expect(within(card('stats-topics')).getByRole('region', { name: 'Topics and rules, as a table' })).toBeTruthy();
    expect(within(card('stats-guess')).getByRole('region', { name: "The app's guesses, as a table" })).toBeTruthy();
    const names = [...document.querySelectorAll('[role="region"], section[aria-labelledby]')].map((e) => e.getAttribute('aria-label') ?? document.getElementById(e.getAttribute('aria-labelledby') ?? '')?.textContent);
    expect(new Set(names).size).toBe(names.length);
  });

  it('no open mistakes', async () => {
    await show(view({ mistakes: { open: 0, closed: 0, dueToday: 0, planned: 0, days: days(7).map((d) => d.day), dueNext7: [0, 0, 0, 0, 0, 0, 0], week: 0, openSeries: [] } }));
    const c = card('stats-mistakes');
    expect(within(c).getByText('No open mistakes.')).toBeTruthy();
    expect(within(c).queryByTestId('chart-due')).toBeNull();
  });

  it('no mocks yet: the mocks card and the plan line', async () => {
    const step = { id: 's1', kind: 'mock' as const, reason: 'mock' as const, topic: null, chapter: null, weight: null, size: 30, minutes: 30, state: 'next' as const, answered: 0, msLeft: null };
    await show(
      view({
        mocks: [],
        mocksLast5: 0,
        planDone: false,
        plan: [{ step, reason: 'mock', weight: null, miss: null, answersHere: null, dueCount: null, daysSinceMock: null, repeatK: null }],
      }),
    );
    expect(within(card('stats-mocks')).getByText('Your first mock appears here.')).toBeTruthy();
    expect(within(card('stats-plan')).getByText('You have not taken a mock yet.')).toBeTruthy();
  });
});

describe('Stats: does the app guess right?', () => {
  it('under 300 answers: the gate line and its bar', async () => {
    await show(view({ answers: 120, calibration: null }));
    const c = card('stats-guess');
    expect(within(c).getByText('This appears after about 300 answers in practice and mocks. You have 120 so far.')).toBeTruthy();
    const bar = within(c).getByRole('progressbar', { name: 'Answers so far, of 300' });
    expect(bar.getAttribute('aria-valuenow')).toBe('120');
    expect(bar.getAttribute('aria-valuemax')).toBe('300');
    expect(within(c).queryByTestId('guess-verdict')).toBeNull();
  });

  it('past 300 but no group has 30 answers', async () => {
    await show(view({ calibration: { bins: [], gap: null, verdict: null } }));
    const c = card('stats-guess');
    expect(within(c).getByText('No group has 30 answers yet.')).toBeTruthy();
    expect(within(c).queryByRole('progressbar')).toBeNull();
  });

  it('the three verdicts on the page say which way the exam estimate is off; none promises that it corrects itself (D-75, D-76)', async () => {
    const cases = [
      ['match', 'Its guesses match your answers well.'],
      ['hopeful', 'It has been too hopeful: you got fewer right than it expected. You may be doing a little worse than the exam estimate at the top shows, so trust your mocks more.'],
      ['careful', 'It has been too careful: you got more right than it expected. You may be doing a little better than the exam estimate at the top shows.'],
    ] as const;
    for (const [verdict, text] of cases) {
      await show(view({ calibration: { ...view().calibration!, verdict, gap: verdict === 'hopeful' ? -0.8 : verdict === 'careful' ? 0.8 : 0.1 } }));
      const v = within(card('stats-guess')).getByTestId('guess-verdict');
      expect(v.textContent).toBe(text);
      expect(v.textContent).not.toMatch(/corrects itself/);
      cleanup();
    }
  });
});

describe('Stats: loading, error, not ready', () => {
  it('loading: nothing visible before 300ms, then the skeleton', async () => {
    vi.useFakeTimers();
    h.getStats.mockReturnValue(new Promise(() => {}));
    render(<Stats />);
    const sk = screen.getByTestId('review-skeleton');
    expect(sk.getAttribute('aria-busy')).toBe('true');
    expect(sk.querySelectorAll('div').length).toBe(0);
    await act(async () => {
      vi.advanceTimersByTime(300);
    });
    expect(sk.querySelectorAll('div').length).toBe(4);
    expect(screen.queryByTestId('stats-exam')).toBeNull();
  });

  it('error: the card with Try again, and Try again recovers', async () => {
    h.getStats.mockRejectedValueOnce(new Error('boom')).mockResolvedValue(view());
    render(<Stats />);
    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText('The stats could not be worked out.')).toBeTruthy();
    fireEvent.click(within(alert).getByRole('button', { name: 'Try again' }));
    await screen.findByTestId('stats-exam');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(h.getStats).toHaveBeenCalledTimes(2);
  });

  it('under 25 check answers: one card with one filled button', async () => {
    h.getStats.mockResolvedValue(view({ ready: false, checkAnswers: 12 }));
    render(<Stats />);
    const c = await screen.findByTestId('stats-start');
    expect(within(c).getByText('Your stats start after 25 answers in the check. You have 12.')).toBeTruthy();
    expect(screen.queryByTestId('stats-exam')).toBeNull();
  });
});

describe('Stats in Italian', () => {
  it('the sparse states and the clamped pass line read in Italian', async () => {
    setLang('it');
    await show(
      view({
        firstEstimate: true,
        firstAnswers: 30,
        bandSince: '2027-03-27',
        today: { mid: 1, lo: 0, hi: 3, pass: 9, passLo: 7, passHi: 9, passTop: true, passBottom: false },
        days: days(28),
        studyDays28: 0,
        mocks: [],
        answers: 120,
        calibration: null,
        chapters: [chapter({ sure: 'unsure' }), chapter({ chapter: 2, sure: 'few', answers: 2 })],
      }),
    );
    expect(within(card('stats-exam')).getByText('Prima stima')).toBeTruthy();
    expect(within(card('stats-exam')).getByText("Si basa su 30 risposte, quindi l'intervallo è ampio.")).toBeTruthy();
    expect(card('stats-exam').textContent).toMatch(/L'intervallo è mostrato dal/);
    expect(card('stats-exam').textContent).toMatch(/Calcolato alla prima apertura di oggi, come in Progressi\. Cambia domani\./);
    expect(card('stats-pass').textContent).toBe('Su 10 simulazioni oggi, ne supereresti 9 o più, e probabilmente almeno 7.');
    expect(within(card('stats-practice')).getByText('Ancora nessun giorno con almeno 1 minuto di studio.')).toBeTruthy();
    expect(within(card('stats-mocks')).getByText('La tua prima simulazione comparirà qui.')).toBeTruthy();
    expect(within(card('stats-guess')).getByText('Compare dopo circa 300 risposte tra esercizi e simulazioni. Finora ne hai 120.')).toBeTruthy();
    expect(within(card('stats-guess')).getByRole('progressbar', { name: 'Risposte finora, su 300' })).toBeTruthy();
    const table = within(card('stats-topics')).getByRole('table');
    expect(within(table).getByText('Stima ancora incerta')).toBeTruthy();
    expect(within(table).getByText('Ancora poche risposte')).toBeTruthy();
  });

  it('the hopeful and careful verdicts in Italian (D-76)', async () => {
    setLang('it');
    const cases = [
      ['hopeful', -0.8, "È stata troppo ottimista: ne hai fatte giuste meno del previsto. Forse stai andando un po' peggio di quanto dice la stima d'esame in alto: fidati di più delle simulazioni."],
      ['careful', 0.8, "È stata troppo prudente: ne hai fatte giuste più del previsto. Forse stai andando un po' meglio di quanto dice la stima d'esame in alto."],
    ] as const;
    for (const [verdict, gap, text] of cases) {
      await show(view({ calibration: { ...view().calibration!, verdict, gap } }));
      await waitFor(() => expect(within(card('stats-guess')).getByTestId('guess-verdict').textContent).toBe(text));
      cleanup();
    }
  });
});
