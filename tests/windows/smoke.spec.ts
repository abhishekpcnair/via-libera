// windows-smoke (stories v0.6 W2): the installed app on the Windows runner, over CDP.
// release.yml runs each test as its own step (--grep on the W2 acceptance number), in this order; the app and its
// profile carry over from one step to the next. Steps 1 to 3 (install, manifest, bootstrapper) are PowerShell.
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { finishBlock, planOf, tab, tour } from '../e2e/flows';
import {
  APP_ORIGIN,
  IPC_ORIGIN,
  OUT,
  UPDATE,
  appExe,
  attach,
  checkEndedAt,
  checkForUpdates,
  eventCount,
  loggedRequests,
  ps,
  startApp,
  startPractice,
  stopApp,
  welcomeEn,
} from './app';

test('W2.4 journey 1 short: language, check ended at 25, Result, Today, one practice block', async () => {
  const { page } = await attach();
  // the default window is 1100x680, inside the 1024x640 minimum (D-11)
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

  await page.getByRole('button', { name: /I have a saved copy/ }).click();
  ps('Dialog.ps1', '-Kind', 'open', '-Path', file);
  const restore = page.getByRole('dialog', { name: 'Restore from a copy' });
  await expect(restore).toBeVisible({ timeout: 20_000 });
  await restore.getByRole('button', { name: 'Restore' }).click();
  await expect(page).toHaveURL(/#\/today$/);
  expect(await eventCount(page)).toBe(answers);
  expect(await planOf(page)).toEqual(before);
});

test('W2.6 offline practice block: outbound blocked, the launch update check fails silently', async () => {
  stopApp();
  ps('Block-App.ps1', '-Exe', appExe());
  try {
    await startApp();
    const { page } = await attach();
    await startPractice(page);
    await finishBlock(page);
    await page.getByRole('button', { name: 'Back to today' }).click();
    // the launch check had time to fail: no notice and no error card
    await page.waitForTimeout(5_000);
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

test('W3.3 About, Check for updates: one of the two expected lines, no error card', async () => {
  const { page } = await attach();
  const line = await checkForUpdates(page);
  expect([UPDATE.offline, UPDATE.latest]).toContain(line);
  await expect(page.getByRole('alert')).toHaveCount(0);
});
