// Wave 4 review round 2 blockers (D-51). B2: on Today at 1024x640, under the goal card, the first step's "Start" /
// "Inizia" is fully in view in English and Italian, on the day the learner comes back after a week (the "Welcome back"
// line is shown too, the tallest case). D-82 (B-03): under 5 study days the card is soft ("First estimate", one line, no
// buttons), and the first-run Result gives no verdict and no options link; the full card, with its options and the
// two-step move (M-01), comes after 5 study days.
// The clock is faked so that each day counts as a study day and Today can move on (D-29: no card on day one).
import { expect, test, type Page } from '@playwright/test';
import { CHECK_SIZE, daysAhead, result, setup, tab, toToday, tour, watchErrors, welcome } from './flows';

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
  // the soft first-guess card has no buttons, so no helper either (B-03)
  if ((await card.getAttribute('data-goal-soft')) !== null) {
    await expect(card.getByRole('button')).toHaveCount(0);
    return;
  }
  // the helper belongs to the move button: it sits under it, not under the minutes button
  const move = card.getByRole('button', { name: /^(Ask to move your exam to about|Chiedi di spostare l'esame verso) / });
  // on Today the move helper may follow the no-minutes line in one paragraph (D-77)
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

/** One more study day: a topic block from Practice, about 7 seconds an answer on the faked clock (STUDY_DAY_MS). */
async function studyDay(page: Page): Promise<void> {
  await tab(page, 'Practice');
  await page.getByRole('button', { name: 'Practise this topic' }).click();
  await expect(page).toHaveURL(/#\/session$/);
  const back = page.getByRole('button', { name: 'Back to today' });
  const go = page.getByRole('button', { name: /^(Next|Finish)$/ });
  for (let i = 0; i < 30 && !(await back.isVisible()); i++) {
    await page.clock.fastForward(7000);
    await page.getByRole('button', { name: 'VERO', exact: true }).click();
    const last = (await go.textContent()) === 'Finish';
    await go.click();
    if (last) await expect(back).toBeVisible();
  }
  await back.click();
  await expect(page).toHaveURL(/#\/today$/);
}

const CASES = [
  // [exam date in days, minutes]: a date that is not on track a week after the check
  { days: 45, minutes: 45, name: 'tight' },
  { days: 50, minutes: 15, name: 'not reachable' },
] as const;

const NOT_ON_TRACK = /^(Tight|Not reachable|Tempi stretti|Non raggiungibile)$/;

test.describe('goal card fit and options link @full', () => {
  for (const c of CASES)
    test(`a first guess a week on: the soft card, and Start stays in view at 1024x640, en and it (${c.name} date, B-03)`, async ({ page }) => {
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
      const card = page.getByTestId('notice-goal');
      await expect(card).toHaveAttribute('data-goal-soft', 'true');
      await expect(card).toContainText('First estimate');
      await expect(card.locator('[data-goal-state]')).toHaveCount(0);
      await expect(card).not.toContainText(/Even 120|Not reachable/);
      await startInView(page);
      await toItalian(page);
      await expect(page.getByTestId('notice-goal')).toContainText('Prima stima');
      await startInView(page);
      noErrors();
    });

  test('after 5 study days the full card: its options fit at 1024x640, and the move takes two steps with Undo (M-01)', async ({ page }) => {
    test.setTimeout(480_000);
    const noErrors = watchErrors(page);
    await page.setViewportSize({ width: 1024, height: 640 });
    await page.clock.install();
    await welcome(page, 'en');
    await setup(page, { examDate: daysAhead(24), minutes: 15 });
    await timedCheck(page);
    await toToday(page);
    await tour(page);
    const t0 = await page.evaluate(() => Date.now());
    for (let d = 1; d <= 4; d++) {
      await page.clock.setSystemTime(t0 + d * DAY);
      await page.reload();
      await studyDay(page);
    }
    await page.clock.setSystemTime(t0 + 11 * DAY);
    await page.reload();
    await expect(page.getByText('Welcome back. Your plan is updated for today.')).toBeVisible();
    const card = page.getByTestId('notice-goal');
    await expect(card.locator('[data-goal-state]')).toHaveText(NOT_ON_TRACK);
    await expect(card).not.toHaveAttribute('data-goal-soft', 'true');
    await startInView(page);
    // M-01: the first press only asks; Cancel gives the focus back
    const move = card.getByRole('button', { name: /^Ask to move your exam to about / });
    await move.click();
    const ask = card.getByRole('group', { name: 'Change the date here only after your driving school has moved your exam.' });
    await expect(ask).toBeVisible();
    const confirm = ask.getByRole('button', { name: /^I asked my driving school: set the date to / });
    await expect(confirm).toBeFocused();
    await ask.getByRole('button', { name: 'Cancel' }).click();
    await expect(move).toBeFocused();
    // the second step moves it: announced, the note has the focus, Undo puts the date back
    await move.click();
    await confirm.click();
    const note = page.getByTestId('notice-goal-moved');
    await expect(note.getByText(/^Your exam date is now /)).toBeFocused();
    await expect(page.getByTestId('live-region')).toHaveText(/^Your exam date is now /);
    await note.getByRole('button', { name: 'Undo' }).click();
    await expect(page.getByTestId('live-region')).toHaveText(/^Your exam date is back to /);
    await expect(page.getByTestId('notice-goal').locator('[data-goal-state]')).toHaveText(NOT_ON_TRACK);
    await toItalian(page);
    await startInView(page);
    noErrors();
  });

  for (const size of [
    { width: 1024, height: 640 },
    { width: 1280, height: 800 },
  ])
  test(`the first-run Result of a date that is not on track is soft, and Progress at "Your goal" says the same at ${size.width}x${size.height} (B-03)`, async ({ page }) => {
    const noErrors = watchErrors(page);
    await page.setViewportSize(size);
    await page.clock.install();
    await welcome(page, 'en');
    await setup(page, { examDate: daysAhead(14), minutes: 30 });
    await timedCheck(page);
    // a first guess: no verdict, no options, the soft line (it does not contradict the hours above it)
    await expect(page.getByText(/^It is too early to judge your date, .+: this is a first estimate\. We will check again after a few days of study\.$/)).toBeVisible();
    await expect(page.getByText(/^(Tight|Not reachable)$/)).toHaveCount(0);
    await expect(page.getByRole('link', { name: 'See your options on Progress' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^(Study \d+ minutes a day|Ask to move|Keep my plan)/ })).toHaveCount(0);
    await toToday(page);
    await tour(page);
    await page.goto(page.url().replace(/#.*$/, '#/progress/goal'));
    const goal = page.getByRole('region', { name: 'Your goal' });
    await expect(goal.getByRole('heading', { name: 'Your goal' })).toBeFocused();
    await headingClearOfBar(page, 'Your goal');
    await expect(goal).toContainText('we do not suggest changing your date or minutes yet');
    await expect(goal.getByRole('button')).toHaveCount(0);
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
