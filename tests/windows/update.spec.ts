// update-rehearsal (W4a) and update-proof (W4b), stories v0.6 and D-54.
// release.yml runs one phase per step:
//   VL_PHASE=seed      fresh install: 50 answers through the UI, then the events count, the Progress text and what
//                      About shows after the launch check are saved
//   VL_PHASE=negative  the served latest.json carries another file's signature: "Update" must fail, nothing changes
//   VL_PHASE=positive  the right update: the app relaunches as VL_TO, with the same 50 answers and Progress text
// VL_FROM and VL_TO are the versions before and after.
// About is read for the state it is in, never assumed (w5-r2-qa B1, B2): after the launch check found VL_TO (the proof,
// where VL_TO is already releases/latest) or after the negative step, About shows "Update" and no "Check for updates".
import { appendFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { UPDATE, aboutUpdateLine, aboutVersion, attach, checkForUpdates, eventCount, loadState, progressText, saveState, seedFifty, startApp, stopApp, updaterProbe, waitCdp } from './app';

const phase = process.env.VL_PHASE;
const from = process.env.VL_FROM ?? '';
const to = process.env.VL_TO ?? '';

test.skip(!phase, 'VL_PHASE is not set');

const summary = (line: string) => process.env.GITHUB_STEP_SUMMARY && appendFileSync(process.env.GITHUB_STEP_SUMMARY, `${line}\n`);

test('seed 50 answers and record the count, Progress and the launch check', async () => {
  test.skip(phase !== 'seed');
  const { page } = await attach();
  // a fresh install starts on Welcome, and About is reached only after the first run (rc.7): seed first
  await seedFifty(page);
  expect(await aboutVersion(page)).toBe(from);
  const events = await eventCount(page);
  expect(events).toBe(50);
  const progress = await progressText(page);
  // what the launch check of this fresh install reached, before anything is pressed: '' (none yet), "Could not
  // check" (no latest.json served), or "Version X is ready."
  await aboutVersion(page);
  const s = await aboutUpdateLine(page);
  const launch = `${s.button}: ${s.line || '(no line)'}`;
  saveState({ version: from, events, progress, launch });
  summary(`| Launch check after the seed | ${launch} |`);
  summary(`| Updater answer after the seed | ${await updaterProbe(page)} |`);
});

test('negative control: a wrong signature ends in "The update did not finish"', async () => {
  test.skip(phase !== 'negative');
  const before = loadState();
  const { page } = await attach();
  const offered = await checkForUpdates(page);
  if (offered !== UPDATE.readyVersion(to)) summary(`| Updater answer (negative) | ${await updaterProbe(page)} |`);
  expect(offered).toBe(UPDATE.readyVersion(to));
  await page.getByRole('button', { name: UPDATE.install, exact: true }).click();
  await expect(page.getByText(UPDATE.failed)).toBeVisible({ timeout: 120_000 });
  expect(await aboutVersion(page)).toBe(from);
  expect(await eventCount(page)).toBe(before.events);
  expect(await progressText(page)).toBe(before.progress);
});

test('the update: About shows the new version, the same 50 answers and Progress', async () => {
  test.skip(phase !== 'positive');
  const before = loadState();
  // a fresh start, as a learner's next launch: the update found today (by the launch check, or before the negative
  // step) is offered again from updateFound, and "Update" asks the endpoint for it now
  stopApp();
  await startApp();
  {
    const { page } = await attach();
    const line = await checkForUpdates(page);
    summary(`| About before "Update" | ${line} (seed: ${before.launch ?? 'not recorded'}) |`);
    if (line !== UPDATE.readyVersion(to)) summary(`| Updater answer (positive) | ${await updaterProbe(page)} |`);
    expect(line).toBe(UPDATE.readyVersion(to));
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
