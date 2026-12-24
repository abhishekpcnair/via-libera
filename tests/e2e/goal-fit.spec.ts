// Wave 4 review round 2 blockers (D-51). B2: on Today at 1024x640, under the goal card, the first step's "Start" /
// "Inizia" is fully in view in English and Italian, for a tight and a not-reachable card, on the day the learner
// comes back after a week (the "Welcome back" line is shown too, the tallest case). B1: the first-run Result of a date
// that is not on track links to the options, and the link opens Progress at "Your goal" with the card's buttons.
// The clock is faked so that the check counts as a study day and Today can move a week on (D-29: no card on day one).
import { expect, test, type Page } from '@playwright/test';
import { CHECK_SIZE, daysAhead, result, setup, toToday, tour, watchErrors, welcome } from './flows';

const DAY = 86_400_000;
const steps = (page: Page) => page.getByRole('list', { name: /^(Today's steps|Le tappe di oggi)$/ });

/** The check with about two seconds per answer, so day one counts as a study day (STUDY_DAY_MS). */
async function timedCheck(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Begin' }).click();
  const choices = ['VERO', 'FALSO', "I don't know"] as const;
  for (let i = 0; i < CHECK_SIZE; i++) {
    await expect(page.getByText(`${i + 1} of ${CHECK_SIZE}`, { exact: true }).first()).toBeAttached();
    await page.clock.fastForward(2000);
    await page.getByRole('button', { name: choices[i % 3], exact: true }).click();
  }
  await result(page);
}

async function toItalian(page: Page): Promise<void> {
  await page.getByRole('banner').getByRole('link', { name: 'Settings', exact: true }).click();
  await page.getByRole('radio', { name: 'Italiano' }).check();
  await page.getByRole('banner').getByRole('link', { name: 'Oggi', exact: true }).click();
}

/** "Start" of the open step lies wholly inside the window, under the goal card. */
async function startInView(page: Page): Promise<void> {
  const card = page.getByTestId('notice-goal');
  await expect(card).toBeVisible();
  const start = steps(page).getByRole('button', { name: /^(Start|Inizia|Continue|Continua)$/ });
  await expect(start).toBeVisible();
  const box = (await start.boundingBox())!;
  const cardBox = (await card.boundingBox())!;
  const height = page.viewportSize()!.height;
  expect(cardBox.y + cardBox.height, 'the card sits above the route').toBeLessThanOrEqual(box.y);
  expect(box.y, 'Start starts inside the window').toBeGreaterThanOrEqual(0);
  expect(box.y + box.height, `Start ends inside the ${height}px window`).toBeLessThanOrEqual(height);
  // the helper belongs to the move button: it sits under it, not under the minutes button
  const move = card.getByRole('button', { name: /^(Ask to move your exam to about|Chiedi di spostare l'esame verso) / });
  // on Today the move helper may follow the no-minutes line in one paragraph (D-76)
  const helper = card.getByText(
    /(Check with your driving school first: your exam application has a deadline and a limited number of attempts\.|Prima chiedi all'autoscuola: la pratica per l'esame ha una scadenza e i tentativi sono limitati\.)$/,
  );
  const m = (await move.boundingBox())!;
  const hb = (await helper.boundingBox())!;
  expect(hb.y).toBeGreaterThanOrEqual(m.y + m.height);
  expect(Math.abs(hb.x - m.x)).toBeLessThanOrEqual(1);
}

/** w4-r3 B1 (D-52): the focused goal heading is wholly below the sticky top bar, so the focus is not covered. */
async function headingClearOfBar(page: Page, name: string): Promise<void> {
  const heading = page.getByRole('heading', { name, exact: true });
  await expect(heading).toBeInViewport();
  // the scroll is instant (no smooth behaviour); give the effect one frame to run
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(null))));
  const bar = (await page.getByRole('banner').boundingBox())!;
  const h = (await heading.boundingBox())!;
  expect(h.y, `"${name}" starts below the ${Math.round(bar.y + bar.height)}px top bar`).toBeGreaterThanOrEqual(bar.y + bar.height);
}

const CASES = [
  // [exam date in days, minutes, the state a week later]
  // tight with the minutes option: the tallest card (two buttons and a two-line Italian sentence)
  { days: 45, minutes: 45, state: /^(Tight|Tempi stretti)$/, name: 'tight' },
  { days: 50, minutes: 15, state: /^(Not reachable|Non raggiungibile)$/, name: 'not reachable' },
] as const;

test.describe('goal card fit and options link @full', () => {
  for (const c of CASES)
    test(`Start stays in view under a ${c.name} card at 1024x640, en and it`, async ({ page }) => {
      const noErrors = watchErrors(page);
      await page.setViewportSize({ width: 1024, height: 640 });
      await page.clock.install();
      await welcome(page, 'en');
      await setup(page, { examDate: daysAhead(c.days), minutes: c.minutes });
      await timedCheck(page);
      await toToday(page);
      await tour(page);
      const now = await page.evaluate(() => Date.now());
      await page.clock.setSystemTime(now + 8 * DAY);
      await page.reload();
      await expect(page.getByText('Welcome back. Your plan is updated for today.')).toBeVisible();
      await expect(page.getByTestId('notice-goal').locator('[data-goal-state]')).toHaveText(c.state);
      await startInView(page);
      await toItalian(page);
      await expect(page.getByTestId('notice-goal').locator('[data-goal-state]')).toHaveText(c.state);
      await startInView(page);
      noErrors();
    });

  for (const size of [
    { width: 1024, height: 640 },
    { width: 1280, height: 800 },
  ])
  test(`the Result of a date that is not on track opens the options on Progress at ${size.width}x${size.height}`, async ({ page }) => {
    const noErrors = watchErrors(page);
    await page.setViewportSize(size);
    await page.clock.install();
    await welcome(page, 'en');
    await setup(page, { examDate: daysAhead(14), minutes: 30 });
    await timedCheck(page);
    await expect(page.getByText(/^(Tight|Not reachable)$/)).toBeVisible();
    // no card and no option buttons on the Result: one link
    await expect(page.getByRole('button', { name: /^(Study \d+ minutes a day|Ask to move|Keep my plan)/ })).toHaveCount(0);
    await page.getByRole('link', { name: 'See your options on Progress' }).click();
    await expect(page).toHaveURL(/#\/progress\/goal$/);
    const goal = page.getByRole('region', { name: 'Your goal' });
    await expect(goal.getByRole('heading', { name: 'Your goal' })).toBeFocused();
    await headingClearOfBar(page, 'Your goal');
    await expect(goal.getByRole('button', { name: /^Ask to move your exam to about .+/ })).toBeInViewport();
    await expect(goal.getByRole('button', { name: 'Keep my plan' })).toBeVisible();
    // the Progress tab is the current one
    await expect(page.getByRole('banner').getByRole('link', { name: 'Progress', exact: true })).toHaveAttribute('aria-current', 'page');
    // Italian: the same landing, "Il tuo obiettivo" clear of the bar too
    await toItalian(page);
    await page.goto(page.url().replace(/#.*$/, '#/today'));
    await page.goto(page.url().replace(/#.*$/, '#/progress/goal'));
    await expect(page.getByRole('heading', { name: 'Il tuo obiettivo' })).toBeFocused();
    await headingClearOfBar(page, 'Il tuo obiettivo');
    noErrors();
  });
});
