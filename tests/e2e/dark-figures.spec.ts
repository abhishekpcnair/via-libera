// Wave 3 review round 2 blockers, in the Dark theme: every figure sits on a fixed light ground (frame, image and the
// lightbox), so black outlines and the A/B/C letters beside panels keep their contrast (UI-SPEC 11). About says only
// what is true today, the Words list marks app-written text, and the session end card and the mock confirm carry the
// road strip (UI-SPEC 1).
import { expect, test, type Page } from '@playwright/test';
import { CHECK_SIZE, EN, answerUntilWrong, finishBlock, result, setup, startFirstStep, tab, toToday, tour, watchErrors, welcome } from './flows';

const FIG_GROUND = 'rgb(252, 250, 246)';
const bg = (page: Page, selector: string) => page.locator(selector).first().evaluate((el) => getComputedStyle(el).backgroundColor);

/** The road strip is the element just before <main>, outside the app shell (Check intro, session end, mock confirm). */
const hasStrip = (page: Page) =>
  page.locator('main').evaluate((m) => {
    const p = m.previousElementSibling;
    return !!p && p.getAttribute('aria-hidden') === 'true' && p.getBoundingClientRect().height > 0;
  });

test('dark theme: figures on a light ground, honest About, marked words, road strip @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  await page.emulateMedia({ colorScheme: 'dark' });
  await welcome(page, 'en');
  await setup(page);
  await page.getByRole('button', { name: 'Begin' }).click();

  // the page is dark: the panel colour is not the figure ground
  const panel = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--panel').trim());
  expect(panel.toLowerCase()).toBe('#252d34');

  let checked = false;
  const choices = ['VERO', 'FALSO', "I don't know"] as const;
  for (let i = 0; i < CHECK_SIZE; i++) {
    await expect(page.getByText(`${i + 1} of ${CHECK_SIZE}`, { exact: true }).first()).toBeAttached();
    if (!checked && (await page.locator('main figure img').count())) {
      checked = true;
      expect(await bg(page, 'main figure img')).toBe(FIG_GROUND);
      const frame = page.getByRole('button', { name: 'Enlarge the figure' });
      expect(await frame.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(FIG_GROUND);
      await frame.click();
      await expect(page.locator('dialog[open] img')).toBeVisible();
      expect(await bg(page, 'dialog[open] img')).toBe(FIG_GROUND);
      await page.keyboard.press('Escape');
      await expect(page.locator('dialog[open]')).toHaveCount(0);
    }
    await page.getByRole('button', { name: choices[i % 3], exact: true }).click();
  }
  expect(checked, 'the check showed no figure').toBe(true);
  await result(page);
  await toToday(page);
  await tour(page);

  // About: no unverified claim about the 2024 list or about checked figures
  await page.goto('./#/about');
  const main = page.locator('main');
  await expect(main.getByText(/The figures are original drawings made for this app\.$/)).toBeVisible();
  await expect(main).not.toContainText('checked against every statement');
  await expect(main).not.toContainText('When we last checked it was not yet in use');

  // keep a word in practice; the Words list marks the app's meaning, or says there is none yet
  await page.goto('./#/today');
  await startFirstStep(page);
  expect(await answerUntilWrong(page, EN)).toBe(true);
  await page.locator('main p[lang=it] [role=button]').last().click();
  await page.getByRole('button', { name: 'Add to my words' }).click();
  await page.keyboard.press('Escape');
  await expect(page.locator('dialog[open]')).toHaveCount(0);
  await page.getByRole('button', { name: /^(Next|Finish)$/ }).click();
  await finishBlock(page);
  expect(await hasStrip(page), 'road strip above the practice end card').toBe(true);
  await page.getByRole('button', { name: 'Back to today' }).click();

  await tab(page, 'Mistakes');
  await page.getByRole('link', { name: 'Words', exact: true }).click();
  await expect(page).toHaveURL(/#\/mistakes\/words$/);
  const row = page.getByRole('list', { name: "Words I don't know" }).getByRole('listitem').first();
  await expect(row).toBeVisible();
  if (await row.getByText('Meaning', { exact: true }).count()) await expect(page.getByText('Meanings written for this app.')).toBeVisible();
  else await expect(row.getByText('No explanation yet.')).toBeVisible();

  // the mock confirm card has the road strip too
  await page.goto('./#/mock');
  await expect(page.getByRole('button', { name: 'Start the mock' })).toBeVisible();
  expect(await hasStrip(page), 'road strip above the mock confirm').toBe(true);
  noErrors();
});
