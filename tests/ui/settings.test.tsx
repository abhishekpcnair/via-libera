// @vitest-environment happy-dom
// Settings, Help and About (UI-SPEC 5.12): component tests over a mocked facade.
import { readFileSync } from 'node:fs';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setLang } from '../../src/i18n/t';

const h = vi.hoisted(() => {
  type Prefs = Record<string, unknown>;
  const DEFAULT: Prefs = {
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
  const state = { prefs: { ...DEFAULT }, ver: 0 };
  const listeners = new Set<() => void>();
  class BackupError extends Error {
    constructor(
      readonly code: string,
      message: string,
    ) {
      super(message);
      this.name = 'BackupError';
    }
  }
  return { DEFAULT, state, listeners, BackupError };
});

vi.mock('../../src/app/api', () => {
  const bump = () => {
    h.state.ver++;
    h.listeners.forEach((cb) => cb());
  };
  const api = {
    subscribe: (cb: () => void) => {
      h.listeners.add(cb);
      return () => h.listeners.delete(cb);
    },
    version: () => h.state.ver,
    prefs: {
      get: () => ({ ...h.state.prefs }),
      set: vi.fn(async (patch: Record<string, unknown>) => {
        h.state.prefs = { ...h.state.prefs, ...patch };
        bump();
        return { ...h.state.prefs };
      }),
    },
    backup: { save: vi.fn(), preview: vi.fn(), restore: vi.fn() },
  };
  return {
    api,
    BackupError: h.BackupError,
    REPO_URL: 'https://github.com/abhishekpcnair/via-libera',
    ISSUES_URL: 'https://github.com/abhishekpcnair/via-libera/issues',
    INSTALLER_URL: 'https://github.com/abhishekpcnair/via-libera/releases/latest',
    contentUrl: (p: string) => `/content/${p}`,
    licenceUrl: (f: string) => `/licences/${f}`,
    isWindowsApp: vi.fn(() => false),
    // v0.5.0: no Windows installer is published yet
    windowsInstallerPublished: vi.fn(() => false),
    installState: vi.fn(() => 'manual'),
    promptInstall: vi.fn(async () => true),
    openExternal: vi.fn(async () => undefined),
    getAboutInfo: vi.fn(async () => ({ version: '1.2.3', listCheckedOn: '2026-12-18' })),
    saveBackupFile: vi.fn(async () => ({ fileName: 'via-libera-progress-2027-03-03.json', where: 'downloads' })),
    markBackupSaved: vi.fn(async () => undefined),
    resetAll: vi.fn(async () => undefined),
  };
});

import * as facade from '../../src/app/api';
import { About } from '../../src/ui/screens/About';
import { Help } from '../../src/ui/screens/Help';
import { Licences } from '../../src/ui/screens/Licences';
import { Privacy } from '../../src/ui/screens/Privacy';
import { Settings } from '../../src/ui/screens/Settings';
import { LiveRegion } from '../../src/ui/shared/LiveRegion';

const api = facade.api as unknown as {
  prefs: { set: ReturnType<typeof vi.fn> };
  backup: { preview: ReturnType<typeof vi.fn>; restore: ReturnType<typeof vi.fn> };
};
const mocked = facade as unknown as Record<string, ReturnType<typeof vi.fn>>;

const SUMMARY = {
  legacy: false,
  exportedAt: Date.UTC(2027, 2, 3, 12),
  sessions: 30,
  sessionsNew: 30,
  answers: 412,
  answersNew: 400,
  tests: 2,
  testsNew: 2,
  words: 5,
  wordsNew: 5,
  firstDay: '2027-02-01',
  lastDay: '2027-03-03',
  lastAnswerTs: new Date('2027-03-03T10:00:00').getTime(),
  problems: [],
};
const REPORT = {
  sessionsAdded: 30,
  sessionsReplaced: 0,
  sessionsSkipped: 0,
  sessionsUnreadable: 0,
  answersAdded: 412,
  testsAdded: 2,
  testsKept: 0,
  wordsAdded: 5,
  wordsMerged: 0,
  prefsMerged: 1,
  problems: [],
  cacheCleared: true,
};

function renderWithLive(ui: React.ReactElement) {
  return render(
    <>
      <LiveRegion />
      {ui}
    </>,
  );
}

function pickFile(text: string) {
  const input = screen.getByLabelText('Copy file') as HTMLInputElement;
  const file = new File([text], 'via-libera-progress-2027-03-03.json', { type: 'application/json' });
  fireEvent.change(input, { target: { files: [file] } });
}

beforeEach(() => {
  h.state.prefs = { ...h.DEFAULT };
  setLang('en');
  vi.clearAllMocks();
  location.hash = '#/settings';
});

afterEach(() => cleanup());

describe('Settings', () => {
  it('shows every setting in the spec order', () => {
    render(<Settings />);
    expect(screen.getByRole('heading', { level: 1, name: 'Settings' })).toBeTruthy();
    const legends = Array.from(document.querySelectorAll('legend, h2, [id$="-l"]')).map((n) => n.textContent);
    expect(legends).toEqual([
      'Language',
      'Text size',
      'Theme',
      'Minutes a day',
      'Exam date',
      'Keyboard shortcuts',
      'Backup',
      'Help & About',
      'Start over',
      'Delete all progress?',
    ]);
    expect(screen.getByRole('radio', { name: 'Same as system' })).toHaveProperty('checked', true);
    expect(screen.getByRole('radio', { name: 'Normal' })).toHaveProperty('checked', true);
    expect(screen.getByRole('link', { name: 'Help' }).getAttribute('href')).toBe('#/help');
    expect(screen.getByRole('link', { name: 'About Via Libera' }).getAttribute('href')).toBe('#/about');
  });

  it('applies a change at once and announces "Saved"', async () => {
    renderWithLive(<Settings />);
    fireEvent.click(screen.getByRole('radio', { name: 'Large' }));
    expect(api.prefs.set).toHaveBeenCalledWith({ textSize: 1 });
    expect(await screen.findByText('Saved')).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Large' })).toHaveProperty('checked', true);
    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(api.prefs.set).toHaveBeenLastCalledWith({ theme: 'dark' });
    expect(screen.queryByRole('button', { name: /save$/i })).toBeNull();
  });

  it('keeps "Dark" chosen while a slow save runs, then shows the stored value (DEF-23)', async () => {
    let finish: () => void = () => undefined;
    api.prefs.set.mockImplementationOnce(
      (patch: Record<string, unknown>) =>
        new Promise((resolve) => {
          finish = () => {
            h.state.prefs = { ...h.state.prefs, ...patch };
            h.state.ver++;
            h.listeners.forEach((cb) => cb());
            resolve({ ...h.state.prefs });
          };
        }),
    );
    renderWithLive(<Settings />);
    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(screen.getByRole('radio', { name: 'Dark' })).toHaveProperty('checked', true);
    expect(screen.getByRole('radio', { name: 'Same as system' })).toHaveProperty('checked', false);
    await act(async () => finish());
    expect(screen.getByRole('radio', { name: 'Dark' })).toHaveProperty('checked', true);
  });

  it('goes back to the stored theme when the save fails (DEF-23)', async () => {
    api.prefs.set.mockImplementationOnce(async () => {
      throw new Error('disk');
    });
    renderWithLive(<Settings />);
    fireEvent.click(screen.getByRole('radio', { name: 'Dark' }));
    expect(await screen.findByRole('alert')).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Dark' })).toHaveProperty('checked', false);
  });

  it('switches the language and speaks Italian at once', async () => {
    renderWithLive(<Settings />);
    fireEvent.click(screen.getByRole('radio', { name: 'Italiano' }));
    expect(api.prefs.set).toHaveBeenCalledWith({ lang: 'it' });
    act(() => setLang('it'));
    expect(await screen.findByText('Salvato')).toBeTruthy();
    expect(screen.getByRole('heading', { level: 1, name: 'Impostazioni' })).toBeTruthy();
    expect(screen.getByText('Dimensione del testo')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Salva una copia' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Aiuto' })).toBeTruthy();
  });

  it('steps the minutes by 5 between 10 and 120', async () => {
    render(<Settings />);
    expect(screen.getByText('30 minutes')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: '5 minutes more' }));
    expect(api.prefs.set).toHaveBeenCalledWith({ minutes: 35 });
    expect(await screen.findByText('35 minutes')).toBeTruthy();

    cleanup();
    h.state.prefs = { ...h.DEFAULT, minutes: 120 };
    render(<Settings />);
    expect(screen.getByRole('button', { name: '5 minutes more' })).toHaveProperty('disabled', true);
    fireEvent.click(screen.getByRole('button', { name: '5 minutes less' }));
    expect(api.prefs.set).toHaveBeenLastCalledWith({ minutes: 115 });
  });

  it('refuses a past exam date inline and saves a future one', () => {
    render(<Settings />);
    fireEvent.click(screen.getByRole('radio', { name: 'Pick a date' }));
    const field = screen.getByRole('group', { name: 'Date of your exam' });
    const list = (name: string) => within(field).getByRole('combobox', { name });
    const set = (name: string, value: number) => fireEvent.change(list(name), { target: { value: String(value) } });
    const now = new Date(); // today is not in the future
    set('Day', now.getDate());
    set('Month', now.getMonth() + 1);
    expect(api.prefs.set).not.toHaveBeenCalled(); // no year yet
    set('Year', now.getFullYear());
    expect(screen.getByText('Pick a date in the future.')).toBeTruthy();
    expect(list('Day').getAttribute('aria-invalid')).toBe('true');
    expect(api.prefs.set).not.toHaveBeenCalled();

    set('Year', now.getFullYear() + 1);
    expect(screen.queryByText('Pick a date in the future.')).toBeNull();
    expect(api.prefs.set).toHaveBeenCalledWith({ examDate: expect.stringMatching(new RegExp(`^${now.getFullYear() + 1}-`)) });

    fireEvent.click(screen.getByRole('radio', { name: 'No date yet' }));
    expect(api.prefs.set).toHaveBeenLastCalledWith({ examDate: null });
  });

  it('turns the keyboard shortcuts off', () => {
    render(<Settings />);
    const box = screen.getByRole('checkbox', { name: 'Answer with V, F and N' });
    expect(box).toHaveProperty('checked', true);
    fireEvent.click(box);
    expect(api.prefs.set).toHaveBeenCalledWith({ keys: false });
  });

  it('says where the copy was saved', async () => {
    render(<Settings />);
    fireEvent.click(screen.getByRole('button', { name: 'Save a copy' }));
    expect(
      await screen.findByText(
        'Saved as via-libera-progress-2027-03-03.json in your downloads (on a phone: the Files or Downloads app). To bring it back: Settings, then Restore from a copy.',
      ),
    ).toBeTruthy();
    // a saved copy clears Today's "Save a copy" reminder (M-11)
    expect(mocked.markBackupSaved).toHaveBeenCalledTimes(1);
  });

  it('a cancelled save does not count as a saved copy (M-11)', async () => {
    mocked.saveBackupFile!.mockResolvedValueOnce({ fileName: '', where: 'cancelled' });
    render(<Settings />);
    fireEvent.click(screen.getByRole('button', { name: 'Save a copy' }));
    await waitFor(() => expect(mocked.saveBackupFile).toHaveBeenCalled());
    await act(async () => undefined);
    expect(mocked.markBackupSaved).not.toHaveBeenCalled();
  });

  it('the Help link is at least 44px wide (m-21)', () => {
    const css = readFileSync('src/ui/screens/Settings.module.css', 'utf8');
    const rule = css.slice(css.indexOf('.links a {'), css.indexOf('}', css.indexOf('.links a {')));
    expect(rule).toMatch(/min-width: var\(--tap\)/);
    expect(rule).toMatch(/min-height: var\(--tap\)/);
  });

  it('keeps focus on "Save a copy" while and after it saves', async () => {
    render(<Settings />);
    const btn = screen.getByRole('button', { name: 'Save a copy' });
    btn.focus();
    fireEvent.click(btn);
    // never disabled: a disabled button would drop the focus to the page
    expect(btn.hasAttribute('disabled')).toBe(false);
    expect(document.activeElement).toBe(btn);
    await screen.findByText(/^Saved as via-libera-progress/);
    expect(document.activeElement).toBe(btn);
    expect(btn.getAttribute('aria-disabled')).toBeNull();
  });

  it('says when saving the copy failed', async () => {
    mocked.saveBackupFile!.mockRejectedValueOnce(new Error('disk full'));
    render(<Settings />);
    fireEvent.click(screen.getByRole('button', { name: 'Save a copy' }));
    expect(await screen.findByText('The copy could not be saved. Your progress is safe. Try again.')).toBeTruthy();
  });

  it('shows what a copy holds before it merges, then restores', async () => {
    api.backup.preview.mockResolvedValueOnce(SUMMARY);
    api.backup.restore.mockResolvedValueOnce(REPORT);
    render(<Settings />);
    pickFile('{"app":"via-libera"}');
    expect(await screen.findByText(/^This copy holds 412 answers, the last one on (3 March|March 3)\.$/)).toBeTruthy();
    expect(screen.getByText('400 of them are new to this device.')).toBeTruthy();
    expect(screen.getByText('Nothing is replaced: the copy is added to what is already here.')).toBeTruthy();
    expect(api.backup.restore).not.toHaveBeenCalled();

    const confirm = screen.getByRole('button', { name: 'Restore' });
    expect(document.activeElement).toBe(confirm);
    fireEvent.click(confirm);
    expect(await screen.findByText('Restored: 412 answers.')).toBeTruthy();
    expect(api.backup.restore).toHaveBeenCalledWith('{"app":"via-libera"}');
  });

  it('cancels a restore without merging', async () => {
    api.backup.preview.mockResolvedValueOnce(SUMMARY);
    render(<Settings />);
    pickFile('{}');
    fireEvent.click(await screen.findByRole('button', { name: 'Cancel' }));
    expect(screen.queryByText(/This copy holds/)).toBeNull();
    expect(api.backup.restore).not.toHaveBeenCalled();
  });

  it('reports only sessions that failed to parse as left out', async () => {
    api.backup.preview.mockResolvedValueOnce(SUMMARY);
    api.backup.restore.mockResolvedValueOnce({ ...REPORT, sessionsSkipped: 5, sessionsUnreadable: 2 });
    render(<Settings />);
    pickFile('{}');
    fireEvent.click(await screen.findByRole('button', { name: 'Restore' }));
    expect(
      await screen.findByText('Restored: 412 answers. 2 study sessions could not be read and were left out.'),
    ).toBeTruthy();
  });

  it('does not call sessions already on this device a failure', async () => {
    api.backup.preview.mockResolvedValueOnce(SUMMARY);
    api.backup.restore.mockResolvedValueOnce({ ...REPORT, sessionsAdded: 27, sessionsSkipped: 3, answersAdded: 80 });
    render(<Settings />);
    pickFile('{}');
    fireEvent.click(await screen.findByRole('button', { name: 'Restore' }));
    expect(await screen.findByText('Restored: 80 answers.')).toBeTruthy();
    expect(screen.queryByText(/could not be read/)).toBeNull();
  });

  it('offers no Restore when everything in the copy is already here', async () => {
    api.backup.preview.mockResolvedValueOnce({ ...SUMMARY, answers: 80, answersNew: 0, sessionsNew: 0, testsNew: 0 });
    render(<Settings />);
    pickFile('{}');
    expect(
      await screen.findByText('Everything in this copy is already on this device. Nothing was changed.'),
    ).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Restore' })).toBeNull();
    expect(screen.queryByText(/could not be read/)).toBeNull();
    expect(api.backup.restore).not.toHaveBeenCalled();
  });

  it('refuses a file that is not a copy, or from a newer app', async () => {
    api.backup.preview.mockRejectedValueOnce(new h.BackupError('not-json', 'x'));
    render(<Settings />);
    pickFile('hello');
    expect(await screen.findByText('This is not a Via Libera copy. Nothing was changed.')).toBeTruthy();

    api.backup.preview.mockRejectedValueOnce(new h.BackupError('newer-format', 'x'));
    pickFile('{}');
    expect(
      await screen.findByText('This copy comes from a newer version of the app. Update the app first. Nothing was changed.'),
    ).toBeTruthy();
    expect(api.backup.restore).not.toHaveBeenCalled();
  });

  it('resets only after the typed word, offering a copy first', async () => {
    render(<Settings />);
    fireEvent.click(screen.getByRole('button', { name: 'Delete all progress' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete all progress?' });
    const d = within(dialog);
    const del = d.getByRole('button', { name: 'Delete everything' });
    expect(del).toHaveProperty('disabled', true);

    fireEvent.click(d.getByRole('button', { name: 'Save a copy first' }));
    expect(mocked.saveBackupFile).toHaveBeenCalledTimes(1);
    expect(await d.findByText(/^Saved as .* in your downloads/)).toBeTruthy();

    const field = d.getByLabelText('To delete everything, type RESET.');
    fireEvent.change(field, { target: { value: 'reset please' } });
    expect(del).toHaveProperty('disabled', true);
    fireEvent.change(field, { target: { value: ' cancella ' } });
    expect(del).toHaveProperty('disabled', false);
    fireEvent.click(del);
    await waitFor(() => expect(mocked.resetAll).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(location.hash).toBe('#/welcome'));
  });

  it('says when the reset failed', async () => {
    mocked.resetAll!.mockRejectedValueOnce(new Error('blocked'));
    render(<Settings />);
    fireEvent.click(screen.getByRole('button', { name: 'Delete all progress' }));
    const d = within(screen.getByRole('dialog'));
    fireEvent.change(d.getByLabelText(/type RESET/), { target: { value: 'RESET' } });
    fireEvent.click(d.getByRole('button', { name: 'Delete everything' }));
    expect(await d.findByRole('alert')).toHaveProperty('textContent', 'Nothing was deleted. Try again.');
  });
});

describe('About', () => {
  it('carries attribution, the disclaimer, licences, privacy and the takedown route', async () => {
    render(<About />);
    expect(screen.getByRole('heading', { level: 1, name: 'About' })).toBeTruthy();
    expect(screen.getByText(/It is not affiliated with, or approved by, the Ministero delle Infrastrutture e dei Trasporti/)).toBeTruthy();
    expect(screen.getByText(/taken from the open project Ed0ardo\/QuizPatenteB \(MIT licence\)/)).toBeTruthy();
    expect(screen.getByText(/written for this app with AI assistance and checked on samples/)).toBeTruthy();
    expect(await screen.findByText(/When we last checked \((18 December 20\d\d|December 18, 20\d\d)\) it was not yet in use/)).toBeTruthy();
    // no Windows app before v0.6, so no sentence about its update check; the web host is named (D-27 amended)
    expect(screen.queryByText(/The Windows app asks GitHub/)).toBeNull();
    // About keeps the summary and the link; the host and the rest are on Privacy only (v05-r2 review)
    expect(screen.queryByText(/served by GitHub Pages/)).toBeNull();
    expect(screen.queryByText(/Links to GitHub open only when you click them/)).toBeNull();
    expect(screen.getByText(/no server of ours stores your data/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Privacy in full' }).getAttribute('href')).toBe('#/privacy');
    expect(screen.getByRole('link', { name: 'Read the licence' }).getAttribute('href')).toBe('/content/LICENSE-QuizPatenteB');
    const issue = screen.getByRole('link', { name: 'Open an issue on GitHub' });
    expect(issue.getAttribute('href')).toBe('https://github.com/abhishekpcnair/via-libera/issues');
    expect(issue.getAttribute('rel')).toContain('noopener');
    expect(screen.getByText(/see your own content here and want it removed/)).toBeTruthy();
    expect(await screen.findByText('Version 1.2.3')).toBeTruthy();
  });

  it('reads well without a check date, and in Italian', async () => {
    mocked.getAboutInfo!.mockResolvedValueOnce({ version: 'dev', listCheckedOn: null });
    setLang('it');
    render(<About />);
    expect(screen.getByRole('heading', { level: 1, name: 'Informazioni' })).toBeTruthy();
    expect(screen.getByText(/Non è collegato al Ministero delle Infrastrutture e dei Trasporti/)).toBeTruthy();
    expect(screen.getByText(/con l'aiuto dell'intelligenza artificiale/)).toBeTruthy();
    // with no recorded check the app claims nothing about the 2024 list being in use (US-15, D-17)
    expect(await screen.findByText(/Nel 2024 è stato pubblicato un nuovo listato\. Questa app usa quello del 2021\./)).toBeTruthy();
    expect(screen.queryByText(/non era ancora in uso/)).toBeNull();
    // the figures are not claimed as checked while the SME re-check of D-47 is open
    expect(screen.getByText(/Le figure sono disegni originali fatti per questa app\.$/)).toBeTruthy();
    expect(screen.queryByText(/controllati su ogni domanda/)).toBeNull();
    expect(screen.getByRole('link', { name: 'Apri una segnalazione su GitHub' })).toBeTruthy();
  });
});

describe('Licences and Privacy', () => {
  it('About links both pages and says the figures were drawn with AI help', () => {
    render(<About />);
    expect(screen.getByRole('link', { name: 'All licences and libraries' }).getAttribute('href')).toBe('#/licences');
    expect(screen.getByRole('link', { name: 'Privacy in full' }).getAttribute('href')).toBe('#/privacy');
    expect(screen.getByText(/The figures were also drawn for this app with AI assistance\. All of it can contain mistakes\./)).toBeTruthy();
  });

  it('Licences lists the app, the data, the fonts and the libraries, with no licence claimed for the figures', () => {
    render(<Licences />);
    expect(screen.getByRole('heading', { level: 1, name: 'Licences' })).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Read the MIT licence' }).getAttribute('href')).toBe(
      'https://github.com/abhishekpcnair/via-libera/blob/main/LICENSE',
    );
    const reads = screen.getAllByRole('link', { name: 'Read the licence' }).map((a) => a.getAttribute('href'));
    expect(reads).toEqual([
      '/content/LICENSE-QuizPatenteB',
      '/licences/react-MIT.txt',
      '/licences/dexie-Apache-2.0.txt',
      '/licences/workbox-MIT.txt',
      '/licences/tauri-MIT-or-Apache-2.0.txt',
    ]);
    // the OFL and Apache texts travel with the app (B3, wave 3 PO)
    expect(screen.getByRole('link', { name: 'Archivo: read the licence' }).getAttribute('href')).toBe('/licences/archivo-OFL-1.1.txt');
    expect(screen.getByRole('link', { name: 'Source Serif 4: read the licence' }).getAttribute('href')).toBe('/licences/source-serif-4-OFL-1.1.txt');
    expect(screen.getByText(/SIL Open Font License 1\.1/)).toBeTruthy();
    expect(screen.getByText('Dexie (stores your progress in the browser): Apache License 2.0.')).toBeTruthy();
    expect(screen.getByText(/Tauri \(for the Windows app, which is coming\)/)).toBeTruthy();
    // the Figures card does not repeat its heading; no licence line for the figures (owner deferred it)
    expect(screen.getByText('Original drawings made for this app.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Back to About' }).getAttribute('href')).toBe('#/about');
  });

  it('Privacy says nothing leaves the device and a backup is a file the learner keeps, in Italian too', () => {
    const { unmount } = render(<Privacy />);
    expect(screen.getByRole('heading', { level: 1, name: 'Privacy' })).toBeTruthy();
    expect(screen.getByText(/There is no account and no tracking, and no server of ours stores your data/)).toBeTruthy();
    expect(screen.getByText(/A backup is a file you save and keep yourself/)).toBeTruthy();
    expect(screen.getByText(/The web app's files are served by GitHub Pages/)).toBeTruthy();
    expect(screen.getByText(/kept in this browser profile on this device/)).toBeTruthy();
    expect(screen.queryByText(/Windows app/)).toBeNull();
    expect(screen.getByRole('link', { name: 'Back to About' }).getAttribute('href')).toBe('#/about');
    unmount();
    setLang('it');
    render(<Privacy />);
    expect(screen.getByText(/Una copia di sicurezza è un file che salvi e tieni tu/)).toBeTruthy();
    expect(screen.getByText(/I file dell'app web sono distribuiti da GitHub Pages/)).toBeTruthy();
  });

  it('Privacy and About name the Windows update check once an installer exists', () => {
    mocked.windowsInstallerPublished!.mockReturnValue(true);
    render(<Privacy />);
    expect(screen.getByText('The Windows app asks GitHub once a day if there is an update. It sends no study data.')).toBeTruthy();
    expect(screen.getByText(/\(or in the Windows app\)/)).toBeTruthy();
    mocked.windowsInstallerPublished!.mockReturnValue(false);
  });
});

describe('Help', () => {
  it('explains the app, the keys, and brings the hints back', async () => {
    render(<Help />);
    expect(screen.getByRole('heading', { level: 1, name: 'Help' })).toBeTruthy();
    expect(screen.getByText('V: answer VERO.')).toBeTruthy();
    expect(screen.getByText('N (Non lo so): I don\'t know (knowledge check only).')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'One learner per browser' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Move your progress' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Show the hints again' }));
    expect(api.prefs.set).toHaveBeenCalledWith({ hintsSeen: false });
    expect(await screen.findByText('The hints will show on Today.')).toBeTruthy();
  });

  it('has a retake section right after booking (m-16), in EN and IT', () => {
    render(<Help />);
    const heads = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(heads.indexOf('Already taken the exam?')).toBe(heads.indexOf('Booking the exam') + 1);
    expect(screen.getByText(/at least a month after the first and within 6 months of the application/)).toBeTruthy();
    cleanup();
    setLang('it');
    render(<Help />);
    expect(screen.getByRole('heading', { name: "Hai già fatto l'esame?" })).toBeTruthy();
    expect(screen.getByText(/almeno un mese dopo il primo ed entro 6 mesi dalla domanda/)).toBeTruthy();
    setLang('en');
  });

  it('puts the phone install first and the Windows app second, then booking and the keys with the arrows', () => {
    render(<Help />);
    const heads = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(heads.indexOf('On a phone: add it to your Home screen')).toBe(1);
    expect(heads.indexOf('Use it like an app, on a phone or a computer')).toBe(2);
    expect(heads.indexOf('Help with Italian')).toBeGreaterThan(2);
    expect(heads.indexOf('Booking the exam')).toBeGreaterThan(heads.indexOf('Help with Italian'));
    expect(screen.getByText(/^Android \(Chrome\): open the ⋮ menu/)).toBeTruthy();
    expect(screen.getByText(/^iPhone \(Safari\): tap Share/)).toBeTruthy();
    expect(screen.getByText(/^Your driving school books the theory exam for you/)).toBeTruthy();
    expect(screen.getByText(/^Arrow keys: from one underlined word to the next in a statement/)).toBeTruthy();
  });

  it('"Help with Italian" is for English users only', () => {
    render(<Help />);
    expect(screen.getByText(/^Statements are in Italian, as at the exam\. In practice, after you answer/)).toBeTruthy();
    cleanup();
    setLang('it');
    render(<Help />);
    expect(screen.queryByRole('heading', { name: "Aiuto con l'italiano" })).toBeNull();
    expect(screen.getByRole('heading', { name: "Prenotare l'esame" })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'Sul telefono: aggiungila alla schermata Home' })).toBeTruthy();
  });

  it('offers no installer before one is published (v0.5.0), and keeps "Use it like an app, on a phone or a computer"', () => {
    render(<Help />);
    // no download promised and no numbered steps while there is no installer (v05-r2 review)
    expect(screen.queryByRole('heading', { name: 'If you like: the Windows installer' })).toBeNull();
    expect(screen.getByRole('heading', { level: 2, name: 'Use it like an app, on a phone or a computer' })).toBeTruthy();
    expect(screen.queryByRole('heading', { name: /^1\./ })).toBeNull();
    const soon = screen.getByText('A Windows installer is coming.');
    expect(soon.className).not.toMatch(/meta/);
    expect(screen.getByText(/^To install: open the browser menu/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'About Via Libera' }).getAttribute('href')).toBe('#/about');
    expect(screen.queryByRole('link', { name: 'Download the installer' })).toBeNull();
    expect(screen.queryByText(/Run anyway/)).toBeNull();
    expect(screen.queryAllByRole('img')).toHaveLength(0);
    expect(screen.getByText(/Your progress is kept in this browser\. To move it to another browser, phone or computer/)).toBeTruthy();
  });

  it('walks through the Windows app download and both warnings (web only, from v0.6)', () => {
    mocked.windowsInstallerPublished!.mockReturnValue(true);
    render(<Help />);
    expect(screen.getByRole('heading', { name: 'Use it like an app, on a phone or a computer' })).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'If you like: the Windows installer' })).toBeTruthy();
    expect(screen.getByText(/choose "Keep", then "Keep anyway"/)).toBeTruthy();
    expect(screen.getByText(/choose "More info", then "Run anyway"/)).toBeTruthy();
    expect(screen.getByText(/may download a Windows component once/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Download the installer' }).getAttribute('href')).toBe(
      'https://github.com/abhishekpcnair/via-libera/releases/latest',
    );
    expect(screen.getAllByRole('img')).toHaveLength(2);
    // pictures hold no text
    for (const img of screen.getAllByRole('img')) expect(img.querySelector('text')).toBeNull();
    expect(screen.getByRole('heading', { name: 'On a computer: use it like an app' })).toBeTruthy();
    expect(screen.getByText(/To install: open the browser menu/)).toBeTruthy();
    expect(screen.getByText(/The web app and the Windows app keep separate progress/)).toBeTruthy();
    mocked.windowsInstallerPublished!.mockReturnValue(false);
  });

  it('offers the browser install when the browser allows it', () => {
    mocked.installState!.mockReturnValue('ready');
    render(<Help />);
    fireEvent.click(screen.getByRole('button', { name: 'Install' }));
    expect(mocked.promptInstall).toHaveBeenCalledTimes(1);
    mocked.installState!.mockReturnValue('manual');
  });

  it('hides the download part inside the Windows app and opens links in the system browser', () => {
    mocked.isWindowsApp!.mockReturnValue(true);
    render(<Help />);
    expect(screen.queryByRole('heading', { name: 'Use it like an app, on a phone or a computer' })).toBeNull();
    expect(screen.queryByRole('heading', { name: 'On a phone: add it to your Home screen' })).toBeNull();
    fireEvent.click(screen.getByRole('link', { name: 'Open an issue on GitHub' }));
    expect(mocked.openExternal).toHaveBeenCalledWith('https://github.com/abhishekpcnair/via-libera/issues');
    mocked.isWindowsApp!.mockReturnValue(false);
  });

  it('is fully Italian', () => {
    setLang('it');
    render(<Help />);
    expect(screen.getByRole('heading', { level: 1, name: 'Aiuto' })).toBeTruthy();
    expect(screen.getByRole('heading', { level: 2, name: "Usala come un'app, sul telefono o sul computer" })).toBeTruthy();
    expect(screen.queryByText(/Scarica/)).toBeNull();
    expect(screen.getByText('Il programma di installazione per Windows è in arrivo.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Mostra di nuovo i suggerimenti' })).toBeTruthy();
  });
});
