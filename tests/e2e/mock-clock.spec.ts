// Journey 2 (mock part, TEST-PLAN): the mock clock with page.clock. Time-out hands the mock in; the timer is announced
// at 5:00 and 1:00 only; "Leave the mock" asks once and the mock is not counted; the app closed mid-mock and reopened
// before the deadline resumes with the clock still running (UI-SPEC 5.7, D-34), reopened after it the mock is not
// counted and the notice shows once. Every request stays on the app's own origin.
import { expect, test, type Page } from '@playwright/test';
import { firstRun, tab, toMock, watchErrors, watchHosts } from './flows';

const TOTAL = 30;

const live = (page: Page) => page.getByTestId('live-region');
const timer = (page: Page) => page.getByText(/^Time left: \d+:\d\d$/);
const dot = (page: Page, n: number, answered: boolean) =>
  page.getByRole('button', { name: `Statement ${n}, ${answered ? 'answered' : 'not answered'}`, exact: true });

/** Minutes and seconds left on the session bar. */
async function secondsLeft(page: Page): Promise<number> {
  const [m, s] = ((await timer(page).textContent()) ?? '').replace('Time left: ', '').split(':').map(Number) as [number, number];
  return m * 60 + s;
}

async function startMock(page: Page): Promise<void> {
  await toMock(page);
  await page.getByRole('button', { name: 'Start the mock' }).click();
  await expect(page.getByText(`Statement 1 of ${TOTAL}`, { exact: true })).toBeVisible();
}

/** Answer VERO on the next n statements, moving on with "Next". */
async function answer(page: Page, n: number): Promise<void> {
  for (let i = 0; i < n; i++) {
    await page.getByRole('button', { name: 'VERO', exact: true }).click();
    await page.getByRole('button', { name: 'Next', exact: true }).click();
  }
}

/** Close the app (the tab) and open it again in the same profile: the clock keeps running in between. */
async function reopen(page: Page, away: string): Promise<Page> {
  const context = page.context();
  await page.close();
  const again = await context.newPage();
  await again.clock.fastForward(away);
  await again.goto('./#/today');
  return again;
}

