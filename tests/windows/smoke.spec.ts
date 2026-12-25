// windows-smoke (stories v0.6 W2): the installed app on the Windows runner, over CDP.
// release.yml runs each test as its own step (--grep on the W2 acceptance number), in this order; the app and its
// profile carry over from one step to the next. Steps 1 to 3 (install, manifest, bootstrapper) are PowerShell.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { finishBlock, planOf, tab, toToday, tour } from '../e2e/flows';
import {
  APP_ORIGIN,
  IPC_ORIGIN,
  OUT,
  UPDATE,
  aboutUpdateLine,
  aboutVersion,
  appExe,
  attach,
  checkEndedAt,
  checkForUpdates,
  dropPref,
  eventCount,
  loggedRequests,
  pageDay,
  prefValue,
  ps,
  startApp,
  startPractice,
  stopApp,
  welcomeEn,
} from './app';

test('W2.4 journey 1 short: language, check ended at 25, Result, Today, one practice block', async () => {
  const { page } = await attach();
  // the window is at least the 1024x640 minimum (D-11); the 1100x680 start size is checked in tauri-conf.test.ts
  const size = await page.evaluate(() => ({ w: window.outerWidth, h: window.outerHeight }));
  expect(size.w).toBeGreaterThanOrEqual(1024);
  expect(size.h).toBeGreaterThanOrEqual(640);
  await welcomeEn(page);
  await checkEndedAt(page, 25);
  await page.getByRole('button', { name: "See today's plan" }).click();
  await expect(page).toHaveURL(/#\/today$/);
  await tour(page);
  await startPractice(page);
  await finishBlock(page);
  await page.getByRole('button', { name: 'Back to today' }).click();
  await expect(page).toHaveURL(/#\/today$/);
});

test('W2.5 journey 3: save a copy, reset, restore through the native dialogs', async () => {
  const { page } = await attach();
  await tab(page, 'Today');
  const before = await planOf(page);
  const answers = await eventCount(page);
  const file = join(OUT, `copy-${Date.now()}.json`);

  await tab(page, 'Settings');
  await page.getByRole('button', { name: 'Save a copy' }).first().click();
  ps('Dialog.ps1', '-Kind', 'save', '-Path', file);
  await expect(page.getByText(/^Saved as .+\.json\. To bring it back/)).toBeVisible({ timeout: 20_000 });

  await page.getByRole('button', { name: 'Delete all progress' }).click();
  const sheet = page.getByRole('dialog', { name: 'Delete all progress?' });
  await sheet.getByLabel('To delete everything, type RESET.').fill('RESET');
  await sheet.getByRole('button', { name: 'Delete everything' }).click();
  await expect(page).toHaveURL(/#\/welcome$/);

  await page.getByRole('button', { name: 'I have used Via Libera before and saved a copy', exact: true }).click();
  ps('Dialog.ps1', '-Kind', 'open', '-Path', file);
  const restore = page.getByRole('dialog', { name: 'Restore from a copy' });
  await expect(restore).toBeVisible({ timeout: 20_000 });
  await restore.getByRole('button', { name: 'Restore' }).click();
  await expect(page).toHaveURL(/#\/today$/);
  expect(await eventCount(page)).toBe(answers);
  expect(await planOf(page)).toEqual(before);
});

test('W2.6 offline practice block: outbound blocked, the launch update check runs and fails silently', async () => {
  stopApp();
  ps('Block-App.ps1', '-Exe', appExe());
  try {
    await startApp();
    const { page } = await attach();
    // W2.4 already checked today, so this start would make no check (once a day): forget that day, then load the
    // app again so its launch check runs here, with the firewall rule on (w5-r2-qa M1)
    await dropPref(page, 'updateCheckedOn');
    expect(await prefValue(page, 'updateCheckedOn')).toBeUndefined();
    await page.reload({ waitUntil: 'load' });
    const today = await pageDay(page);
    await expect.poll(() => prefValue(page, 'updateCheckedOn'), { timeout: 60_000 }).toBe(today);
    // the check ran and failed: About says so in its line, with "Check for updates" and no error card
    await aboutVersion(page);
    await expect.poll(async () => (await aboutUpdateLine(page)).line, { timeout: 120_000 }).toBe(UPDATE.offline);
    expect((await aboutUpdateLine(page)).button).toBe('check');
    await expect(page.getByRole('alert')).toHaveCount(0);
    // a practice block offline; then Today: no notice and no error card
    await startPractice(page);
    await finishBlock(page);
    await page.getByRole('button', { name: 'Back to today' }).click();
    await expect(page.getByText(UPDATE.ready)).toHaveCount(0);
    await expect(page.getByText(UPDATE.failed)).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveCount(0);
  } finally {
    ps('Block-App.ps1', '-Exe', appExe(), '-Remove');
  }
});

test('W2.7 allowed hosts: the WebView reached only the app origin and Tauri IPC (D-27)', async () => {
  const urls = loggedRequests();
  expect(urls.length, 'the request log is empty: the watcher was not attached').toBeGreaterThan(0);
  const outside = urls.filter((u) => !/^(data|blob):/.test(u) && ![APP_ORIGIN, IPC_ORIGIN].includes(new URL(u).origin));
  expect(outside).toEqual([]);
});

test('W2.8 window title and single instance (D-21)', async () => {
  await startApp();
  ps('Assert-Window.ps1', '-Exe', appExe(), '-Title', 'Via Libera');
});

test('W2.9 frozen origin from 0.6.0 (D-25)', async () => {
  const { page } = await attach();
  expect(new URL(page.url()).origin).toBe('http://tauri.localhost');
  expect(await page.evaluate(() => location.origin)).toBe('http://tauri.localhost');
});

test('W3.3 About, Check for updates: the line the real endpoint allows, no error card', async () => {
  // release.yml asks the endpoint first (w5-r2-qa M11): 200 when a published release carries latest.json, else 404
  const status = process.env.VL_ENDPOINT_STATUS ?? '';
  const { page } = await attach();
  const line = await checkForUpdates(page);
  await expect(page.getByRole('alert')).toHaveCount(0);
  const summary = process.env.GITHUB_STEP_SUMMARY;
  const note = (s: string) => summary && appendFileSync(summary, `${s}\n`);
  if (status === '200') {
    // this build is the newest published version or newer: the real endpoint, its redirect and the pubkey all work
    expect(line).toBe(UPDATE.latest);
    note(`| W3.3 | endpoint 200 | ${line} |`);
  } else {
    // no published release with latest.json yet (the rc, and v0.6.0 before publish): only "Could not check" is possible
    expect(line).toBe(UPDATE.offline);
    note(`| W3.3 | endpoint ${status || 'not asked'} | ${line} (real endpoint not testable before the first release) |`);
  }
});

// D-08's fallback for journey 3 (w5-r3-qa M14): the data survives a silent uninstall and a reinstall. release.yml runs
// the record step, the uninstall, the install and the compare step in that order, after the W2.5 runs.
const REINSTALL = join(OUT, 'reinstall.json');

test('D-08 reinstall: record the answers and the plan before the uninstall', async () => {
  const { page } = await attach();
  // a W2.5 run that failed after "Delete all progress" leaves the app on Welcome: give it answers again first
  if ((await eventCount(page)) === 0) {
    await welcomeEn(page);
    await checkEndedAt(page, 25);
    await toToday(page);
    await tour(page);
  }
  await tab(page, 'Today');
  const rec = { events: await eventCount(page), plan: await planOf(page) };
  expect(rec.events).toBeGreaterThan(0);
  writeFileSync(REINSTALL, JSON.stringify(rec));
  stopApp();
});

test('D-08 reinstall: the same answers and plan after the uninstall and the install', async () => {
  const rec = JSON.parse(readFileSync(REINSTALL, 'utf8')) as { events: number; plan: string[] };
  const { page } = await attach();
  await tab(page, 'Today');
  expect(await eventCount(page)).toBe(rec.events);
  expect(await planOf(page)).toEqual(rec.plan);
  const summary = process.env.GITHUB_STEP_SUMMARY;
  if (summary) appendFileSync(summary, `| D-08 reinstall | ${rec.events} answers kept, plan equal |\n`);
});
