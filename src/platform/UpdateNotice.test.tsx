// @vitest-environment happy-dom
// W3 acceptance 2 (D-29, D-54): the update notice in EN and IT, "Not now" hides it for 7 days, and nothing renders on
// the web. Also About's Updates card: every line the learner can meet.
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { setLang } from '../i18n/t';

const h = vi.hoisted(() => ({
  kv: {} as Record<string, unknown>,
  day: '2027-03-01',
  windows: true,
  state: { kind: 'ready', version: '0.6.1' } as { kind: string; version?: string },
  ver: 0,
  listeners: new Set<() => void>(),
  install: vi.fn(async () => undefined),
  checkNow: vi.fn(async () => undefined),
}));
const bump = () => {
  h.ver++;
  h.listeners.forEach((cb) => cb());
};

vi.mock('../app/api', () => ({
  api: {
    subscribe: (cb: () => void) => {
      h.listeners.add(cb);
      return () => h.listeners.delete(cb);
    },
    version: () => h.ver,
  },
  kvGet: (k: string) => h.kv[k],
  kvSet: vi.fn(async (k: string, v: unknown) => {
    h.kv[k] = v;
    bump();
  }),
  localDay: () => h.day,
  daysApart: (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000),
}));
vi.mock('./windows', () => ({ isWindowsApp: () => h.windows }));
vi.mock('./updater', () => ({
  useUpdateState: () => {
    void h.ver;
    return h.state;
  },
  getUpdateState: () => h.state,
  installUpdate: h.install,
  checkNow: h.checkNow,
}));

import { UpdateNotice, useUpdateNotice } from './UpdateNotice';
import { UpdatePanel } from './UpdatePanel';

beforeEach(() => {
  h.kv = {};
  h.day = '2027-03-01';
  h.windows = true;
  h.state = { kind: 'ready', version: '0.6.1' };
  h.install.mockClear();
  setLang('en');
});
afterEach(() => {
  cleanup();
  setLang('en');
});

function Probe() {
  return <span data-testid="probe">{String(useUpdateNotice())}</span>;
}

describe('UpdateNotice', () => {
  it('EN: "A new version is ready." with Update and Not now', () => {
    render(<UpdateNotice />);
    expect(screen.getByText('A new version is ready.')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Update' }));
    expect(h.install).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: 'Not now' })).toBeTruthy();
    expect(screen.getByRole('complementary', { name: 'Notice' })).toBeTruthy();
  });

  it('IT: "È pronta una nuova versione." with Aggiorna and Non ora', () => {
    setLang('it');
    render(<UpdateNotice />);
    expect(screen.getByText('È pronta una nuova versione.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Aggiorna' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Non ora' })).toBeTruthy();
  });

  it('"Not now" hides it for 7 days, then it comes back', async () => {
    const onGone = vi.fn();
    render(
      <>
        <UpdateNotice onGone={onGone} />
        <Probe />
      </>,
    );
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Not now' }));
    });
    expect(onGone).toHaveBeenCalled();
    expect(h.kv.updateNotNow).toBe('2027-03-01');
    expect(screen.queryByText('A new version is ready.')).toBeNull();
    cleanup();
    for (const [day, shown] of [
      ['2027-03-02', false],
      ['2027-03-07', false],
      ['2027-03-08', true],
    ] as const) {
      h.day = day;
      render(<UpdateNotice />);
      expect(!!screen.queryByText('A new version is ready.'), day).toBe(shown);
      cleanup();
    }
  });

  it('installing and failed lines', () => {
    h.state = { kind: 'installing' };
    const { rerender } = render(<UpdateNotice />);
    expect(screen.getByRole('status').textContent).toBe('Updating. The app restarts by itself.');
    // aria-disabled, not disabled: the button keeps the keyboard focus (w5-r2-ux N1)
    expect(screen.getByRole('button', { name: 'Update' }).getAttribute('aria-disabled')).toBe('true');
    h.state = { kind: 'failed' };
    bump();
    rerender(<UpdateNotice />);
    expect(screen.getByRole('status').textContent).toBe('The update did not finish. Your progress is safe. Try again later.');
  });

  it('nothing when there is no update', () => {
    for (const kind of ['idle', 'checking', 'none', 'offline']) {
      h.state = { kind };
      const { container } = render(<UpdateNotice />);
      expect(container.innerHTML, kind).toBe('');
      cleanup();
    }
  });

  it('nothing renders on the web (isWindowsApp() false)', () => {
    h.windows = false;
    const { container } = render(
      <>
        <UpdateNotice />
        <Probe />
      </>,
    );
    expect(container.querySelector('aside')).toBeNull();
    expect(screen.getByTestId('probe').textContent).toBe('false');
  });
});

describe('About, Updates card (UpdatePanel)', () => {
  const cases: Array<[{ kind: string; version?: string }, string, string, string]> = [
    [{ kind: 'idle' }, '', 'Check for updates', 'Cerca aggiornamenti'],
    [{ kind: 'checking' }, 'Checking…', 'Check for updates', 'Controllo in corso…'],
    [{ kind: 'none' }, 'You have the latest version.', 'Check for updates', "Hai già l'ultima versione."],
    [{ kind: 'offline' }, 'Could not check. Are you online?', 'Check for updates', 'Controllo non riuscito. C\'è la connessione a internet?'],
    [{ kind: 'ready', version: '0.6.1' }, 'Version 0.6.1 is ready.', 'Update', 'La versione 0.6.1 è pronta.'],
    [{ kind: 'installing' }, 'Updating. The app restarts by itself.', 'Check for updates', "Aggiornamento in corso. L'app si riavvia da sola."],
    [{ kind: 'failed' }, 'The update did not finish. Your progress is safe. Try again later.', 'Update', "L'aggiornamento non è riuscito. I tuoi progressi sono al sicuro. Riprova più tardi."],
  ];
  it.each(cases)('%o', (state, en, button, it_) => {
    h.state = state;
    render(<UpdatePanel version="0.6.0" />);
    expect(screen.getByText('Version 0.6.0')).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe(en);
    expect(screen.getByRole('button', { name: button })).toBeTruthy();
    cleanup();
    setLang('it');
    render(<UpdatePanel version="0.6.0" />);
    expect(screen.getByText('Versione 0.6.0')).toBeTruthy();
    if (state.kind !== 'idle') expect(screen.getByRole('status').textContent).toBe(it_);
    else expect(screen.getByRole('button', { name: it_ })).toBeTruthy();
  });

  it('"Check for updates" asks now', () => {
    h.state = { kind: 'none' };
    h.checkNow.mockClear();
    render(<UpdatePanel version="0.6.0" />);
    fireEvent.click(screen.getByRole('button', { name: 'Check for updates' }));
    expect(h.checkNow).toHaveBeenCalledTimes(1);
  });
});