test.describe('mock clock @full', () => {
  test.beforeEach(async ({ page }) => {
    await page.clock.install();
  });

  test('time-out hands the mock in, with the timer announced at 5:00 and 1:00', async ({ page, context }) => {
    const hosts = watchHosts(context);
    const noErrors = watchErrors(page);
    await firstRun(page);
    await startMock(page);
    await expect(live(page)).toHaveText('');
    expect(await secondsLeft(page)).toBeGreaterThan(19 * 60);
    await answer(page, 2);

    // nothing is said before 5:00
    await page.clock.fastForward('10:00');
    await expect(timer(page)).toHaveText(/^Time left: (9:5\d|10:00)$/);
    await expect(live(page)).toHaveText('');

    await page.clock.fastForward('05:00');
    await expect(live(page)).toHaveText('5 minutes left.');
    expect(await secondsLeft(page)).toBeLessThanOrEqual(5 * 60);

    await page.clock.fastForward('04:00');
    await expect(live(page)).toHaveText('1 minute left.');
    expect(await secondsLeft(page)).toBeLessThanOrEqual(60);
    // still on the mock: answers can be given until the end
    await expect(page).toHaveURL(/#\/mock$/);
    await page.getByRole('button', { name: 'FALSO', exact: true }).click();
    await expect(dot(page, 3, true)).toBeVisible();

    // time up: handed in by itself, no hand-in sheet, a short notice on the debrief
    await page.clock.fastForward('01:05');
    await expect(page).toHaveURL(/#\/debrief$/, { timeout: 15_000 });
    await expect(page.getByRole('dialog', { name: 'Hand in the mock?' })).toHaveCount(0);
    await expect(page.getByText('Time is up. The mock was handed in.')).toBeVisible();
    const failed = page.getByText(/^Not passed: (\d+) errors\. You pass with 3 at most\.$/);
    await expect(failed).toBeVisible();
    const errors = Number((await failed.textContent())?.match(/(\d+) errors/)?.[1]);
    expect(errors).toBeGreaterThanOrEqual(TOTAL - 3);
    await expect(page.getByRole('heading', { name: `${TOTAL - 3} statements not answered: they count as errors` })).toBeVisible();

    // a timed-out mock is a handed-in mock: it is on the chart
    await tab(page, 'Progress');
    await expect(page.getByText('Your first mock appears here.')).toHaveCount(0);

    hosts.check();
    noErrors();
  });

  test('"Leave the mock" asks once, Esc opens the same sheet, and a left mock is not counted', async ({ page, context }) => {
    const hosts = watchHosts(context);
    const noErrors = watchErrors(page);
    await firstRun(page);
    await startMock(page);
    await answer(page, 2);

    const sheet = page.getByRole('dialog', { name: 'Leave the mock?' });
    // Esc: the same confirmation; "Go back" keeps the mock running
    await page.keyboard.press('Escape');
    await expect(sheet).toBeVisible();
    await expect(sheet.getByText('The mock ends and is not counted. Your answers still help the plan.')).toBeVisible();
    await sheet.getByRole('button', { name: 'Go back' }).click();
    await expect(sheet).toBeHidden();
    await expect(page.getByText(`Statement 3 of ${TOTAL}`, { exact: true })).toBeVisible();

    await page.getByRole('button', { name: 'Leave the mock' }).click();
    await expect(sheet).toBeVisible();
    await sheet.getByRole('button', { name: 'Leave', exact: true }).click();
    await expect(page).toHaveURL(/#\/today$/);

    // not counted: no mock on the chart, and the mock starts fresh next time
    await tab(page, 'Progress');
    await expect(page.getByText('Your first mock appears here.')).toBeVisible();
    await toMock(page);
    await expect(page.getByRole('button', { name: 'Start the mock' })).toBeVisible();

    hosts.check();
    noErrors();
  });

  test('reopened before the deadline: the mock resumes with its answers and the clock kept running', async ({ page, context }) => {
    const hosts = watchHosts(context);
    await firstRun(page);
    await startMock(page);
    await answer(page, 3);
    await expect(dot(page, 3, true)).toBeVisible();

    // closed for 8 minutes
    const again = await reopen(page, '08:00');
    const noErrors = watchErrors(again);
    await expect(again).toHaveURL(/#\/today$/);
    // if the mock is a step of today's plan, Today says how long is left (UI-SPEC 5.7)
    const step = again.getByRole('button', { name: /^Continue: \d+ minutes? left$/ });
    if ((await step.count()) > 0) await expect(step).toHaveText(/^Continue: 1[12] minutes left$/);

    await toMock(again);
    // no confirm card and no "time ran out" notice: the same mock, at the first open statement
    await expect(again.getByRole('button', { name: 'Start the mock' })).toHaveCount(0);
    await expect(again.getByText('Time ran out while the app was closed. This mock is not counted.')).toHaveCount(0);
    await expect(again.getByText(`Statement 4 of ${TOTAL}`, { exact: true })).toBeVisible();
    for (const n of [1, 2, 3]) await expect(dot(again, n, true)).toBeVisible();
    await expect(dot(again, 4, false)).toBeVisible();
    const left = await secondsLeft(again);
    expect(left, 'the clock ran on while the app was closed').toBeLessThanOrEqual(12 * 60);
    expect(left).toBeGreaterThan(11 * 60);

    // and it still ends on time
    await again.clock.fastForward('12:05');
    await expect(again).toHaveURL(/#\/debrief$/, { timeout: 15_000 });
    await expect(again.getByText('Time is up. The mock was handed in.')).toBeVisible();

    hosts.check();
    noErrors();
  });

  test('reopened after the deadline: the mock is not counted and the notice shows once', async ({ page, context }) => {
    const hosts = watchHosts(context);
    await firstRun(page);
    await startMock(page);
    await answer(page, 3);

    // closed for 25 minutes: the 20 minutes ran out meanwhile
    let again = await reopen(page, '25:00');
    const noErrors = watchErrors(again);
    await expect(again).toHaveURL(/#\/today$/);
    await expect(again.getByRole('button', { name: /^Continue: \d+ minutes? left$/ })).toHaveCount(0);

    await toMock(again);
    const notice = again.getByText('Time ran out while the app was closed. This mock is not counted.');
    await expect(notice).toBeVisible();
    await expect(again.getByRole('button', { name: 'Start the mock' })).toBeVisible();
    await expect(again.getByText(/^Time left: /)).toHaveCount(0);

    // not counted: nothing on the mock chart (the confirm card has no top bar: "Not now" goes back to Today)
    await again.getByRole('button', { name: 'Not now' }).click();
    await expect(again).toHaveURL(/#\/today$/);
    await tab(again, 'Progress');
    await expect(again.getByText('Your first mock appears here.')).toBeVisible();

    // the notice is not repeated, also after another reopen
    await toMock(again);
    await expect(again.getByRole('button', { name: 'Start the mock' })).toBeVisible();
    await expect(notice).toHaveCount(0);
    noErrors();
    again = await reopen(again, '00:10');
    const noErrorsAfter = watchErrors(again);
    await toMock(again);
    await expect(again.getByRole('button', { name: 'Start the mock' })).toBeVisible();
    await expect(again.getByText('Time ran out while the app was closed. This mock is not counted.')).toHaveCount(0);

    hosts.check();
    noErrorsAfter();
  });
});
