// @vitest-environment happy-dom
// W3 acceptance 1 (D-54): the updater's rules, with the Tauri plugins mocked. One check at launch and none again that
// day, none while a session is open (it runs when the session ends), offline is silent, "ready" carries the version,
// and "Update" closes the store before installing and relaunches after.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const h = vi.hoisted(() => ({
  kv: {} as Record<string, unknown>,
  day: '2027-03-01',
  windows: true,
  order: [] as string[],
  check: vi.fn(),
  relaunch: vi.fn(),
  reopen: vi.fn(async () => undefined),
}));

vi.mock('./windows', () => ({ isWindowsApp: () => h.windows, APP_VERSION: '0.6.0' }));
vi.mock('../app/api', () => ({
  kvGet: (k: string) => h.kv[k],
  kvSet: vi.fn(async (k: string, v: unknown) => {
    h.kv[k] = v;
  }),
  localDay: () => h.day,
  whenReady: () => Promise.resolve(),
  closeForUpdate: vi.fn(async () => {
    h.order.push('close');
    return h.reopen;
  }),
}));
vi.mock('@tauri-apps/plugin-updater', () => ({ check: h.check }));
vi.mock('@tauri-apps/plugin-process', () => ({ relaunch: h.relaunch }));

type Updater = typeof import('./updater');
let u: Updater;
let session = false;
const flush = () => new Promise((r) => setTimeout(r, 0));

function update(version: string, opts: { badSignature?: boolean; installFails?: boolean } = {}) {
  return {
    version,
    download: vi.fn(async () => {
      h.order.push('download');
      if (opts.badSignature) throw new Error('signature verification failed');
    }),
    install: vi.fn(async () => {
      h.order.push('install');
      if (opts.installFails) throw new Error('installer exited 2');
    }),
  };
}

beforeEach(async () => {
  vi.resetModules();
  h.kv = {};
  h.day = '2027-03-01';
  h.windows = true;
  h.order = [];
  h.check.mockReset();
  h.relaunch.mockReset();
  h.relaunch.mockImplementation(async () => {
    h.order.push('relaunch');
  });
  h.reopen.mockClear();
  session = false;
  location.hash = '#/today';
  u = await import('./updater');
});

afterEach(() => {
  vi.useRealTimers();
});

const start = async () => {
  u.startUpdateChecks({ inSession: () => session });
  await flush();
  await flush();
};

describe('when the app checks (W3, D-54)', () => {
  it('checks once at launch and not again on the same day', async () => {
    h.check.mockResolvedValue(null);
    await start();
    expect(h.check).toHaveBeenCalledTimes(1);
    expect(h.kv.updateCheckedOn).toBe('2027-03-01');
    expect(u.getUpdateState()).toEqual({ kind: 'none' });

    // a relaunch the same day (a new module, the same kv): no second check
    vi.resetModules();
    const again = await import('./updater');
    again.startUpdateChecks({ inSession: () => false });
    await flush();
    await flush();
    expect(h.check).toHaveBeenCalledTimes(1);
    expect(again.getUpdateState()).toEqual({ kind: 'idle' });
  });

  it('checks again once a new day has started, at most once that day', async () => {
    vi.useFakeTimers({ toFake: ['setInterval'] });
    h.check.mockResolvedValue(null);
    await start();
    expect(h.check).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(60 * 60 * 1000);
    await flush();
    expect(h.check).toHaveBeenCalledTimes(1);
    h.day = '2027-03-02';
    vi.advanceTimersByTime(60 * 60 * 1000);
    await flush();
    await flush();
    expect(h.check).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(3 * 60 * 60 * 1000);
    await flush();
    expect(h.check).toHaveBeenCalledTimes(2);
  });

  it('makes no check while a session is open, and checks when the session ends', async () => {
    h.check.mockResolvedValue(update('0.6.1'));
    session = true;
    location.hash = '#/session';
    await start();
    expect(h.check).not.toHaveBeenCalled();
    // moving inside the session does not start it
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await flush();
    expect(h.check).not.toHaveBeenCalled();
    // the session ends: the learner is back on Today
    session = false;
    location.hash = '#/today';
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    await flush();
    await flush();
    expect(h.check).toHaveBeenCalledTimes(1);
    expect(u.getUpdateState()).toEqual({ kind: 'ready', version: '0.6.1' });
  });

  it('"Check for updates" does nothing during a session', async () => {
    h.check.mockResolvedValue(null);
    await start();
    session = true;
    await u.checkNow();
    expect(h.check).toHaveBeenCalledTimes(1);
  });

  it('offline at launch: no thrown error, state offline, no notice state', async () => {
    h.check.mockRejectedValue(new TypeError('error sending request for url (https://github.com/...)'));
    const errors: unknown[] = [];
    const onErr = (e: PromiseRejectionEvent) => errors.push(e.reason);
    window.addEventListener('unhandledrejection', onErr);
    await start();
    window.removeEventListener('unhandledrejection', onErr);
    expect(errors).toEqual([]);
    expect(u.getUpdateState()).toEqual({ kind: 'offline' });
    // the attempt counts as the day's check, so a relaunch the same day stays quiet (W2.6 reads this key)
    expect(h.kv.updateCheckedOn).toBe('2027-03-01');
  });

  it('"ready" carries the version, and "Check for updates" checks again whatever the day', async () => {
    h.check.mockResolvedValue(null);
    await start();
    h.check.mockResolvedValue(update('0.6.1'));
    const s = await u.checkNow();
    expect(s).toEqual({ kind: 'ready', version: '0.6.1' });
    expect(h.check).toHaveBeenCalledTimes(2);
  });

  it('nothing runs on the web', async () => {
    h.windows = false;
    vi.resetModules();
    const web = await import('./updater');
    web.startUpdateChecks({ inSession: () => false });
    await flush();
    expect(await web.checkNow()).toEqual({ kind: 'idle' });
    await web.installUpdate();
    expect(h.check).not.toHaveBeenCalled();
    expect(h.order).toEqual([]);
  });
  it('a relaunch the same day offers the update found earlier without asking GitHub, and "Update" asks then', async () => {
    h.check.mockResolvedValue(update('0.6.1'));
    await start();
    expect(h.kv.updateFound).toBe('0.6.1');
    vi.resetModules();
    const again = await import('./updater');
    again.startUpdateChecks({ inSession: () => false });
    await flush();
    await flush();
    expect(h.check).toHaveBeenCalledTimes(1);
    expect(again.getUpdateState()).toEqual({ kind: 'ready', version: '0.6.1' });
    await again.installUpdate();
    expect(h.check).toHaveBeenCalledTimes(2);
    expect(h.order).toEqual(['download', 'close', 'install', 'relaunch']);
  });

  it('a version found earlier today is offered again only when newer than this build (w5-r2-qa M13)', async () => {
    for (const [found, offered] of [['0.6.1', true], ['0.6.0', false], ['0.5.9', false], ['0.6.0-rc.1', false], ['0.7.0-rc.1', true]] as const) {
      vi.resetModules();
      h.kv = { updateCheckedOn: h.day, updateFound: found };
      const again = await import('./updater');
      again.startUpdateChecks({ inSession: () => false });
      await flush();
      await flush();
      expect(again.getUpdateState(), found).toEqual(offered ? { kind: 'ready', version: found } : { kind: 'idle' });
    }
    expect(h.check).not.toHaveBeenCalled();
  });

  it('isNewer orders versions, a pre-release before its release', () => {
    expect(u.isNewer('0.6.1', '0.6.0')).toBe(true);
    expect(u.isNewer('0.6.0', '0.6.0')).toBe(false);
    expect(u.isNewer('0.6.0', '0.6.1')).toBe(false);
    expect(u.isNewer('0.10.0', '0.9.9')).toBe(true);
    expect(u.isNewer('0.6.0', '0.6.0-rc.1')).toBe(true);
    expect(u.isNewer('0.6.0-rc.1', '0.6.0')).toBe(false);
    expect(u.isNewer('0.6.0-rc.2', '0.6.0-rc.1')).toBe(true);
    expect(u.isNewer('0.6.0-rc.10', '0.6.0-rc.9')).toBe(true);
    expect(u.isNewer('0.6.1', 'dev')).toBe(false);
  });

  it('a check that finds nothing forgets an earlier find', async () => {
    h.kv.updateFound = '0.6.1';
    h.check.mockResolvedValue(null);
    await start();
    expect(h.kv.updateFound).toBeNull();
    expect(u.getUpdateState()).toEqual({ kind: 'none' });
  });
});

