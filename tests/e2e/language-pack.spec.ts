// DEF-43: on a first run the help pack of the picked language can arrive long after the learner has left Welcome
// (the live site over a slow network). Saving the language already opens Setup; the late pack must never send the
// learner back to Setup, or to Today once the check has begun. The pack is held here until the learner has moved on.
import { expect, test, type Page } from '@playwright/test';
import { CHECK_SIZE, NET_WAIT, setup, watchErrors, welcome } from './flows';

const PACK = /\/content\/lang\/(en|it)\/(why|meaning|gloss|notes|traps)\.json(\?|$)/;

/** Hold every help-pack request until release() is called. */
async function holdPack(page: Page) {
  let open!: () => void;
  const gate = new Promise<void>((r) => (open = r));
  let held = 0;
  let finished = 0;
  page.on('requestfinished', (r) => {
    if (PACK.test(r.url())) finished++;
  });
  await page.route(PACK, async (route) => {
    held++;
    await gate;
    await route.continue();
  });
  return {
    held: () => held,
    /** Let the pack through and wait until the app has had it. */
    release: async () => {
      expect(held, 'the help pack was asked for while held').toBeGreaterThan(0);
      open();
      await expect.poll(() => finished, { timeout: 60_000 }).toBe(held);
      // the facade's await and the screen's continuation run after the last response
      await page.waitForTimeout(500);
    },
  };
}

const count = (page: Page, n: number) => page.getByText(`${n} of ${CHECK_SIZE}`, { exact: true }).first();

test('a late language pack keeps the learner in the check intro @smoke', async ({ page }) => {
  const noErrors = watchErrors(page);
  const pack = await holdPack(page);
  await welcome(page, 'en');
  await setup(page);
  await expect(page.getByText('60 statements, about 15 to 25 minutes. You can pause.')).toBeVisible();

  await pack.release();
  await expect(page).toHaveURL(/#\/check$/);
  await expect(page.getByText('60 statements, about 15 to 25 minutes. You can pause.')).toBeVisible();

  // and the check still works
  const begin = page.getByRole('button', { name: 'Begin' });
  await expect(begin).toBeEnabled({ timeout: NET_WAIT.begin });
  await begin.click();
  await expect(count(page, 1)).toBeAttached();
  noErrors();
});

test('a late language pack keeps the learner in a check that has begun @smoke', async ({ page }) => {
  const noErrors = watchErrors(page);
  const pack = await holdPack(page);
  await welcome(page, 'en');
  await setup(page);
  const begin = page.getByRole('button', { name: 'Begin' });
  await expect(begin).toBeEnabled({ timeout: NET_WAIT.begin });
  await begin.click();
  await expect(count(page, 1)).toBeAttached();
  await page.getByRole('button', { name: 'VERO', exact: true }).click();
  await expect(count(page, 2)).toBeAttached();

  await pack.release();
  await expect(page).toHaveURL(/#\/check$/);
  await expect(count(page, 2)).toBeAttached();
  await page.getByRole('button', { name: 'FALSO', exact: true }).click();
  await expect(count(page, 3)).toBeAttached();
  noErrors();
});

test('a late language pack leaves a learner who came Back to Welcome on Welcome (DEF-43, D-73) @smoke', async ({ page }) => {
  const noErrors = watchErrors(page);
  const pack = await holdPack(page);
  await welcome(page, 'en');
  // asserted first with a short wait: a missing Back link fails here in 10 s, not at the 420 s test timeout (m-30)
  const back = page.getByRole('link', { name: 'Back', exact: true });
  await expect(back).toBeVisible({ timeout: 10_000 });
  await back.click();
  await expect(page).toHaveURL(/#\/welcome$/);

  await pack.release();
  await expect(page).toHaveURL(/#\/welcome$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Via Libera' })).toBeVisible();
  noErrors();
});
