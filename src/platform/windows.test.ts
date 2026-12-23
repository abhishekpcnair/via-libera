// W5 acceptance 1: the installer link is the stable asset of every Windows Release, and the web build offers the
// installer from 0.6.0 on (D-28, D-54).
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

async function load(version: string | undefined) {
  vi.resetModules();
  if (version === undefined) vi.stubEnv('VITE_APP_VERSION', undefined as unknown as string);
  else vi.stubEnv('VITE_APP_VERSION', version);
  return import('./windows');
}

describe('INSTALLER_URL (W5)', () => {
  it('points at the stable installer asset of the latest Release, not at a Release page', async () => {
    const w = await load('0.6.0');
    expect(w.INSTALLER_URL).toBe('https://github.com/abhishekpcnair/via-libera/releases/latest/download/ViaLibera-setup.exe');
    expect(w.INSTALLER_URL.endsWith('/releases/latest/download/ViaLibera-setup.exe')).toBe(true);
    expect(w.INSTALLER_URL.startsWith(`${w.REPO_URL}/`)).toBe(true);
  });
});

describe('windowsInstallerPublished (W5, D-28)', () => {
  it.each([
    ['0.5.1', false],
    ['0.5.9', false],
    ['0.6.0', true],
    ['0.6.0-rc.1', true],
    ['0.6.1', true],
    ['0.10.0', true],
    ['1.0.0', true],
    ['dev', false],
    ['0.0.0', false],
  ])('web build %s: %s', async (v, want) => {
    const w = await load(v);
    expect(w.windowsInstallerPublished()).toBe(want);
  });

  it('is always true inside the Windows app', async () => {
    const w = await load('dev');
    vi.stubGlobal('window', { __TAURI_INTERNALS__: {} });
    expect(w.isWindowsApp()).toBe(true);
    expect(w.windowsInstallerPublished()).toBe(true);
  });

  it('api.ts re-exports the same values (S0: no import changes elsewhere)', async () => {
    const w = await import('./windows');
    const src = await import('node:fs').then((fs) => fs.readFileSync(new URL('../app/api.ts', import.meta.url), 'utf8'));
    expect(src).toMatch(/export \{[^}]*INSTALLER_URL[^}]*\} from '\.\.\/platform\/windows'/);
    expect(w.ISSUES_URL).toBe(`${w.REPO_URL}/issues`);
  });
});
