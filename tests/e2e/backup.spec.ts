// Journey 3 (TEST-PLAN): backup. Save a copy from Settings, delete all progress, restore the copy from Welcome.
import { readFile } from 'node:fs/promises';
import { expect, test } from '@playwright/test';
import { CHECK_SIZE, firstRun, hint, planOf, startFirstStep, tab, watchErrors, watchHosts } from './flows';

test('backup: export, clear, import @smoke', async ({ page, context }, info) => {
  const hosts = watchHosts(context);
  const noErrors = watchErrors(page);
  await firstRun(page);

  // one step done, so the plan holds a done step, an open one and the closed ones
  await startFirstStep(page);
  const go = page.getByRole('button', { name: /^(Next|Finish)$/ });
  while (!(await page.getByRole('button', { name: 'Back to today' }).isVisible())) {
    await page.getByRole('button', { name: 'VERO', exact: true }).click();
    const last = (await go.textContent()) === 'Finish';
    await go.click();
    if (last) await expect(page.getByRole('button', { name: 'Back to today' })).toBeVisible();
  }
  await page.getByRole('button', { name: 'Back to today' }).click();
  const before = await planOf(page);
  expect(before.length).toBeGreaterThan(2);

  // export
  await tab(page, 'Settings');
  await expect(page).toHaveURL(/#\/settings$/);
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Save a copy' }).first().click()]);
  const file = info.outputPath(download.suggestedFilename());
  await download.saveAs(file);
  expect(download.suggestedFilename()).toMatch(/\.json$/);
  await expect(page.getByText(`Saved as ${download.suggestedFilename()} in your downloads (on a phone: the Files or Downloads app).`, { exact: false })).toBeVisible();
  const copy = JSON.parse(await readFile(file, 'utf8')) as unknown;
  expect(copy).toBeTruthy();
  expect(JSON.stringify(copy).length).toBeGreaterThan(1000);

  // clear: the reset needs the word RESET
  await page.getByRole('button', { name: 'Delete all progress' }).click();
  const sheet = page.getByRole('dialog', { name: 'Delete all progress?' });
  await expect(sheet).toBeVisible();
  const confirm = sheet.getByRole('button', { name: 'Delete everything' });
  await expect(confirm).toBeDisabled();
  await sheet.getByLabel('To delete everything, type RESET.').fill('RESET');
  await confirm.click();
  await expect(page).toHaveURL(/#\/welcome$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Via Libera' })).toBeVisible();

  // nothing is left: Today sends a fresh profile back to Welcome
  await page.goto('./#/today');
  await expect(page).toHaveURL(/#\/welcome$/);

  // import from Welcome
  await page.getByTestId('restore-file').setInputFiles(file);
  const restore = page.getByRole('dialog', { name: 'Restore from a copy' });
  await expect(restore).toBeVisible();
  const summary = restore.getByText(/^This copy holds (\d+) answers\./);
  await expect(summary).toBeVisible();
  const answers = Number((await summary.textContent())?.match(/holds (\d+) answers/)?.[1]);
  expect(answers).toBeGreaterThanOrEqual(CHECK_SIZE);
  await expect(restore.getByText('It is added to this device. Nothing here is replaced.')).toBeVisible();
  await restore.getByRole('button', { name: 'Restore' }).click();

  await expect(page).toHaveURL(/#\/today$/);
  // the learner is told, on screen and in the live region
  await expect(page.getByText(`Restored: ${answers} answers.`).first()).toBeVisible();
  await expect(page.getByTestId('live-region')).toHaveText(`Restored: ${answers} answers.`);
  // US-03, D-40: the same greeting and the same steps as before the copy was saved, also after a reload
  expect(await planOf(page)).toEqual(before);
  await page.reload();
  expect(await planOf(page)).toEqual(before);
  await expect(page.getByText(`Restored: ${answers} answers.`)).toHaveCount(0);
  // the copy carried the settings too: the tour was already done
  await expect(hint(page)).toHaveCount(0);

  // the progress is back: the check counts as done
  await tab(page, 'Progress');
  await expect(page.getByText('Next: finish the knowledge check, or answer at least 25 of its statements.')).toHaveCount(0);

  hosts.check();
  noErrors();
});
