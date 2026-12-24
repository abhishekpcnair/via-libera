// Journey 1 (TEST-PLAN): first run in English. Welcome, Setup skipped (no date, default minutes), the 60-statement check,
// the Result, Today with the three first-run hints.
import { expect, test } from '@playwright/test';
import { knowledgeCheck, result, setup, toToday, todaySummary, watchErrors, watchHosts, welcome } from './flows';

test('first run in English: welcome, setup skipped, check of 60, result, today and the tour @smoke', async ({ page, context }) => {
  const hosts = watchHosts(context);
  const noErrors = watchErrors(page);

  await welcome(page, 'en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await setup(page); // "No date yet" and 30 minutes: the defaults
  await expect(page.getByText('60 statements, about 15 to 25 minutes. You can pause.')).toBeVisible();
  await knowledgeCheck(page);

  await result(page);
  // focus on the h1, the check's own count, and the first day's goal labelled "First estimate" (U-03)
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(page.getByText(/^In the check: \d+ errors? out of 60$/)).toBeVisible();
  await expect(page.getByText('First estimate', { exact: true })).toBeVisible();
  // no exam date: the Result gives the days instead of a verdict on a date; before a passed mock no earliest day (D-70)
  await expect(page.getByText(/^Book the exam from .+ on: at 30 minutes a day that looks reachable\. This narrows as you study\.$/)).toBeVisible();
  await expect(page.getByText(/ at the earliest\.$/)).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Likely weak so far' })).toBeVisible();

  // one ranking (D-41): the first topic of the Result is the first step of Today
  const weak = page.getByRole('region', { name: 'Likely weak so far' }).getByRole('listitem');
  const first = await weak.first().locator('span').first().textContent();
  expect(first).toBeTruthy();

  await toToday(page);
  await expect(page.getByRole('heading', { name: `Practice: ${first}` })).toBeVisible();
  await expect(page.getByText(/^This costs you the most errors\. /)).toBeVisible();
  await expect(page.getByText('You already studied today with the check: these steps are extra.')).toBeVisible();
  await expect(page.getByRole('list', { name: "Today's steps" }).getByRole('listitem').first()).toBeVisible();
  // "Got it" moves focus on: to the next hint, and after the last one to the open stop's Start (U-08)
  const hint = page.getByRole('complementary', { name: 'Hint' });
  await hint.getByRole('button', { name: 'Got it' }).click();
  await expect(hint.getByRole('button', { name: 'Got it' })).toBeFocused();
  // the index is stored: a reload resumes at hint 2
  await page.reload();
  await expect(hint).toContainText('Hint 2 of 3:');
  await hint.getByRole('button', { name: 'Got it' }).click();
  await expect(hint).toContainText('Hint 3 of 3:');
  await expect(hint.getByRole('button', { name: 'Got it' })).toBeFocused();
  await hint.getByRole('button', { name: 'Got it' }).click();
  await expect(hint).toHaveCount(0);
  await expect(page.getByRole('list', { name: "Today's steps" }).getByRole('button', { name: 'Start' })).toBeFocused();

  // the tour is done for good: a reload shows no hint
  await page.reload();
  await expect(page.getByText(todaySummary)).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Hint' })).toHaveCount(0);

  hosts.check();
  noErrors();
});
