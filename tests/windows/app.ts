// The installed Windows app, driven over CDP (D-08, stories v0.6 W2 and W4).
// The app is started with WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS=--remote-debugging-port=9222; Playwright attaches with
// connectOverCDP. The journeys reuse tests/e2e/flows.ts read-only. Every step runs as its own Playwright invocation
// (one job step each), so the app and its profile carry over from one step to the next.
import { execFileSync, spawn } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, expect, type Browser, type Page } from '@playwright/test';
import { CHECK_SIZE, setup, tab, toToday, tour, verdict } from '../e2e/flows';
import { updateOffered } from './about';

const HERE = dirname(fileURLToPath(import.meta.url));

export const CDP_PORT = 9222;
export const CDP = `http://127.0.0.1:${CDP_PORT}`;
/** D-25: the WebView origin is frozen from 0.6.0. VL_APP_ORIGIN only for a local dry run of the helpers on the web build. */
export const APP_ORIGIN = process.env.VL_APP_ORIGIN ?? 'http://tauri.localhost';
/** Tauri IPC from the WebView (custom protocol, never the network). */
export const IPC_ORIGIN = 'http://ipc.localhost';

/** The installed exe; Install-App.ps1 / Assert-Install.ps1 export VL_APP_EXE. */
export function appExe(): string {
  const exe = process.env.VL_APP_EXE ?? join(process.env.LOCALAPPDATA ?? '', 'Via Libera', 'via-libera.exe');
  if (!existsSync(exe)) throw new Error(`app exe not found: ${exe}`);
  return exe;
}

export const OUT = resolve(process.env.VL_OUT ?? 'test-results/windows');
mkdirSync(OUT, { recursive: true });
const REQUESTS = join(OUT, 'requests.txt');

/** Run a PowerShell helper from tests/windows/ps; throws when it exits non-zero. */
export function ps(script: string, ...args: string[]): string {
  const file = resolve(HERE, 'ps', script);
  return execFileSync('pwsh', ['-NoProfile', '-NonInteractive', '-File', file, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] });
}

async function cdpUp(): Promise<boolean> {
  try {
    const r = await fetch(`${CDP}/json/version`);
    return r.ok;
  } catch {
    return false;
  }
}

