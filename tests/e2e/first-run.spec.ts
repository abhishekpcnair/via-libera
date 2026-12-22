// Journey 1 (TEST-PLAN): first run in English. Welcome, Setup skipped (no date, default minutes), the 60-statement check,
// the Result, Today with the three first-run hints.
import { expect, test } from '@playwright/test';
import { knowledgeCheck, result, setup, toToday, todaySummary, tour, watchErrors, watchHosts, welcome } from './flows';

test('first run in English: welcome, setup skipped, check of 60, result, today and the tour @smoke', async ({ page, context }) => {
  const hosts = watchHosts(context);
  const noErrors = watchErrors(page);

  await welcome(page, 'en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  await setup(page); // "No date yet" and 30 minutes: the defaults
  await expect(page.getByText('60 statements, about 15 to 25 minutes. You can pause.')).toBeVisible();
  await knowledgeCheck(page);

  await result(page);
  // no exam date: the Result gives a range of days instead of a verdict on a date
  await expect(page.getByText(/^At 30 minutes a day: .+ at the earliest\. Today a date from .+ on looks reachable\. This narrows as you study\.$/)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Likely weak so far' })).toBeVisible();

  // one ranking (D-41): the first topic of the Result is the first step of Today
  const weak = page.getByRole('region', { name: 'Likely weak so far' }).getByRole('listitem');
  const first = await weak.first().locator('span').first().textContent();
  expect(first).toBeTruthy();

  await toToday(page);
  await expect(page.getByRole('heading', { name: `Practice: ${first}` })).toBeVisible();
  await expect(page.getByText(/^This costs you the most errors\. /)).toBeVisible();
  await expect(page.getByText('The check counts toward today.')).toBeVisible();
  await expect(page.getByRole('list', { name: "Today's steps" }).getByRole('listitem').first()).toBeVisible();
  await tour(page);

  // the tour is done for good: a reload shows no hint
  await page.reload();
  await expect(page.getByText(todaySummary)).toBeVisible();
  await expect(page.getByRole('complementary', { name: 'Hint' })).toHaveCount(0);

  hosts.check();
  noErrors();
});
