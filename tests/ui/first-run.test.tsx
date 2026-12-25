// @vitest-environment happy-dom
// First run (UI-SPEC 5.1–5.4 and the section 8 hints) against a stubbed facade.
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import type { CheckResultView, Prefs, SessionView, StatementView } from '../../src/app/api';

const h = vi.hoisted(() => {
  const prefs = {
    lang: 'en',
    minutes: 30,
    examDate: null,
    theme: 'system',
    textSize: 0,
    keys: true,
    setupDone: false,
    checkState: 'none',
    hintsSeen: false,
    hintStep: 0,
  } as Record<string, unknown>;
  const listeners = new Set<() => void>();
  let ver = 0;
  const kv: Record<string, unknown> = {};
  return {
    prefs,
    listeners,
    kv,
    kvGet: (k: string) => kv[k],
    kvSet: vi.fn(async (k: string, v: unknown) => {
      if (v === null) delete kv[k];
      else kv[k] = v;
    }),
    api: {
      startSession: vi.fn(),
      answer: vi.fn(),
      finishSession: vi.fn(),
      subscribe: (cb: () => void) => {
        listeners.add(cb);
        return () => listeners.delete(cb);
      },
      version: () => ver,
      prefs: {
        get: () => ({ ...prefs }),
        set: vi.fn(async (patch: Record<string, unknown>) => {
          Object.assign(prefs, patch);
          ver++;
          listeners.forEach((cb) => cb());
          return { ...prefs };
        }),
      },
      backup: { preview: vi.fn(), restore: vi.fn() },
    },
    getOpenSession: vi.fn(),
    offline: { status: { kind: 'none' } as Record<string, unknown> },
    replaceCheckItem: vi.fn(),
    getCheckResult: vi.fn(),
    requestPersistOnce: vi.fn(),
  };
});

vi.mock('../../src/app/api', () => {
  class BackupError extends Error {
    constructor(
      readonly code: string,
      message: string,
    ) {
      super(message);
    }
  }
  return {
    api: h.api,
    BackupError,
    getOpenSession: h.getOpenSession,
    useOfflineStatus: () => h.offline.status,
    replaceCheckItem: h.replaceCheckItem,
    getCheckResult: h.getCheckResult,
    requestPersistOnce: h.requestPersistOnce,
    kvGet: h.kvGet,
    kvSet: h.kvSet,
    figureSources: (n: number) => ({ src: `/content/fig/${n}.svg`, fallback: null }),
    // the facade's U-08 helper: the index after each hint, hintsSeen with the last one
    HINT_STEPS: 3,
    saveHintStep: async (n: number) => {
      await h.api.prefs.set(n >= 3 ? { hintStep: n, hintsSeen: true } : n === 0 ? { hintStep: 0, hintsSeen: false } : { hintStep: n });
      return n;
    },
  };
});

import * as apiModule from '../../src/app/api';
import { fmtDate, setLang } from '../../src/i18n/t';
import { Check } from '../../src/ui/screens/Check';
import { FirstRunHint, resetHintsForTest } from '../../src/ui/screens/FirstRunHints';
import { Result, noteCheckScore } from '../../src/ui/screens/Result';
import { Setup, monthsAhead } from '../../src/ui/screens/Setup';
import { Welcome } from '../../src/ui/screens/Welcome';
import { redirectOf, useRoute } from '../../src/app/router';
import { clearRestored, restoredAnswers } from '../../src/ui/screens/restoredNote';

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

const DEFAULT_PREFS = { ...h.prefs };
const stmt = (i: number, chapter = 0): StatementView => ({ qid: `q${i}`, text: `Frase numero ${i}`, figure: null, chapter });

function checkSession(answers: (null | 'V' | 'F' | 'N')[] = []): SessionView {
  const items = Array.from({ length: 60 }, (_, i) => stmt(i + 1));
  return {
    id: 'check-1',
    kind: 'check',
    stepId: null,
    reason: 'check',
    topic: null,
    items,
    answers: items.map((_, i) => answers[i] ?? null),
    startedAt: Date.now(),
    deadline: null,
  };
}

function result(over: Partial<CheckResultView> = {}): CheckResultView {
  return {
    answered: 60,
    total: 60,
    early: false,
    ready: true,
    errors: { mid: 7, lo: 6, hi: 9 },
    weak: [{ chapter: 4, name: 'Right of way (Precedenza e incroci)', right: 2, total: 5 }],
    hours: { lo: 14, hi: 24 },
    studyDays: 1,
    minutes: 30,
    goal: { kind: 'noDate', from: '2027-03-03', to: '2027-04-14' },
    ...over,
  };
}

const okAnswer = () => ({ correct: false, answerTrue: true, why: null, meaning: null, saved: Promise.resolve() });

beforeEach(() => {
  setLang('en');
  location.hash = '#/welcome';
  Object.assign(h.prefs, DEFAULT_PREFS);
  for (const k of Object.keys(h.kv)) delete h.kv[k];
  vi.clearAllMocks();
  h.getOpenSession.mockReturnValue(null);
  h.offline.status = { kind: 'none' };
  h.api.answer.mockImplementation(okAnswer);
  h.api.finishSession.mockResolvedValue({ id: 'check-1', kind: 'check', answered: 60, correct: 40, errors: 20, passed: null, wrong: [] });
  h.getCheckResult.mockResolvedValue(result());
  resetHintsForTest();
  clearRestored();
});

afterEach(() => cleanup());

// ---------- Welcome ----------

