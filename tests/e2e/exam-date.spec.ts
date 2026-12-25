// Journey 6: an exam date that is not on track. A date a week away at 15 minutes a day. On the first day the estimate is a
// first guess (D-82, B-03): the Result says it is too early to judge the date, with no state word and no options, and
// Progress shows the soft card with no buttons, never the on-track sentence. The full card with its ways out comes after
// 5 study days (goal-fit.spec.ts).
import { expect, test } from '@playwright/test';
import { daysAhead, knowledgeCheck, result, setup, tab, toToday, tour, watchErrors, welcome } from './flows';

test('unreachable exam date shows a warning @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  const examDate = daysAhead(7);

  await welcome(page, 'en');
  await setup(page, { examDate, minutes: 15 });
  await knowledgeCheck(page);
  await result(page);
  await expect(page.getByText(/^It is too early to judge your date, .+: this is a first estimate\. We will check again after a few days of study\.$/)).toBeVisible();
  await expect(page.getByText(/^(Not reachable|Tight)$/)).toHaveCount(0);
  await expect(page.getByText('Your date looks reachable.')).toHaveCount(0);
  await toToday(page);
  await tour(page);

  await tab(page, 'Progress');
  const goal = page.getByRole('region', { name: 'Your goal' });
  await expect(goal).toBeVisible();
  await expect(goal.getByText('First estimate', { exact: true }).first()).toBeVisible();
  await expect(goal).toContainText('we do not suggest changing your date or minutes yet');
  await expect(goal.getByText(/looks reachable/)).toHaveCount(0);
  // no advice to act on yet: no buttons (B-03)
  await expect(goal.getByRole('button')).toHaveCount(0);

  noErrors();
});
