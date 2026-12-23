// Journey 5 (TEST-PLAN): offline. A fresh profile loads the app once with its service worker allowed, waits until the
// app is ready to work without internet, goes offline, reloads and finishes a practice block. The network log holds
// only the app's own origin (D-27).
import { expect, test } from '@playwright/test';
import { NET_WAIT, finishBlock, firstRun, planOf, startFirstStep, watchErrors, watchHosts } from './flows';

// this journey needs the service worker the other journeys block
test.use({ serviceWorkers: 'allow' });

test('offline: load once, go offline, reload, practise @smoke', async ({ page, context }) => {
  const hosts = watchHosts(context);
  const noErrors = watchErrors(page);
  await firstRun(page);

  // the web build registers its service worker (TECH-DESIGN-FE: main.tsx, web only)
  const registered = await page.evaluate(async () => (await navigator.serviceWorker.getRegistrations()).length);
  expect(registered, 'no service worker is registered: the web app cannot work offline').toBeGreaterThan(0);
  // ready: the worker controls the page (its precache is complete), and Today no longer says it is getting ready
  await expect
    .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null), { timeout: NET_WAIT.worker, message: 'a service worker controls the page' })
    .toBe(true);
  await expect(page.getByText('Getting ready to work without internet…')).toHaveCount(0);
  const before = await planOf(page);

  await context.setOffline(true);
  await page.reload();
  await expect(page).toHaveURL(/#\/today$/);
  expect(await planOf(page)).toEqual(before);

  await startFirstStep(page);
  await finishBlock(page);
  await page.getByRole('button', { name: 'Back to today' }).click();
  await expect(page).toHaveURL(/#\/today$/);
  const after = await planOf(page);
  expect(after, 'the finished step shows as done').not.toEqual(before);

  // and the figures are there: every figure on the page loaded from the cache
  const broken = await page.evaluate(() => Array.from(document.images).filter((i) => i.complete && i.naturalWidth === 0).map((i) => i.src));
  expect(broken).toEqual([]);

  await context.setOffline(false);
  hosts.check();
  noErrors();
});
