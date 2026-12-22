// Journey 2 (TEST-PLAN, practice part): a practice block with wrong answers. The verdict names the right answer, "Why?" is open with an
// explanation, focus goes to Next, and the mistakes show up on the Mistakes tab.
import { expect, test } from '@playwright/test';
import { EN, answerUntilWrong, firstRun, next, startFirstStep, tab, watchErrors } from './flows';

test('practice with wrong answers shows the verdict and Why @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  await firstRun(page);
  await startFirstStep(page);

  let withWhy = 0;
  let wrong = 0;
  while (withWhy < 2) {
    expect(await answerUntilWrong(page, EN), 'the block ended before two wrong answers with a Why').toBe(true);
    wrong++;
    await expect(page.locator('main').getByText(EN.wrong)).toBeVisible();
    // VERO stays pressed and the answers are locked
    const vero = page.getByRole('button', { name: 'VERO', exact: true });
    await expect(vero).toHaveAttribute('aria-pressed', 'true');
    await expect(vero).toBeDisabled();
    // focus goes to Next, so Enter moves on
    await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeFocused();
    const why = page.locator('details').filter({ has: page.locator('summary', { hasText: 'Why?' }) });
    if ((await why.count()) > 0) {
      // a wrong answer opens Why at once
      await expect(why).toHaveAttribute('open', '');
      await expect(why.locator('p').first()).not.toBeEmpty();
      await expect(page.locator('main').getByText('Explanation written for this app. The official answer is above.')).toHaveCount(1);
      withWhy++;
    } else {
      await expect(page.getByText('No explanation yet.')).toBeVisible();
    }
    await next(page, EN);
  }

  // stop for now: the answers are kept
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Stop for now' }).click();
  await expect(page).toHaveURL(/#\/today$/);

  await tab(page, 'Mistakes');
  await expect(page).toHaveURL(/#\/mistakes$/);
  await expect(page.getByText('No mistakes yet. They appear here after your first practice.')).toHaveCount(0);
  const toReview = page.getByText(/^\d+ (to review today|mistakes?)$/).first();
  await expect(toReview).toBeVisible();
  const n = Number((await toReview.textContent())?.match(/^\d+/)?.[0]);
  expect(n).toBeGreaterThanOrEqual(1);
  expect(wrong).toBeGreaterThanOrEqual(2);

  noErrors();
});
