// update-rehearsal (W4a) and update-proof (W4b), stories v0.6 and D-54.
// release.yml runs one phase per step:
//   VL_PHASE=seed      fresh install: 50 answers through the UI, then the events count and the Progress text are saved
//   VL_PHASE=negative  the served latest.json carries another file's signature: "Update" must fail, nothing changes
//   VL_PHASE=positive  the right update: the app relaunches as VL_TO, with the same 50 answers and Progress text
// VL_FROM and VL_TO are the versions before and after.
import { expect, test } from '@playwright/test';
import { UPDATE, aboutVersion, attach, checkForUpdates, eventCount, loadState, progressText, saveState, seedFifty, startApp, stopApp, waitCdp } from './app';

const phase = process.env.VL_PHASE;
const from = process.env.VL_FROM ?? '';
const to = process.env.VL_TO ?? '';

test.skip(!phase, 'VL_PHASE is not set');

test('seed 50 answers and record the count and Progress', async () => {
  test.skip(phase !== 'seed');
  const { page } = await attach();
  expect(await aboutVersion(page)).toBe(from);
  await seedFifty(page);
  const events = await eventCount(page);
  expect(events).toBe(50);
  saveState({ version: from, events, progress: await progressText(page) });
});

test('negative control: a wrong signature ends in "The update did not finish"', async () => {
  test.skip(phase !== 'negative');
  const before = loadState();
  const { page } = await attach();
  expect(await checkForUpdates(page)).toBe(UPDATE.readyVersion(to));
  await page.getByRole('button', { name: UPDATE.install, exact: true }).click();
  await expect(page.getByText(UPDATE.failed)).toBeVisible({ timeout: 120_000 });
  expect(await aboutVersion(page)).toBe(from);
  expect(await eventCount(page)).toBe(before.events);
  expect(await progressText(page)).toBe(before.progress);
});

test('the update: About shows the new version, the same 50 answers and Progress', async () => {
  test.skip(phase !== 'positive');
  const before = loadState();
  {
    const { page } = await attach();
    expect(await checkForUpdates(page)).toBe(UPDATE.readyVersion(to));
    await page.getByRole('button', { name: UPDATE.install, exact: true }).click();
  }
  // installUpdate(): the app closes, NSIS installs (passive, per user) and the app relaunches by itself
  const deadline = Date.now() + 180_000;
  while (Date.now() < deadline && (await waitCdp(1_000))) await new Promise((r) => setTimeout(r, 1_000));
  if (!(await waitCdp(180_000))) {
    // the relaunch did not carry the CDP port: start the app ourselves; the version checks below still decide
    console.log('::warning::the relaunched app did not open the CDP port; started again by the test');
    stopApp();
    await startApp();
  }
  const { page } = await attach();
  expect(await aboutVersion(page)).toBe(to);
  expect(await eventCount(page)).toBe(before.events);
  expect(await progressText(page)).toBe(before.progress);
});
