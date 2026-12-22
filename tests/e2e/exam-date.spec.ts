// Journey 6: an exam date that is not on track. A date a week away at 15 minutes a day: the Result and Progress give the
// tight or the not-reachable sentence with its state word (D-49), never the on-track one, and Progress offers the ways out.
import { expect, test } from '@playwright/test';
import { daysAhead, knowledgeCheck, result, setup, tab, toToday, tour, watchErrors, welcome } from './flows';

test('unreachable exam date shows a warning @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  const examDate = daysAhead(7);

  await welcome(page, 'en');
  await setup(page, { examDate, minutes: 15 });
  await knowledgeCheck(page);
  await result(page);
  await expect(
    page.getByText(/^(At 15 minutes a day you will not be ready by .+\. We will check again after a few days of study\.|Your date, .+, is tight\. At 15 minutes a day you may not be ready in time\.)$/),
  ).toBeVisible();
  await expect(page.getByText(/^(Not reachable|Tight)$/)).toBeVisible();
  await expect(page.getByText('Your date looks reachable.')).toHaveCount(0);
  await toToday(page);
  await tour(page);

  await tab(page, 'Progress');
  const goal = page.getByRole('region', { name: 'Your goal' });
  await expect(goal).toBeVisible();
  await expect(goal.getByText(/^(At 15 minutes a day you will not be ready by .+\.|Your date, .+, is tight\. At 15 minutes a day you may not be ready in time\.)$/)).toBeVisible();
  await expect(goal.getByText(/looks reachable/)).toHaveCount(0);
  // at least one way out: more minutes, a later date, or keep the plan
  await expect(goal.getByRole('button', { name: /^(Study \d+ minutes a day|Ask to move your exam to about .+|Keep my plan|Set a new date)$/ }).first()).toBeVisible();

  noErrors();
});