/** Wait until the CDP port answers; false after `ms`. */
export async function waitCdp(ms: number): Promise<boolean> {
  const end = Date.now() + ms;
  while (Date.now() < end) {
    if (await cdpUp()) return true;
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

/** What the machine shows when the CDP port does not open: processes, the port, recent Application log errors. */
function launchDiagnostics(exit: string): string {
  const cmd = [
    "'--- processes'",
    "Get-Process via-libera, msedgewebview2 -ErrorAction SilentlyContinue | Format-Table Id, ProcessName, SessionId, StartTime -AutoSize | Out-String -Width 200",
    "'--- port " + CDP_PORT + "'",
    "netstat -ano | Select-String ':" + CDP_PORT + " '",
    "'--- session'",
    "[Environment]::UserInteractive; (Get-Process -Id $PID).SessionId",
    "'--- WebView2 policies'",
    "foreach ($k in 'HKLM:\\Software\\Policies\\Microsoft\\Edge\\WebView2','HKCU:\\Software\\Policies\\Microsoft\\Edge\\WebView2','HKLM:\\Software\\Policies\\Microsoft\\Edge') { if (Test-Path $k) { Get-ChildItem $k -Recurse -ErrorAction SilentlyContinue | ForEach-Object { $_.Name; Get-ItemProperty $_.PSPath | Format-List | Out-String } ; Get-ItemProperty $k | Format-List | Out-String } else { \"$k missing\" } }",
    "'--- WebView2 runtime (pv)'",
    "foreach ($k in 'HKLM:\\SOFTWARE\\WOW6432Node\\Microsoft\\EdgeUpdate\\Clients\\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}','HKCU:\\Software\\Microsoft\\EdgeUpdate\\Clients\\{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}') { if (Test-Path $k) { \"$k = $((Get-ItemProperty $k).pv)\" } else { \"$k missing\" } }",
    "'--- screenshot'",
    "Add-Type -AssemblyName System.Windows.Forms, System.Drawing; $b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds; $bmp = New-Object System.Drawing.Bitmap $b.Width, $b.Height; [System.Drawing.Graphics]::FromImage($bmp).CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size); $f = Join-Path '" + OUT.replace(/'/g, "''") + "' ('launch-' + (Get-Date -Format 'HHmmss') + '.png'); $bmp.Save($f); $f",
    "'--- Application log, last 10 min, errors'",
    "Get-WinEvent -FilterHashtable @{ LogName = 'Application'; Level = 1, 2; StartTime = (Get-Date).AddMinutes(-10) } -ErrorAction SilentlyContinue | Select-Object -First 15 TimeCreated, ProviderName, Message | Format-List | Out-String -Width 300",
  ].join('; ');
  let out = `child: ${exit}\n`;
  try {
    out += execFileSync('pwsh', ['-NoProfile', '-NonInteractive', '-Command', cmd], { encoding: 'utf8' });
  } catch (e) {
    out += `diagnostics failed: ${String(e)}`;
  }
  appendFileSync(join(OUT, 'launch-diagnostics.txt'), `${new Date().toISOString()}\n${out}\n`);
  return out;
}

/**
 * Start the installed app with the CDP port open, unless it is already running. A first WebView2 start on a fresh
 * runner can be slow, so one more try follows a timeout; each failure writes launch-diagnostics.txt (rc.4: no port).
 */
export async function startApp(): Promise<void> {
  if (await cdpUp()) return;
  console.log(ps('Enable-Cdp.ps1', '-Exe', appExe(), '-Port', String(CDP_PORT)).trim());
  for (let attempt = 1; attempt <= 2; attempt++) {
    let exit = 'still running';
    const child = spawn(appExe(), [], {
      detached: true,
      stdio: 'ignore',
      env: { ...process.env, WEBVIEW2_ADDITIONAL_BROWSER_ARGUMENTS: `--remote-debugging-port=${CDP_PORT}` },
    });
    child.on('exit', (code, signal) => (exit = `exited with code ${code} ${signal ?? ''}`.trim()));
    child.on('error', (e) => (exit = `spawn error ${e.message}`));
    child.unref();
    if (await waitCdp(attempt === 1 ? 90_000 : 180_000)) return;
    const diag = launchDiagnostics(exit);
    console.log(`attempt ${attempt}: the app did not open its CDP port\n${diag}`);
    stopApp();
  }
  throw new Error('the app did not open its CDP port (90 s, then 180 s); see launch-diagnostics.txt');
}

/** End the app (and its WebView2 processes with it). */
export function stopApp(): void {
  try {
    execFileSync('taskkill', ['/IM', basename(appExe()), '/F', '/T'], { stdio: 'ignore' });
  } catch {
    /* not running */
  }
}

export interface Attached {
  browser: Browser;
  page: Page;
}

/**
 * Attach to the running app's main page. Every request of the WebView is appended to requests.txt, so the
 * allowed-hosts step (W2 acceptance 7) can check the whole run. The app has already loaded before the listener is
 * on, so the page is loaded again once it is (w5-r2-qa M2): each attach, and so each start of the app, logs the full
 * boot (document, scripts, styles, fonts, content and figures). Requests made between two attaches are not logged.
 */
export async function attach(): Promise<Attached> {
  await startApp();
  const browser = await chromium.connectOverCDP(CDP);
  const context = browser.contexts()[0];
  if (!context) throw new Error('no browser context over CDP');
  let page: Page | undefined;
  for (let i = 0; i < 60 && !page; i++) {
    page = context.pages().find((p) => p.url().startsWith(APP_ORIGIN));
    if (!page) await new Promise((r) => setTimeout(r, 500));
  }
  if (!page) throw new Error(`no page on ${APP_ORIGIN}: ${context.pages().map((p) => p.url()).join(', ')}`);
  context.on('request', (r) => appendFileSync(REQUESTS, `${r.url()}\n`));
  page.on('pageerror', (e) => appendFileSync(join(OUT, 'page-errors.txt'), `${e.message}\n`));
  await page.waitForLoadState('domcontentloaded');
  await page.reload({ waitUntil: 'load' });
  appendFileSync(join(OUT, 'boots.txt'), `${new Date().toISOString()} ${page.url()}\n`);
  return { browser, page };
}

/** Every request URL logged so far in this run. */
export function loggedRequests(): string[] {
  return existsSync(REQUESTS) ? readFileSync(REQUESTS, 'utf8').split('\n').filter(Boolean) : [];
}

/** The app's start page (Welcome on a fresh profile). */
export async function home(page: Page): Promise<void> {
  await page.goto(`${APP_ORIGIN}/`);
  await expect(page.getByRole('heading', { level: 1, name: 'Via Libera' })).toBeVisible();
}

/** Welcome in English, Setup with the defaults. Lands on the check intro. */
export async function welcomeEn(page: Page): Promise<void> {
  await home(page);
  await page.getByRole('button', { name: /^English/ }).click();
  await expect(page).toHaveURL(/#\/setup$/);
  await setup(page);
}

/** Answers in the check (VERO, FALSO, "I don't know" in turn), then Pause and "See my result now" (n >= 25). */
export async function checkEndedAt(page: Page, n: number): Promise<void> {
  const begin = page.getByRole('button', { name: 'Begin' });
  await expect(begin).toBeEnabled({ timeout: 60_000 });
  await begin.click();
  const choices = ['VERO', 'FALSO', "I don't know"] as const;
  for (let i = 0; i < n; i++) {
    await expect(page.getByText(`${i + 1} of ${CHECK_SIZE}`, { exact: true }).first()).toBeAttached();
    await page.getByRole('button', { name: choices[i % 3], exact: true }).click();
    await expect(page.getByText(`${i + 2} of ${CHECK_SIZE}`, { exact: true }).first()).toBeAttached();
  }
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'See my result now' }).click();
  await expect(page).toHaveURL(/#\/result$/, { timeout: 20_000 });
}

/**
 * Start a practice block of 10 statements from the Practice tab ("Choose a topic", the topic shown first). After a check
 * ended early, Today's first step is "Finish the check" and its practice steps wait, so practice starts here.
 */
export async function startPractice(page: Page): Promise<void> {
  await tab(page, 'Practice');
  await page.getByRole('button', { name: 'Practise this topic' }).click();
  await expect(page).toHaveURL(/#\/session$/);
}

/** Number of rows in the app's `events` table, read with plain indexedDB in the page (no app code). */
export async function eventCount(page: Page): Promise<number> {
  return page.evaluate(
    () =>
      new Promise<number>((res, rej) => {
        const open = indexedDB.open('via-libera');
        open.onerror = () => rej(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const req = db.transaction('events', 'readonly').objectStore('events').count();
          req.onsuccess = () => {
            res(req.result);
            db.close();
          };
          req.onerror = () => rej(req.error);
        };
      }),
  );
}

/** Practice answers (VERO, then Next or Finish) until the events table holds `total` rows; then "Stop for now". */
export async function practiseUntil(page: Page, total: number): Promise<void> {
  const back = page.getByRole('button', { name: 'Back to today' });
  const go = page.getByRole('button', { name: /^(Next|Finish)$/ });
  for (let guard = 0; guard < 200; guard++) {
    const n = await eventCount(page);
    if (n >= total) break;
    if (!page.url().endsWith('#/session')) await startPractice(page);
    await page.getByRole('button', { name: 'VERO', exact: true }).click();
    await expect(verdict(page)).toBeVisible();
    await expect.poll(() => eventCount(page)).toBe(n + 1);
    if (n + 1 >= total) break;
    const last = (await go.textContent()) === 'Finish';
    await go.click();
    if (last) {
      await expect(back).toBeVisible();
      await back.click();
    }
  }
  if (page.url().endsWith('#/session')) {
    await page.getByRole('button', { name: 'Pause' }).click();
    await page.getByRole('button', { name: 'Stop for now' }).click();
  }
  await expect.poll(() => eventCount(page)).toBe(total);
}

/** Fresh profile to exactly 50 answers through the UI: the check ended at 25, then practice (W4). */
export async function seedFifty(page: Page): Promise<void> {
  await welcomeEn(page);
  await checkEndedAt(page, 25);
  await toToday(page);
  await tour(page);
  await practiseUntil(page, 50);
}

/** The text of Progress (topic rows, error range, goal line). */
export async function progressText(page: Page): Promise<string> {
  await tab(page, 'Progress');
  await expect(page).toHaveURL(/#\/progress$/);
  const main = page.locator('main');
  await expect(main).toBeVisible();
  await page.waitForTimeout(500);
  return (await main.innerText()).trim();
}

/** About: "Version X" as shown. */
export async function aboutVersion(page: Page): Promise<string> {
  await page.goto(`${APP_ORIGIN}/#/about`);
  const v = page.getByText(/^Version \S+$/).first();
  await expect(v).toBeVisible();
  return ((await v.textContent()) ?? '').replace(/^Version /, '').trim();
}

export { UPDATE, aboutUpdateLine, updateOffered } from './about';

/** About, then the update on offer: the line About ends in (see updateOffered: "Update" shown, or "Check for updates"). */
export async function checkForUpdates(page: Page): Promise<string> {
  await aboutVersion(page);
  return updateOffered(page);
}

/** A value of the app's settings document (kv), read with plain indexedDB in the page (no app code). */
export async function prefValue(page: Page, key: string): Promise<unknown> {
  return page.evaluate(
    (k) =>
      new Promise<unknown>((res, rej) => {
        const open = indexedDB.open('via-libera');
        open.onerror = () => rej(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const req = db.transaction('prefs', 'readonly').objectStore('prefs').get('me');
          req.onsuccess = () => {
            res(req.result ? (req.result as Record<string, unknown>)[k] : undefined);
            db.close();
          };
          req.onerror = () => rej(req.error);
        };
      }),
    key,
  );
}

/** Remove a value from the settings document with plain indexedDB (the app merges each kv write into the stored one). */
export async function dropPref(page: Page, key: string): Promise<void> {
  await page.evaluate(
    (k) =>
      new Promise<void>((res, rej) => {
        const open = indexedDB.open('via-libera');
        open.onerror = () => rej(open.error);
        open.onsuccess = () => {
          const db = open.result;
          const tx = db.transaction('prefs', 'readwrite');
          const store = tx.objectStore('prefs');
          const get = store.get('me');
          get.onsuccess = () => {
            const doc = get.result as Record<string, unknown> | undefined;
            if (doc) {
              delete doc[k];
              store.put(doc);
            }
          };
          tx.oncomplete = () => {
            db.close();
            res();
          };
          tx.onerror = () => rej(tx.error);
        };
      }),
    key,
  );
}

/** The local day (YYYY-MM-DD) in the page, as the app counts it. */
export async function pageDay(page: Page): Promise<string> {
  return page.evaluate(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
}

/** Saved state between job steps (seed, then update). */
export const STATE = join(OUT, 'state.json');
export interface Seeded {
  version: string;
  events: number;
  progress: string;
  /** What About showed after the seed, before anything was pressed: the launch check's outcome (w5-r2-qa B2). */
  launch?: string;
}
export const saveState = (s: Seeded) => writeFileSync(STATE, JSON.stringify(s, null, 2));
export const loadState = (): Seeded => JSON.parse(readFileSync(STATE, 'utf8')) as Seeded;

/**
 * The updater's own answer, asked through the plugin directly: About says only "Could not check" for any failure
 * (the reason is not shown to a learner), so a rehearsal or proof that ends there records why (rc.8: the local endpoint
 * saw no request at all).
 */
export async function updaterProbe(page: Page): Promise<string> {
  return page.evaluate(async () => {
    const t = (window as unknown as { __TAURI_INTERNALS__?: { invoke: (c: string, a?: unknown) => Promise<unknown> } }).__TAURI_INTERNALS__;
    if (!t) return 'no Tauri bridge';
    try {
      const r = (await t.invoke('plugin:updater|check', {})) as { version?: string } | null;
      return r ? `update ${r.version ?? '?'} offered` : 'no update';
    } catch (e) {
      return `error: ${String(e)}`;
    }
  });
}