describe('Welcome', () => {
  it('shows two equal language buttons, each in its own language, and no filled button', () => {
    render(<Welcome />);
    const it_ = screen.getByRole('button', { name: /Italiano/ });
    const en = screen.getByRole('button', { name: /English/ });
    expect(it_.getAttribute('lang')).toBe('it');
    expect(en.getAttribute('lang')).toBe('en');
    expect(it_.textContent).toContain("Un istruttore tranquillo per l'esame di teoria della patente B.");
    expect(en.textContent).toContain('A calm coach for the Patente B theory exam.');
    expect(screen.getByText('Free. No account. Your progress stays on this device.').getAttribute('lang')).toBe('en');
    expect(screen.getByText('Gratis. Senza account. I tuoi progressi restano su questo dispositivo.').getAttribute('lang')).toBe('it');
    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe('Via Libera');
  });

  it('stores the language and goes to setup', async () => {
    render(<Welcome />);
    fireEvent.click(screen.getByRole('button', { name: /Italiano/ }));
    await waitFor(() => expect(location.hash).toBe('#/setup'));
    expect(h.api.prefs.set).toHaveBeenCalledWith({ lang: 'it' });
  });

  it('a language pack that loads late does not take the learner back to setup (DEF-43)', async () => {
    let release = () => {};
    h.api.prefs.set.mockImplementationOnce(async (patch: Record<string, unknown>) => {
      Object.assign(h.prefs, patch);
      // the guard has opened Setup and the learner has started the check before the pack arrives
      location.hash = '#/check';
      await new Promise<void>((r) => (release = r));
      return { ...h.prefs };
    });
    render(<Welcome />);
    fireEvent.click(screen.getByRole('button', { name: /English/ }));
    await waitFor(() => expect(location.hash).toBe('#/check'));
    await act(async () => release());
    await new Promise((r) => setTimeout(r, 20));
    expect(location.hash).toBe('#/check');
  });

  it('says so when the language cannot be saved', async () => {
    h.api.prefs.set.mockRejectedValueOnce(new Error('quota'));
    render(<Welcome />);
    fireEvent.click(screen.getByRole('button', { name: /English/ }));
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Your choice could not be saved. Try again.');
    expect(location.hash).toBe('#/welcome');
  });

  it('restores a saved copy: shows what it holds, merges, skips setup and lands on Today', async () => {
    h.api.backup.preview.mockResolvedValue({ answers: 412, lastAnswerTs: Date.UTC(2027, 2, 3, 12), problems: [] });
    h.api.backup.restore.mockResolvedValue({ answersAdded: 412, problems: [] });
    render(<Welcome />);
    // one link per language, each in its own language
    expect(screen.getByRole('button', { name: 'I have used Via Libera before and saved a copy' }).getAttribute('lang')).toBe('en');
    expect(screen.getByRole('button', { name: 'Ho già usato Via Libera e ho salvato una copia' }).getAttribute('lang')).toBe('it');
    fireEvent.click(screen.getByRole('button', { name: 'I have used Via Libera before and saved a copy' }));
    const file = new File(['{"app":"via-libera"}'], 'via-libera-2027-03-03.json', { type: 'application/json' });
    fireEvent.change(screen.getByTestId('restore-file'), { target: { files: [file] } });
    const dialog = await screen.findByRole('dialog', { hidden: true });
    await within(dialog).findByText(`This copy holds 412 answers. Last answer: ${fmtDate(Date.UTC(2027, 2, 3, 12), 'en')}.`);
    fireEvent.click(within(dialog).getByRole('button', { name: 'Restore', hidden: true }));
    await waitFor(() => expect(location.hash).toBe('#/today'));
    expect(h.api.backup.restore).toHaveBeenCalledWith('{"app":"via-libera"}');
    expect(h.api.prefs.set).toHaveBeenLastCalledWith({ setupDone: true, checkState: 'partial' });
    expect(restoredAnswers()).toBe(412);
  });

  it('writes no setting the copy already has, so the saved plan is not touched', async () => {
    h.api.backup.preview.mockResolvedValue({ answers: 60, lastAnswerTs: null, problems: [] });
    h.api.backup.restore.mockImplementation(async () => {
      Object.assign(h.prefs, { lang: 'it', setupDone: true, checkState: 'done' });
      return { answersAdded: 60, problems: [] };
    });
    render(<Welcome />);
    fireEvent.change(screen.getByTestId('restore-file'), { target: { files: [new File(['{}'], 'copy.json')] } });
    const dialog = await screen.findByRole('dialog', { hidden: true });
    fireEvent.click(await within(dialog).findByRole('button', { name: 'Restore', hidden: true }));
    await waitFor(() => expect(location.hash).toBe('#/today'));
    for (const [patch] of h.api.prefs.set.mock.calls) expect(patch).toEqual({});
  });

  it('the Italian link opens the dialog in Italian', async () => {
    h.api.backup.preview.mockResolvedValue({ answers: 60, lastAnswerTs: null, problems: [] });
    render(<Welcome />);
    fireEvent.click(screen.getByRole('button', { name: 'Ho già usato Via Libera e ho salvato una copia' }));
    fireEvent.change(screen.getByTestId('restore-file'), { target: { files: [new File(['{}'], 'copia.json')] } });
    const dialog = await screen.findByRole('dialog', { hidden: true });
    expect(dialog.getAttribute('lang')).toBe('it');
    expect(within(dialog).getByRole('heading', { hidden: true }).textContent).toBe('Ripristina da una copia');
    await within(dialog).findByText('Questa copia contiene 60 risposte.');
    expect(within(dialog).getByRole('button', { name: 'Ripristina', hidden: true })).toBeTruthy();
  });

  it('refuses a file that is not a copy, and changes nothing', async () => {
    const { BackupError } = apiModule as unknown as { BackupError: new (code: string, m: string) => Error };
    h.api.backup.preview.mockRejectedValue(new BackupError('not-backup', 'nope'));
    render(<Welcome />);
    const file = new File(['{}'], 'x.json', { type: 'application/json' });
    fireEvent.change(screen.getByTestId('restore-file'), { target: { files: [file] } });
    expect(await screen.findByText('This is not a Via Libera copy. Nothing was changed.')).toBeTruthy();
    expect(h.api.backup.restore).not.toHaveBeenCalled();
  });
});

