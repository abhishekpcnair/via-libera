// WCAG 1.4.10 Reflow: at 320 CSS px wide no screen of the app shell scrolls sideways, in English and in Italian.
// The top bar keeps its tabs on one row and shows the gear's word (UI-SPEC 3). Closing a topic's rules returns focus to its row.
// Progress is checked with a handed-in mock, so its chart and the screen-reader table of the chart are on the page.
import { expect, test, type Page } from '@playwright/test';
import { firstRun, tab, toMock, watchErrors } from './flows';

const SCREENS = ['today', 'practice', 'mistakes', 'progress', 'settings', 'help'] as const;

/** Pixels the page is wider than the window (0 when it reflows). */
async function overflow(page: Page): Promise<number> {
  return page.evaluate(async () => {
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    return document.documentElement.scrollWidth - document.documentElement.clientWidth;
  });
}

/** Under 720px: the four tabs on one row, each at least 44px wide, and the gear's word in view at the right edge. */
async function narrowBar(page: Page, settings: string): Promise<void> {
  const bar = page.getByRole('banner');
  const tabs = await bar.getByRole('navigation').getByRole('link').evaluateAll((els) => els.map((e) => e.getBoundingClientRect()));
  expect(tabs).toHaveLength(4);
  expect(new Set(tabs.map((b) => Math.round(b.top))).size).toBe(1);
  for (const b of tabs) expect(b.width).toBeGreaterThanOrEqual(44);
  const gear = bar.getByRole('link', { name: settings, exact: true });
  await expect(gear.getByText(settings, { exact: true })).toBeVisible();
  const g = (await gear.boundingBox())!;
  expect(g.width).toBeGreaterThanOrEqual(44);
  expect(320 - (g.x + g.width)).toBeLessThanOrEqual(16);
}

async function noSideScroll(page: Page, lang: string): Promise<void> {
  for (const screen of SCREENS) {
    await page.goto(`./#/${screen}`);
    await expect(page.locator('main h1')).toBeVisible();
    if (screen === 'progress') await expect(page.locator('main figure svg')).toBeVisible();
    expect(await overflow(page), `${lang} ${screen} at 320px`).toBe(0);
  }
}

test('320px wide: no screen scrolls sideways, Progress with a mock included, EN and IT @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  await firstRun(page);

  // one mock handed in at once: every statement is blank, so the chart has one bar over the line
  await toMock(page);
  await page.getByRole('button', { name: 'Start the mock' }).click();
  await page.getByRole('button', { name: 'Hand in', exact: true }).click();
  await page.getByRole('dialog', { name: 'Hand in the mock?' }).getByRole('button', { name: 'Hand in', exact: true }).click();
  await expect(page).toHaveURL(/#\/debrief$/);
  await tab(page, 'Today');

  await page.setViewportSize({ width: 320, height: 640 });
  await noSideScroll(page, 'EN');
  await narrowBar(page, 'Settings');

  await page.goto('./#/settings');
  await page.getByRole('radio', { name: /Italiano/ }).check();
  await expect(page.locator('main h1')).toHaveText('Impostazioni');
  await noSideScroll(page, 'IT');
  await narrowBar(page, 'Impostazioni');

  // "Chiudi" on "Rules for this topic" brings focus back to the topic row that opened it, not to the page heading
  await page.goto('./#/progress');
  const row = page.getByRole('region', { name: 'Argomenti, dal più debole' }).getByRole('button').first();
  const chapter = await row.getAttribute('data-chapter');
  await row.click();
  await expect(page).toHaveURL(/#\/revision\/\d+$/);
  await page.getByRole('button', { name: 'Chiudi', exact: true }).click();
  await expect(page).toHaveURL(/#\/progress$/);
  await expect(page.locator(`button[data-chapter="${chapter}"]`)).toBeFocused();
  noErrors();
});
