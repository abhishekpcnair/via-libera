// The Windows-facing facts of the app (S0 seam, stories v0.6 section 3): links, the Tauri test, the build version
// and how links leave the app. Moved unchanged out of src/app/api.ts, which re-exports them; only Track W edits this
// file from v0.6 on.

/** The public repo: source, issues (contact and takedown requests) and releases. */
export const REPO_URL = 'https://github.com/abhishekpcnair/via-libera';
export const ISSUES_URL = `${REPO_URL}/issues`;
/**
 * The Windows installer itself: the stable copy `ViaLibera-setup.exe` that `publish` uploads to every Windows
 * Release (W1, W5, D-54). GitHub redirects `releases/latest/download/<name>` to the latest published Release's asset.
 */
export const INSTALLER_URL = `${REPO_URL}/releases/latest/download/ViaLibera-setup.exe`;

/** True inside the Windows app (Tauri); false in the browser. */
export function isWindowsApp(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

/** This build's version: CI sets VITE_APP_VERSION from the tag, vite.config.ts falls back to package.json. */
export const APP_VERSION = String(import.meta.env.VITE_APP_VERSION ?? 'dev');

/** True for a version from 0.6.0 on, the first one with a Windows installer on GitHub Releases. */
export function isWindowsRelease(version: string): boolean {
  const m = /^(\d+)\.(\d+)\./.exec(version);
  return !!m && (Number(m[1]) > 0 || Number(m[2]) >= 6);
}

/**
 * True when a Windows installer is on GitHub Releases: from v0.6.0 (release.yml builds Windows only from that tag), and
 * always inside the Windows app itself. Until then the web build leaves out the download steps and the sentences
 * about the Windows app (Help, About, Privacy, Licences), so the page never offers a file that does not exist.
 */
export function windowsInstallerPublished(): boolean {
  if (isWindowsApp()) return true;
  return isWindowsRelease(APP_VERSION);
}

/** Open a link outside the app: the system browser in the Windows app, a new tab on the web. */
export async function openExternal(url: string): Promise<void> {
  if (isWindowsApp()) {
    const { openUrl } = await import('@tauri-apps/plugin-opener');
    await openUrl(url);
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}
