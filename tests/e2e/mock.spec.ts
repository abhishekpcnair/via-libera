// Journey 2 (TEST-PLAN, mock part; the clock is in mock-clock.spec.ts): a mock exam handed in early, then the debrief. Also the review round-3 check: the live region is empty
// on mock statement 1 (no practice verdict carried over). W9 (M-10): statement 1 takes the focus, so V answers it at once;
// the hand-in sheet says how many are answered and the time left (M-06); an early fail links back to the plan (M-02).
import { expect, test } from '@playwright/test';
import { firstRun, tab, watchErrors } from './flows';

const ANSWERED = 5;
const TOTAL = 30;

test('mock exam handed in early leads to the debrief @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  await firstRun(page);

  await tab(page, 'Practice');
  await page.getByRole('button', { name: 'Go to the mock' }).click();
  await expect(page).toHaveURL(/#\/mock$/);
  await expect(page.getByText('30 statements, 20 minutes, no help (no English, no word explanations) and no pause. You pass with 3 errors at most.')).toBeVisible();
  await page.getByRole('button', { name: 'Start the mock' }).click();

  await expect(page.getByText(`Statement 1 of ${TOTAL}`, { exact: true })).toBeVisible();
  await expect(page.getByTestId('live-region')).toHaveText('');
  await expect(page.getByText(/^Time left: /).or(page.getByRole('timer'))).toHaveCount(1);
  // M-10: the first statement has the focus, as every later one, so the V key works without a click
  const vero = page.getByRole('button', { name: 'VERO', exact: true });
  await expect(page.locator(':focus')).not.toHaveCount(0);
  await expect(vero).not.toBeFocused();
  await page.keyboard.press('v');
  await expect(vero).toHaveAttribute('aria-pressed', 'true');

  for (let i = 0; i < ANSWERED; i++) {
    await expect(page.getByText(`Statement ${i + 1} of ${TOTAL}`, { exact: true })).toBeVisible();
    await vero.click();
    // no verdict in a mock
    await expect(page.getByText(/^(Correct\.|Not right\.) /)).toHaveCount(0);
    await page.getByRole('button', { name: 'Next', exact: true }).click();
  }
  await expect(page.getByRole('button', { name: `Statement ${ANSWERED}, answered` })).toBeVisible();
  await expect(page.getByRole('button', { name: `Statement ${ANSWERED + 1}, not answered` })).toBeVisible();

  // hand in early: the sheet says how many are blank
  await page.getByRole('button', { name: 'Hand in', exact: true }).click();
  const sheet = page.getByRole('dialog', { name: 'Hand in the mock?' });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByText(`${TOTAL - ANSWERED} not answered. They count as errors.`)).toBeVisible();
  await expect(sheet.getByTestId('mock-handin-status')).toHaveText(new RegExp(`^${ANSWERED} of ${TOTAL} answered · \\d{1,2}:\\d{2} left$`));
  await sheet.getByRole('button', { name: 'Hand in', exact: true }).click();

  await expect(page).toHaveURL(/#\/debrief$/);
  const failed = page.getByText(/^Not passed: (\d+) errors\. You pass with 3 at most\.$/);
  await expect(failed).toBeVisible();
  const errors = Number((await failed.textContent())?.match(/(\d+) errors/)?.[1]);
  expect(errors).toBeGreaterThanOrEqual(TOTAL - ANSWERED);
  expect(errors).toBeLessThanOrEqual(TOTAL);
  await expect(page.getByText('To be safe, aim for about 2 errors or fewer in your mocks.')).toBeVisible();
  await expect(page.getByRole('heading', { name: `${TOTAL - ANSWERED} statements not answered: they count as errors` })).toBeVisible();
  // one topic when it stands out, else the spread line (U-05)
  await expect(page.getByText(/^(Most of your errors were in: .+|Errors across different topics)\.$/)).toBeVisible();
  await expect(page.getByRole('button', { name: /^Practise (these \d+|this one)$/ })).toBeVisible();
  // M-02: a mock started from Practice on day one is early; the line says so and links to the plan
  await expect(page.getByTestId('debrief-early').getByRole('button', { name: 'See the plan' })).toBeVisible();

  await tab(page, 'Today');
  await expect(page).toHaveURL(/#\/today$/);

  // the mock is on the Progress chart
  await tab(page, 'Progress');
  await expect(page.getByText('Your first mock appears here.')).toHaveCount(0);
  await expect(page.getByText('Dashed line: 3 errors, the most you can make and still pass.')).toBeVisible();

  noErrors();
});
