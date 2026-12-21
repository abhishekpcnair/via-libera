// Journey 6: an exam date that cannot be reached. A date a week away at 15 minutes a day: the Result says the date
// looks hard to reach, and Progress says the learner will not be ready by then and offers the ways out.
import { expect, test } from '@playwright/test';
import { daysAhead, knowledgeCheck, result, setup, tab, toToday, tour, watchErrors, welcome } from './flows';

test('unreachable exam date shows a warning @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  const examDate = daysAhead(7);

  await welcome(page, 'en');
  await setup(page, { examDate, minutes: 15 });
  await knowledgeCheck(page);
  await result(page);
  await expect(page.getByText('Your date looks hard to reach. We will check again after a few days of study.')).toBeVisible();
  await expect(page.getByText('Your date looks reachable.')).toHaveCount(0);
  await toToday(page);
  await tour(page);

  await tab(page, 'Progress');
  const goal = page.getByRole('region', { name: 'Your goal' });
  await expect(goal).toBeVisible();
  await expect(goal.getByText(/^At 15 minutes a day you will not be ready by .+\.$/)).toBeVisible();
  await expect(goal.getByText(/looks reachable/)).toHaveCount(0);
  // at least one way out: more minutes, a later date, or keep the plan
  await expect(goal.getByRole('button', { name: /^(Study \d+ minutes a day|Ask to move your exam to about .+|Keep my plan|Set a new date)$/ }).first()).toBeVisible();

  noErrors();
});
