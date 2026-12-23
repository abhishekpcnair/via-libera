// W2.9 (D-25, D-54): the Windows app's origin is frozen from 0.6.0. IndexedDB belongs to the WebView origin, and the
// WebView2 profile folder to the bundle identifier, so a change to either one leaves every learner's progress
// behind after an update. This test fails on PR CI when the identifier changes, when the origin would change
// (useHttpsScheme, or a frontend that is not the bundled dist/), or when the CSP changes (W3 acceptance 4: the update
// host stays out of it, D-26).
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const ROOT = new URL('../../src-tauri/', import.meta.url);
type Conf = {
  identifier?: string;
  build?: { frontendDist?: string };
  app?: { windows?: Array<Record<string, unknown>>; security?: { csp?: string; dangerousUseHttpScheme?: unknown } };
  plugins?: { updater?: { endpoints?: string[]; dangerousInsecureTransportProtocol?: unknown } };
};
const conf = (): Conf => JSON.parse(readFileSync(new URL('tauri.conf.json', ROOT), 'utf8')) as Conf;

/** The origin Tauri 2 gives the main WebView on Windows for this config. */
function windowsOrigin(c: Conf): string {
  const dist = c.build?.frontendDist ?? '';
  if (/^[a-z]+:\/\//i.test(dist)) return new URL(dist).origin;
  const https = (c.app?.windows ?? []).some((w) => w.useHttpsScheme === true);
  return `${https ? 'https' : 'http'}://tauri.localhost`;
}

describe('frozen Windows origin (W2.9, D-25)', () => {
  it('the identifier is it.vialibera.app', () => {
    expect(conf().identifier).toBe('it.vialibera.app');
  });

  it('the WebView origin is http://tauri.localhost', () => {
    expect(windowsOrigin(conf())).toBe('http://tauri.localhost');
  });

  it('no window sets useHttpsScheme, and the frontend is the bundled dist/', () => {
    const c = conf();
    for (const w of c.app?.windows ?? []) expect(w, `window ${String(w.label)}`).not.toHaveProperty('useHttpsScheme');
    expect(c.build?.frontendDist).toBe('../dist');
  });

  it('the Rust side opens no window of its own with another scheme', () => {
    const dir = new URL('src/', ROOT);
    for (const f of readdirSync(dir)) {
      const rs = readFileSync(new URL(f, dir), 'utf8');
      expect(rs, f).not.toMatch(/use_https_scheme|WebviewUrl::External|WebviewWindowBuilder/);
    }
  });

  it('the CSP is unchanged and holds no update host (W3 acceptance 4, D-26)', () => {
    const csp = conf().app?.security?.csp;
    expect(csp).toBe("default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; connect-src 'self'");
    expect(csp).not.toMatch(/github/);
  });

  it('the shipped updater uses HTTPS on our own Releases only', () => {
    const u = conf().plugins?.updater;
    expect(u?.endpoints).toEqual(['https://github.com/abhishekpcnair/via-libera/releases/latest/download/latest.json']);
    expect(u).not.toHaveProperty('dangerousInsecureTransportProtocol');
  });

  it('the origin helper sees each change that would move the data', () => {
    const c = conf();
    expect(windowsOrigin({ ...c, app: { ...c.app, windows: [{ ...c.app!.windows![0], useHttpsScheme: true }] } })).toBe('https://tauri.localhost');
    expect(windowsOrigin({ ...c, build: { frontendDist: 'https://example.org/' } })).toBe('https://example.org');
  });
});

describe('window size (D-11, docs/WINDOWS.md "Install")', () => {
  it('the main window opens at 1100 by 680 and never gets smaller than 1024 by 640', () => {
    const w = (conf().app?.windows ?? [])[0] ?? {};
    expect([w.width, w.height, w.minWidth, w.minHeight]).toEqual([1100, 680, 1024, 640]);
  });
});