describe('installUpdate (W3, D-54)', () => {
  it('downloads and verifies, closes the store, installs, then relaunches, in that order', async () => {
    h.check.mockResolvedValue(update('0.6.1'));
    await start();
    await u.installUpdate();
    expect(h.order).toEqual(['download', 'close', 'install', 'relaunch']);
    expect(h.reopen).not.toHaveBeenCalled();
  });

  it('a bad signature fails before the store is closed: "failed", nothing closed', async () => {
    h.check.mockResolvedValue(update('0.6.1', { badSignature: true }));
    await start();
    await u.installUpdate();
    expect(h.order).toEqual(['download']);
    expect(u.getUpdateState()).toEqual({ kind: 'failed' });
    expect(h.relaunch).not.toHaveBeenCalled();
  });

  it('an install that fails opens the store again and ends in "failed"', async () => {
    h.check.mockResolvedValue(update('0.6.1', { installFails: true }));
    await start();
    await u.installUpdate();
    expect(h.order).toEqual(['download', 'close', 'install']);
    expect(h.reopen).toHaveBeenCalledTimes(1);
    expect(u.getUpdateState()).toEqual({ kind: 'failed' });
  });

  it('a bad signature, then the right one: "Update" twice in one session installs the second manifest (w5-r2-qa B1)', async () => {
    const bad = update('0.6.1', { badSignature: true });
    const good = update('0.6.1');
    h.check.mockResolvedValueOnce(bad).mockResolvedValueOnce(good);
    await start();
    await u.installUpdate();
    expect(u.getUpdateState()).toEqual({ kind: 'failed' });
    expect(h.check).toHaveBeenCalledTimes(1);
    // the failed handle is forgotten: "Update" asks the endpoint again and gets the new manifest
    await u.installUpdate();
    expect(h.check).toHaveBeenCalledTimes(2);
    expect(bad.download).toHaveBeenCalledTimes(1);
    expect(good.download).toHaveBeenCalledTimes(1);
    expect(good.install).toHaveBeenCalledTimes(1);
    expect(bad.install).not.toHaveBeenCalled();
    expect(h.order).toEqual(['download', 'download', 'close', 'install', 'relaunch']);
  });

  it('after a failed install "Update" asks again; with nothing on offer any more it ends in "none"', async () => {
    h.check.mockResolvedValueOnce(update('0.6.1', { installFails: true })).mockResolvedValueOnce(null);
    await start();
    await u.installUpdate();
    expect(u.getUpdateState()).toEqual({ kind: 'failed' });
    await u.installUpdate();
    expect(h.check).toHaveBeenCalledTimes(2);
    expect(u.getUpdateState()).toEqual({ kind: 'none' });
    expect(h.kv.updateFound).toBeNull();
  });

  it('never installs during a session', async () => {
    h.check.mockResolvedValue(update('0.6.1'));
    await start();
    session = true;
    await u.installUpdate();
    expect(h.order).toEqual([]);
  });
});