// ---------- Setup ----------

describe('Setup', () => {
  it('passes with one click: no date, 30 minutes, then the check', async () => {
    render(<Setup />);
    expect((screen.getByLabelText('No date yet') as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText('30 minutes') as HTMLInputElement).checked).toBe(true);
    expect(screen.queryByRole('button', { name: /skip/i })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Start the check' }));
    await waitFor(() => expect(location.hash).toBe('#/check'));
    expect(h.api.prefs.set).toHaveBeenCalledWith({ examDate: null, minutes: 30, setupDone: true });
  });

  it('stores "in about 2 months" as a date and the chosen minutes', async () => {
    render(<Setup />);
    fireEvent.click(screen.getByLabelText('In about 2 months'));
    fireEvent.click(screen.getByLabelText('45 minutes'));
    fireEvent.click(screen.getByRole('button', { name: 'Start the check' }));
    await waitFor(() => expect(h.api.prefs.set).toHaveBeenCalled());
    expect(h.api.prefs.set).toHaveBeenCalledWith({ examDate: monthsAhead(2), minutes: 45, setupDone: true });
  });

  it('refuses a past date inline and stays', async () => {
    render(<Setup />);
    fireEvent.click(screen.getByLabelText('Pick a date'));
    const field = screen.getByRole('group', { name: 'Exam date' });
    const now = new Date(); // today is not in the future
    [now.getDate(), now.getMonth() + 1, now.getFullYear()].forEach((value, i) =>
      fireEvent.change(within(field).getAllByRole('combobox')[i]!, { target: { value: String(value) } }),
    );
    const day = within(field).getByRole('combobox', { name: 'Day' });
    fireEvent.click(screen.getByRole('button', { name: 'Start the check' }));
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Pick a date in the future.');
    expect(day.getAttribute('aria-invalid')).toBe('true');
    expect(day.getAttribute('aria-describedby')).toBe('exam-date-error');
    expect(h.api.prefs.set).not.toHaveBeenCalled();
  });

  it('names the months in the interface language and keeps the day inside the month', async () => {
    setLang('it');
    render(<Setup />);
    fireEvent.click(screen.getByLabelText('Scegli una data'));
    const [day, month, year] = within(screen.getByRole('group', { name: "Data dell'esame" })).getAllByRole('combobox') as HTMLSelectElement[];
    expect(within(month!).getByRole('option', { name: 'febbraio' })).toBeTruthy();
    const next = String(new Date().getFullYear() + 1);
    fireEvent.change(day!, { target: { value: '31' } });
    fireEvent.change(month!, { target: { value: '4' } });
    fireEvent.change(year!, { target: { value: next } });
    expect(day!.value).toBe('30');
    fireEvent.click(screen.getByRole('button', { name: 'Inizia il test' }));
    await waitFor(() => expect(h.api.prefs.set).toHaveBeenCalledWith(expect.objectContaining({ examDate: `${next}-04-30` })));
  });

  it('offers 20 minutes, and "Pick a date" leaves focus on the radio', async () => {
    render(<Setup />);
    fireEvent.click(screen.getByLabelText('20 minutes'));
    const pick = screen.getByLabelText('Pick a date') as HTMLInputElement;
    pick.focus();
    fireEvent.click(pick);
    expect(screen.getByRole('group', { name: 'Exam date' })).toBeTruthy();
    expect(document.activeElement).toBe(pick);
    // the day, month and year lists follow the radio, so Tab reaches them next
    const day = within(screen.getByRole('group', { name: 'Exam date' })).getByRole('combobox', { name: 'Day' });
    expect(pick.compareDocumentPosition(day) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    fireEvent.click(screen.getByLabelText('No date yet'));
    fireEvent.click(screen.getByRole('button', { name: 'Start the check' }));
    await waitFor(() => expect(h.api.prefs.set).toHaveBeenCalledWith({ examDate: null, minutes: 20, setupDone: true }));
  });

  it('adds whole months and clamps to a shorter month', () => {
    expect(monthsAhead(1, new Date(2027, 0, 31, 12))).toBe('2027-02-28');
    expect(monthsAhead(3, new Date(2026, 11, 20, 12))).toBe('2027-03-20');
  });
});

// ---------- Check ----------

describe('Check', () => {
  it('shows the intro first; Begin does not wait for the offline cache (D-65)', () => {
    h.offline.status = { kind: 'saving', done: 120, total: 458, stalled: false };
    render(<Check />);
    expect(screen.getByText(/60 statements, about 15 to 25 minutes/)).toBeTruthy();
    expect(screen.getByText(/at the exam a blank answer counts as an error/)).toBeTruthy();
    const begin = screen.getByRole('button', { name: 'Begin' }) as HTMLButtonElement;
    expect(begin.disabled).toBe(false);
    const bar = screen.getByRole('progressbar', { name: 'Files saved for use without internet' });
    expect(bar.getAttribute('aria-valuenow')).toBe('120');
    expect(bar.getAttribute('aria-valuemax')).toBe('458');
    expect(bar.getAttribute('aria-valuetext')).toBe('120 of 458 files');
    expect(screen.getByText('Saving the app for use without internet: 120 of 458 files.')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('You can begin now: the figures load from the internet.');
    // one back link on the intro, Back to Setup (D-73)
    expect(screen.getAllByRole('link', { name: /back/i }).map((l) => l.getAttribute('href'))).toEqual(['#/setup']);
  });

  it('offline progress: slow or stopped, failed, unknown total, ready, and Italian', () => {
    h.offline.status = { kind: 'saving', done: 30, total: 458, stalled: true };
    const { rerender } = render(<Check />);
    expect(screen.getByRole('status').textContent).toBe('Saving is slow or has stopped. You can begin anyway: the figures load from the internet.');
    expect((screen.getByRole('button', { name: 'Begin' }) as HTMLButtonElement).disabled).toBe(false);

    h.offline.status = { kind: 'failed' };
    rerender(<Check />);
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.getByRole('status').textContent).toBe(
      'We could not save the app for use without internet. You can begin anyway. We will try again the next time you open the app.',
    );

    h.offline.status = { kind: 'saving', done: 7, total: 0, stalled: false };
    rerender(<Check />);
    const bar = screen.getByRole('progressbar');
    expect(bar.hasAttribute('aria-valuenow')).toBe(false);
    // no total yet: an empty track, so the fill never jumps back once the total is known
    expect((bar.firstElementChild as HTMLElement).style.width).toBe('0%');
    expect(screen.getByText('Saving the app for use without internet: 7 files so far.')).toBeTruthy();

    // ready after saving: the bar goes, the same status line says so (READY_SHOW_MS, then nothing)
    const statusNode = screen.getByRole('status');
    h.offline.status = { kind: 'ready' };
    rerender(<Check />);
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.getByRole('status')).toBe(statusNode);
    expect(statusNode.textContent).toBe('Ready to use without internet.');

    act(() => setLang('it'));
    h.offline.status = { kind: 'saving', done: 120, total: 458, stalled: false };
    rerender(<Check />);
    expect(screen.getByRole('progressbar', { name: "File salvati per usare l'app anche senza internet" }).getAttribute('aria-valuetext')).toBe('120 file su 458');
    expect(screen.getByText("Salviamo l'app per usarla anche senza internet: 120 file su 458.")).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Puoi già cominciare: le figure si caricano da internet.');
    h.offline.status = { kind: 'failed' };
    rerender(<Check />);
    expect(screen.getByRole('status').textContent).toBe(
      "Non siamo riusciti a salvare l'app per usarla anche senza internet. Puoi cominciare lo stesso. Riproviamo la prossima volta che apri l'app.",
    );
  });

  it('offline progress: "ready" stays a few seconds, then the box goes; nothing when it was ready from the start', () => {
    vi.useFakeTimers();
    try {
      h.offline.status = { kind: 'saving', done: 450, total: 458, stalled: false };
      const { rerender, unmount } = render(<Check />);
      h.offline.status = { kind: 'ready' };
      rerender(<Check />);
      expect(screen.getByRole('status').textContent).toBe('Ready to use without internet.');
      act(() => {
        vi.advanceTimersByTime(4_000);
      });
      expect(screen.queryByRole('status')).toBeNull();
      unmount();
      render(<Check />);
      expect(screen.queryByRole('status')).toBeNull();
      expect(screen.queryByRole('progressbar')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('records an answer with no verdict, then moves on and focuses the new statement', async () => {
    h.api.startSession.mockResolvedValue(checkSession());
    render(<Check />);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Begin' }).getAttribute('aria-disabled')).toBeNull());
    fireEvent.click(screen.getByRole('button', { name: 'Begin' }));
    const first = await screen.findByText('Frase numero 1');
    expect(first.getAttribute('lang')).toBe('it');
    expect(screen.getByRole('button', { name: "I don't know" })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'VERO' }));
    expect(h.api.answer).toHaveBeenCalledWith(expect.objectContaining({ sessionId: 'check-1', index: 0, choice: 'V' }));
    // the pressed state holds, then the next statement
    expect(screen.getByRole('button', { name: 'VERO' }).getAttribute('aria-pressed')).toBe('true');
    const second = await screen.findByText('Frase numero 2');
    await waitFor(() => expect(document.activeElement).toBe(second));
    expect(screen.queryByText(/Correct|Not right/)).toBeNull();
  });

  it('"Change my last answer" goes back one step, once', async () => {
    h.api.startSession.mockResolvedValue(checkSession());
    render(<Check />);
    await waitFor(() => expect(screen.getByRole('button', { name: 'Begin' }).getAttribute('aria-disabled')).toBeNull());
    fireEvent.click(screen.getByRole('button', { name: 'Begin' }));
    await screen.findByText('Frase numero 1');
    expect(screen.queryByRole('button', { name: 'Change my last answer' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'FALSO' }));
    await screen.findByText('Frase numero 2');
    fireEvent.click(screen.getByRole('button', { name: 'Change my last answer' }));
    await screen.findByText('Frase numero 1');
    expect(screen.getByRole('button', { name: 'FALSO' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByText('You are changing your answer to statement 1.')).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Change my last answer' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'VERO' }));
    expect(h.api.answer).toHaveBeenLastCalledWith(expect.objectContaining({ index: 0, choice: 'V' }));
    await screen.findByText('Frase numero 2');
    // used once: not offered again until a new statement is answered
    expect(screen.queryByRole('button', { name: 'Change my last answer' })).toBeNull();
  });

  it('resumes an open check at the next unanswered statement, without the intro', async () => {
    h.getOpenSession.mockReturnValue(checkSession(Array.from({ length: 12 }, () => 'V')));
    render(<Check />);
    expect(screen.queryByRole('button', { name: 'Begin' })).toBeNull();
    expect(screen.getByText('Frase numero 13')).toBeTruthy();
    expect(screen.getAllByText('13 of 60').length).toBeGreaterThan(0); // the count names the statement on screen
  });

  it('keeps "Change my last answer" after a resume, for the answer given before the break', async () => {
    h.getOpenSession.mockReturnValue(checkSession(Array.from({ length: 12 }, () => 'F')));
    render(<Check />);
    fireEvent.click(screen.getByRole('button', { name: 'Change my last answer' }));
    await screen.findByText('Frase numero 12');
    expect(screen.getByText('You are changing your answer to statement 12.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'FALSO' }).getAttribute('aria-pressed')).toBe('true');
  });

  it('offers "See my result now" only from 25 answers', async () => {
    h.getOpenSession.mockReturnValue(checkSession(Array.from({ length: 24 }, () => 'F')));
    render(<Check />);
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    expect(screen.queryByRole('button', { name: 'See my result now', hidden: true })).toBeNull();
    cleanup();
    h.getOpenSession.mockReturnValue(checkSession(Array.from({ length: 25 }, () => 'F')));
    render(<Check />);
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    fireEvent.click(screen.getByRole('button', { name: 'See my result now', hidden: true }));
    await waitFor(() => expect(location.hash).toBe('#/result'));
    expect(h.api.finishSession).toHaveBeenCalledWith('check-1', 'done');
  });

  it('"Stop for now" goes to Today', () => {
    h.getOpenSession.mockReturnValue(checkSession(['V']));
    render(<Check />);
    fireEvent.click(screen.getByRole('button', { name: 'Pause' }));
    fireEvent.click(screen.getByRole('button', { name: 'Stop for now', hidden: true }));
    expect(location.hash).toBe('#/today');
  });

  it('finishes after the 60th answer and shows the Result', async () => {
    h.getOpenSession.mockReturnValue(checkSession(Array.from({ length: 59 }, () => 'V')));
    render(<Check />);
    fireEvent.click(screen.getByRole('button', { name: "I don't know" }));
    expect(h.api.answer).toHaveBeenCalledWith(expect.objectContaining({ index: 59, choice: 'N' }));
    await waitFor(() => expect(location.hash).toBe('#/result'));
  });

  it('holds the answers until the statement figure has loaded, at most FIG_WAIT_MS', () => {
    vi.useFakeTimers();
    try {
      const s = checkSession();
      s.items[0] = { ...stmt(1), figure: 7 };
      s.items[1] = { ...stmt(2), figure: 8 };
      h.getOpenSession.mockReturnValue(s);
      render(<Check />);
      const t = screen.getByRole('button', { name: 'VERO' }) as HTMLButtonElement;
      expect(t.disabled).toBe(true);
      fireEvent.load(screen.getByRole('img', { name: 'Figure' }));
      expect((screen.getByRole('button', { name: 'VERO' }) as HTMLButtonElement).disabled).toBe(false);
      fireEvent.click(screen.getByRole('button', { name: 'VERO' }));
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(screen.getByText('Frase numero 2')).toBeTruthy();
      expect((screen.getByRole('button', { name: 'VERO' }) as HTMLButtonElement).disabled).toBe(true);
      // a figure that neither loads nor fails does not lock the check
      act(() => {
        vi.advanceTimersByTime(8_000);
      });
      expect((screen.getByRole('button', { name: 'VERO' }) as HTMLButtonElement).disabled).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it('swaps a statement whose figure fails to load, recording nothing', async () => {
    const s = checkSession();
    s.items[0] = { ...stmt(1), figure: 7 };
    const swapped = { ...s, items: [stmt(99), ...s.items.slice(1)] };
    h.getOpenSession.mockReturnValue(s);
    h.replaceCheckItem.mockResolvedValue(swapped);
    render(<Check />);
    fireEvent.error(screen.getByRole('img', { name: 'Figure' }));
    expect(await screen.findByText('Frase numero 99')).toBeTruthy();
    expect(h.replaceCheckItem).toHaveBeenCalledWith('check-1', 0);
    expect(h.api.answer).not.toHaveBeenCalled();
  });

  it('shows the error card when an answer cannot be saved', async () => {
    h.getOpenSession.mockReturnValue(checkSession());
    h.api.answer.mockImplementation(() => ({ ...okAnswer(), saved: Promise.reject(new Error('disk full')) }));
    render(<Check />);
    fireEvent.click(screen.getByRole('button', { name: 'VERO' }));
    expect(await screen.findByText('Your last answer could not be saved. The answers before it are safe.')).toBeTruthy();
    expect(screen.queryByText('Your progress is safe.')).toBeNull();
  });
});

// ---------- Result ----------

describe('Result', () => {
  it('shows the range, weak topics, hours, goal, fixed lines and one filled button', async () => {
    render(<Result />);
    expect(await screen.findByText('In a 30-question exam today you would make about 6 to 9 errors. You pass with 3 at most.')).toBeTruthy();
    expect(screen.getByText('Right of way (Precedenza e incroci)')).toBeTruthy();
    expect(screen.getByText('2 of 5 right')).toBeTruthy();
    expect(screen.getByText('A first guess: 14 to 24 hours of study to be ready.')).toBeTruthy();
    // dates follow the interface language (fmtDate)
    // the far date is the safe one, not the forecast (SME w4-r2, D-51)
    // the booking date first, the earliest day on its own line (w6/fix-2 copy)
    expect(screen.getByText(`An exam date from ${fmtDate('2027-04-14', 'en')} on looks reachable at 30 minutes a day. This narrows as you study.`)).toBeTruthy();
    expect(screen.getByText(`${fmtDate('2027-03-03', 'en')} at the earliest.`)).toBeTruthy();
    expect(screen.getByText('To be safe, aim for about 2 errors or fewer in your mocks.')).toBeTruthy();
    expect(screen.getByText('At the exam, a blank answer counts as an error.')).toBeTruthy();
    expect(screen.queryByText('First estimate, very uncertain')).toBeNull();
    expect(h.requestPersistOnce).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: "See today's plan" }));
    expect(location.hash).toBe('#/today');
  });

  it('gives the h1 focus, the check\'s own count, and one calm line on where the plan starts', async () => {
    noteCheckScore({ wrong: 21, total: 60 });
    render(<Result />);
    expect(await screen.findByText('In the check: 21 errors out of 60')).toBeTruthy();
    expect(screen.getByText('This is only the start: the plan begins here.')).toBeTruthy();
    expect(document.activeElement).toBe(screen.getByRole('heading', { level: 1 }));
    sessionStorage.clear();
    cleanup();
    render(<Result />);
    await screen.findByText('This is only the start: the plan begins here.');
    expect(screen.queryByText(/In the check:/)).toBeNull();
  });

  it('labels the first day\'s goal "First estimate", gives the reason in one line, and no earliest day before a passed mock (U-03, U-04)', async () => {
    h.getCheckResult.mockResolvedValue(
      result({ firstEstimate: true, earliest: false, reasonKey: 'studyDays', goal: { kind: 'noDate', from: '2027-04-14', to: '2027-04-14' } }),
    );
    render(<Result />);
    expect(await screen.findByText('First estimate')).toBeTruthy();
    expect(screen.getByText(`An exam date from ${fmtDate('2027-04-14', 'en')} on looks reachable at 30 minutes a day. This narrows as you study.`)).toBeTruthy();
    expect(screen.queryByText(/at the earliest/)).toBeNull();
    expect(screen.getByText('You have studied only a few days, so the estimate is still uncertain.')).toBeTruthy();
    cleanup();
    // with a date: the one state line carries the tag; no reason, no line
    h.getCheckResult.mockResolvedValue(result({ firstEstimate: true, studyDays: 5, reasonKey: null, goal: { kind: 'tight', date: '2027-03-01' } }));
    render(<Result />);
    const state = (await screen.findByText('Tight')).closest('[data-goal-state]')!;
    expect(state.getAttribute('data-goal-state')).toBe('tight');
    expect(within(state as HTMLElement).getByText('First estimate')).toBeTruthy();
    expect(document.querySelector('[data-goal-reason]')).toBeNull();
  });

  it('shows one number when the range is narrow, and "more than 10" above 10', async () => {
    h.getCheckResult.mockResolvedValue(result({ errors: { mid: 7, lo: 6, hi: 8 } }));
    render(<Result />);
    expect(await screen.findByText('In a 30-question exam today you would make about 7 errors. You pass with 3 at most.')).toBeTruthy();
    cleanup();
    h.getCheckResult.mockResolvedValue(result({ errors: { mid: 13, lo: 10, hi: 16 } }));
    render(<Result />);
    expect(await screen.findByText('In a 30-question exam today you would make more than 10 errors. That is normal at the start.')).toBeTruthy();
  });

  it('labels an early end "First estimate, very uncertain" and handles no weak topic and a date', async () => {
    h.getCheckResult.mockResolvedValue(result({ early: true, answered: 30, weak: [], studyDays: 5, goal: { kind: 'hard', date: '2027-03-12' } }));
    render(<Result />);
    expect(await screen.findByText('First estimate, very uncertain')).toBeTruthy();
    expect(screen.getByText(/Finish the check for a better one\./)).toBeTruthy();
    expect(screen.getByText('No clear weak topic yet.')).toBeTruthy();
    const date = fmtDate('2027-03-12'); // the nbsp is normalized to a space by the matcher
    expect(screen.getByText(`At 30 minutes a day you would likely not be ready by ${date}. We will check again after a few days of study.`)).toBeTruthy();
    expect(document.querySelector('[data-goal-state="behind"]')?.textContent).toBe('Not reachable');
  });

  for (const lang of ['en', 'it'] as const)
    it(`a tight date (${lang}) gets the tight sentence and state, never the on-track one (D-49, w4-r1 B1)`, async () => {
      setLang(lang);
      h.getCheckResult.mockResolvedValue(result({ minutes: 60, studyDays: 5, goal: { kind: 'tight', date: '2027-02-26' } }));
      render(<Result />);
      const date = fmtDate('2027-02-26', lang);
      expect(
        await screen.findByText(
          lang === 'en'
            ? `Your date, ${date}, is tight. At 60 minutes a day you could be ready in time, but it is not a safe date: a slower week would make you late. We will check again after a few days of study.`
            : `Per il ${date} i tempi sono stretti. Con 60 minuti al giorno potresti farcela, ma non è una data sicura: basta una settimana più lenta per arrivare in ritardo. Ricontrolliamo dopo qualche giorno di studio.`,
        ),
      ).toBeTruthy();
      expect(document.querySelector('[data-goal-state="tight"]')?.textContent).toBe(lang === 'en' ? 'Tight' : 'Tempi stretti');
      expect(document.body.textContent).not.toMatch(/looks reachable|sembra raggiungibile/);
    });

  // w4-r2 B1 (US-06 "never zero options", D-51): no card on the Result, but one text link to the options on Progress
  for (const lang of ['en', 'it'] as const)
    for (const kind of ['tight', 'hard'] as const)
      it(`a ${kind === 'hard' ? 'not-reachable' : 'tight'} date (${lang}) links to the options on Progress, with no card buttons`, async () => {
        setLang(lang);
        h.getCheckResult.mockResolvedValue(result({ studyDays: 5, goal: { kind, date: '2027-03-12' } }));
        render(<Result />);
        const link = await screen.findByRole('link', { name: lang === 'en' ? 'See your options on Progress' : 'Vedi le opzioni in Progressi' });
        expect(link.getAttribute('href')).toBe('#/progress/goal');
        expect(screen.queryByRole('button', { name: /^(Study|Studia|Ask to move|Chiedi di spostare|Keep my plan|Tieni il mio piano)/ })).toBeNull();
        // the one filled button stays the only button
        expect(screen.getAllByRole('button')).toHaveLength(1);
      });

  // B-03 (D-82): on a first guess a tight or not-reachable date has no verdict and no options, only the soft line
  for (const lang of ['en', 'it'] as const)
    for (const kind of ['tight', 'hard'] as const)
      it(`a first-guess ${kind === 'hard' ? 'not-reachable' : 'tight'} date (${lang}) is soft: no state word, no options link (B-03)`, async () => {
        setLang(lang);
        h.getCheckResult.mockResolvedValue(result({ firstEstimate: true, studyDays: 1, goal: { kind, date: '2027-03-12' } }));
        render(<Result />);
        const date = fmtDate('2027-03-12', lang);
        expect(
          await screen.findByText(
            lang === 'en'
              ? `It is too early to judge your date, ${date}: this is a first estimate. We will check again after a few days of study.`
              : `È presto per giudicare la tua data, il ${date}: è una prima stima. La controlliamo di nuovo dopo qualche giorno di studio.`,
          ),
        ).toBeTruthy();
        expect(document.querySelector('[data-goal-state]')).toBeNull();
        expect(screen.getByText(lang === 'en' ? 'First estimate' : 'Prima stima')).toBeTruthy();
        expect(screen.queryByRole('link', { name: lang === 'en' ? 'See your options on Progress' : 'Vedi le opzioni in Progressi' })).toBeNull();
        expect(document.body.textContent).not.toMatch(/Not reachable|Non raggiungibile|Even 120|Neanche 120/);
      });

  it('an on-track date, no date or a passed date has no options link', async () => {
    for (const goal of [{ kind: 'reachable' }, { kind: 'past' }, { kind: 'noDate', from: '2027-01-16', to: '2027-03-21' }] as const) {
      h.getCheckResult.mockResolvedValue(result({ goal }));
      render(<Result />);
      expect(await screen.findByRole('button', { name: "See today's plan" })).toBeTruthy();
      expect(screen.queryByRole('link', { name: 'See your options on Progress' })).toBeNull();
      cleanup();
    }
  });

  it('shows no number below 25 answers', async () => {
    h.getCheckResult.mockResolvedValue(result({ ready: false, early: true, answered: 12 }));
    render(<Result />);
    expect(await screen.findByText(/Answer at least 25 statements of the check/)).toBeTruthy();
    expect(screen.queryByText(/errors/)).toBeNull();
    expect(h.requestPersistOnce).not.toHaveBeenCalled();
  });

  it('shows the error card and tries again', async () => {
    h.getCheckResult.mockRejectedValueOnce(new Error('boom'));
    render(<Result />);
    expect(await screen.findByText('We could not work out your result.')).toBeTruthy();
    expect(screen.getByText('Your progress is safe.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText(/about 6 to 9 errors/)).toBeTruthy();
  });

  it('speaks natural Italian', async () => {
    setLang('it');
    render(<Result />);
    expect(await screen.findByText('In un esame da 30 domande oggi faresti circa 6-9 errori. Si passa con al massimo 3.')).toBeTruthy();
    expect(screen.getByText('Per andare sul sicuro, punta a circa 2 errori o meno nelle simulazioni.')).toBeTruthy();
    expect(screen.getByText("All'esame, una risposta lasciata in bianco conta come errore.")).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Vedi il piano di oggi' })).toBeTruthy();
  });
});

// ---------- the three hints ----------

describe('first-run hints', () => {
  function Hints() {
    return (
      <>
        <FirstRunHint at="next" />
        <FirstRunHint at="reason" />
        <FirstRunHint at="progress" />
      </>
    );
  }

  it('shows the three hints one at a time, in order, then never again', async () => {
    Object.assign(h.prefs, { checkState: 'done' } satisfies Partial<Prefs>);
    render(<Hints />);
    expect(screen.getAllByRole('complementary')).toHaveLength(1);
    expect(screen.getByText(/This is your next step/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(await screen.findByText(/This says why the coach chose it/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    expect(await screen.findByText(/The Progress tab shows how close you are to the exam/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Got it' }));
    await waitFor(() => expect(screen.queryByRole('complementary')).toBeNull());
    expect(h.api.prefs.set).toHaveBeenCalledWith({ hintStep: 1 });
    expect(h.api.prefs.set).toHaveBeenCalledWith({ hintStep: 3, hintsSeen: true });
  });

  it('shows nothing before the check or once seen', () => {
    render(<Hints />);
    expect(screen.queryByRole('complementary')).toBeNull();
    cleanup();
    Object.assign(h.prefs, { checkState: 'partial', hintsSeen: true });
    render(<Hints />);
    expect(screen.queryByRole('complementary')).toBeNull();
  });
});

// ---------- Back in first run (D-73) ----------

describe('Back in first run', () => {
  it('Setup links back to Welcome as its first link, and keeps what was entered as a draft', async () => {
    render(<Setup />);
    const back = screen.getAllByRole('link')[0]!;
    expect(back.textContent).toBe('Back');
    expect(back.getAttribute('href')).toBe('#/welcome');
    expect(h.kvSet).not.toHaveBeenCalled(); // opening Setup writes nothing
    fireEvent.click(screen.getByLabelText('In about 3 months'));
    fireEvent.click(screen.getByLabelText('45 minutes'));
    await waitFor(() => expect(h.kv.setupDraft).toEqual({ choice: 3, picked: '', minutes: 45 }));
    cleanup();
    // back on Setup (after Welcome, or the browser's Back): the draft comes first
    render(<Setup />);
    expect((screen.getByLabelText('In about 3 months') as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText('45 minutes') as HTMLInputElement).checked).toBe(true);
  });

  it('Setup offers larger text, the same control as Settings, applied at once (m-14)', async () => {
    render(<Setup />);
    const group = screen.getByRole('group', { name: 'Larger text' });
    const larger = within(group).getByLabelText('Larger') as HTMLInputElement;
    expect((within(group).getByLabelText('Normal') as HTMLInputElement).checked).toBe(true);
    fireEvent.click(larger);
    await waitFor(() => expect(h.api.prefs.set).toHaveBeenCalledWith({ textSize: 2 }));
    expect(larger.checked).toBe(true);
    cleanup();
    setLang('it');
    render(<Setup />);
    expect(screen.getByRole('group', { name: 'Testo più grande' })).toBeTruthy();
    setLang('en');
  });

  it('a past date in the draft shows its error again; "Start the check" clears the draft', async () => {
    h.kv.setupDraft = { choice: 'pick', picked: '2020-01-01', minutes: 15 };
    render(<Setup />);
    expect(screen.getByRole('alert').textContent).toBe('Pick a date in the future.');
    fireEvent.click(screen.getByLabelText('No date yet'));
    fireEvent.click(screen.getByRole('button', { name: 'Start the check' }));
    await waitFor(() => expect(location.hash).toBe('#/check'));
    expect(h.api.prefs.set).toHaveBeenCalledWith({ examDate: null, minutes: 15, setupDone: true });
    expect(h.kv.setupDraft).toBeUndefined();
  });

  it('ignores a draft that is not one', () => {
    h.kv.setupDraft = { choice: 'soon', picked: 3, minutes: 7 };
    render(<Setup />);
    expect((screen.getByLabelText('No date yet') as HTMLInputElement).checked).toBe(true);
    expect((screen.getByLabelText('30 minutes') as HTMLInputElement).checked).toBe(true);
  });

  it('Setup says "Indietro" in Italian', () => {
    setLang('it');
    render(<Setup />);
    expect(screen.getByRole('link', { name: 'Indietro' }).getAttribute('href')).toBe('#/welcome');
  });

  it('Welcome marks the current language in both languages, and nothing on a first visit (m-13)', () => {
    h.prefs.lang = null;
    render(<Welcome />);
    expect(screen.queryByText('Current')).toBeNull();
    expect(screen.queryByText('In uso')).toBeNull();
    cleanup();
    h.prefs.lang = 'it';
    render(<Welcome />);
    const it_ = screen.getByRole('button', { name: /Italiano/ });
    expect(it_.textContent).toContain('In uso / Current');
    expect(it_.getAttribute('aria-describedby')).toBe('lang-current');
    // each half is marked with its own language
    expect(it_.querySelector('#lang-current [lang="en"]')?.textContent).toContain('Current');
    expect(screen.getByRole('button', { name: /English/ }).textContent).not.toContain('Current');
  });

  it('the check intro links back to Setup before Begin only', async () => {
    render(<Check />);
    const back = screen.getByRole('link', { name: 'Back' });
    expect(back.getAttribute('href')).toBe('#/setup');
    cleanup();
    h.prefs.checkState = 'partial';
    render(<Check />);
    expect(screen.queryByRole('link', { name: 'Back' })).toBeNull();
  });
});

describe('router: unknown addresses (m-12)', () => {
  it('sends an unknown hash to Today and #/words to the Words tab, replacing the history entry', async () => {
    expect(redirectOf('#/words')).toBe('/mistakes/words');
    expect(redirectOf('#/nowhere')).toBe('/today');
    expect(redirectOf('#/today')).toBeNull();
    expect(redirectOf('#/revision/4')).toBeNull();
    expect(redirectOf('')).toBeNull();
    expect(redirectOf('#/')).toBeNull();
    function Where() {
      const r = useRoute();
      return <p data-testid="where">{r.name}</p>;
    }
    history.replaceState(null, '', '#/words');
    const before = history.length;
    render(<Where />);
    expect(screen.getByTestId('where').textContent).toBe('words');
    await waitFor(() => expect(location.hash).toBe('#/mistakes/words'));
    expect(history.length).toBe(before);
    cleanup();
    history.replaceState(null, '', '#/no-such-page');
    render(<Where />);
    expect(screen.getByTestId('where').textContent).toBe('today');
    await waitFor(() => expect(location.hash).toBe('#/today'));
  });
});
