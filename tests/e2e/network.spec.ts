// Network log of a full journey (PLAN v0.5, D-27): with the service worker on, a fresh profile goes through the
// first run, a practice block, a mock handed in, every tab, Settings, Help, About, Licences and Privacy, and the
// language switch. Every request in the log is to the app's own origin: zero third-party requests.
import { expect, test } from '@playwright/test';
import { finishBlock, firstRun, startFirstStep, tab, watchErrors, watchHosts } from './flows';

test.use({ serviceWorkers: 'allow' });

test('a full journey makes no third-party request @smoke', async ({ page, context }) => {
  const hosts = watchHosts(context);
  const noErrors = watchErrors(page);
  await firstRun(page);

  await startFirstStep(page);
  await finishBlock(page);
  await page.getByRole('button', { name: 'Back to today' }).click();
  await expect(page).toHaveURL(/#\/today$/);

  // a mock, handed in after one answer
  await tab(page, 'Practice');
  await page.getByRole('button', { name: 'Go to the mock' }).click();
  await page.getByRole('button', { name: 'Start the mock' }).click();
  await page.getByRole('button', { name: 'VERO', exact: true }).click();
  await page.getByRole('button', { name: 'Hand in', exact: true }).click();
  await page.getByRole('dialog', { name: 'Hand in the mock?' }).getByRole('button', { name: 'Hand in', exact: true }).click();
  await expect(page).toHaveURL(/#\/debrief$/);

  for (const name of ['Mistakes', 'Progress', 'Today']) {
    await tab(page, name);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }

  // Settings and the pages behind it
  await tab(page, 'Settings');
  await page.getByRole('link', { name: 'Help', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Help' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Use it like an app, on a phone or a computer' })).toBeVisible();
  // before 0.6.0 no installer to offer (wave 3 blockers), so no download button to an empty release page; from 0.6.0
  // (the version under test, D-28, W5) the link to the stable installer asset instead
  const soon = page.getByText('A Windows installer is coming.');
  const installer = page.locator('a[href$="/releases/latest/download/ViaLibera-setup.exe"]');
  await expect(soon.or(installer).first()).toBeVisible();
  if ((await installer.count()) === 0) await expect(page.getByRole('link', { name: 'Download the installer' })).toHaveCount(0);
  else await expect(soon).toHaveCount(0);
  await page.getByRole('link', { name: 'About Via Libera' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'About' })).toBeVisible();
  // the build carries its real version (About, error card and the prefilled GitHub report), never "dev"; an untagged
  // build (package.json 0.0.0) says so (D-50)
  await expect(page.getByText(/^(Version \d+\.\d+\.\d+(-[0-9A-Za-z.]+)?|Development build)$/)).toBeVisible();
  await expect(page.getByText('Version 0.0.0')).toHaveCount(0);
  await expect(page.getByText('Version dev')).toHaveCount(0);
  await page.getByRole('link', { name: 'All licences and libraries' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Licences' })).toBeVisible();
  await expect(page.getByText('Dexie (stores your progress in the browser): Apache License 2.0.')).toBeVisible();
  // every third-party licence text the page links to is shipped with the app
  const texts = await page.locator('a[href*="licences/"]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href));
  expect(texts).toHaveLength(6);
  for (const href of texts) {
    const res = await page.request.get(href);
    expect(res.status(), href).toBe(200);
    // a missing file would get the SPA fallback page, so check it is the licence text itself
    expect(await res.text(), href).toMatch(/^(?!<!doctype)[\s\S]*(License|LICENSE)/i);
  }
  await page.getByRole('link', { name: 'Back to About' }).click();
  await page.getByRole('link', { name: 'Privacy in full' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Privacy' })).toBeVisible();
  await expect(page.getByText(/A backup is a file you save and keep yourself/)).toBeVisible();

  // the Italian interface loads its own pack, from the same origin
  await tab(page, 'Settings');
  await page.getByRole('group', { name: 'Language' }).getByRole('radio', { name: 'Italiano' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Impostazioni' })).toBeVisible();
  await page.goto('./#/today');
  await expect(page.getByRole('heading', { level: 1, name: 'Oggi' })).toBeVisible();

  const urls = hosts.urls();
  expect(urls.some((u) => /\/content\/fig\//.test(u)) || urls.some((u) => /sw\.js$/.test(u)), 'the log holds app traffic').toBe(true);
  hosts.check();
  noErrors();
});
