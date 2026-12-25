// First run, Back (D-73): from Setup back to the language choice and from the check's start card back to Setup, with
// what was entered kept. A language change on the way back switches the whole interface.
import { type Page, expect, test } from '@playwright/test';
import { NET_WAIT, setup, watchErrors, welcome } from './flows';

/** Press Tab until the focused element is the one wanted (keyboard only, no click). */
async function tabTo(page: Page, role: 'button' | 'link' | 'radio', name: string | RegExp, max = 20): Promise<void> {
  const target = page.getByRole(role, { name, exact: typeof name === 'string' });
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    if (await target.evaluate((el) => el === document.activeElement).catch(() => false)) return;
  }
  throw new Error(`no Tab stop reached ${role} "${String(name)}"`);
}

const MARK = /^(In uso \/ Current|Current \/ In uso)$/;

test('Back from Setup to the language: Italian after English keeps the choices, then Back from the check @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  await welcome(page, 'en');
  await expect(page.getByText('Two quick choices. You can change both later in Settings.')).toBeVisible();
  await page.getByRole('radio', { name: 'In about 2 months' }).check();
  await page.getByRole('radio', { name: '45 minutes', exact: true }).check();

  await page.getByRole('link', { name: 'Back', exact: true }).click();
  await expect(page).toHaveURL(/#\/welcome$/);
  // the language already chosen is marked in both languages, as the rest of Welcome (m-13)
  await expect(page.getByRole('button', { name: /^English/ }).locator('#lang-current')).toHaveText(MARK);
  await expect(page.getByRole('button', { name: /^Italiano/ }).locator('#lang-current')).toHaveCount(0);

  await page.getByRole('button', { name: /^Italiano/ }).click();
  await expect(page).toHaveURL(/#\/setup$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  await expect(page.getByText('Due scelte veloci. Puoi cambiarle tutte e due più tardi nelle Impostazioni.')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Indietro', exact: true })).toBeVisible();
  await expect(page.getByRole('radio', { name: 'Tra circa 2 mesi' })).toBeChecked();
  await expect(page.getByRole('radio', { name: '45 minuti', exact: true })).toBeChecked();

  // the browser's Back does the same, and a reload keeps the draft
  await page.goBack();
  await expect(page).toHaveURL(/#\/welcome$/);
  await expect(page.getByRole('button', { name: /^Italiano/ }).locator('#lang-current')).toHaveText(MARK);
  await page.goForward();
  await expect(page).toHaveURL(/#\/setup$/);
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Tra circa 2 mesi' })).toBeChecked();
  await expect(page.getByRole('radio', { name: '45 minuti', exact: true })).toBeChecked();

  await page.getByRole('button', { name: 'Inizia il test' }).click();
  await expect(page).toHaveURL(/#\/check$/);
  await expect(page.getByText('60 domande, circa 15-25 minuti. Puoi fare una pausa.')).toBeVisible();

  // the start card goes one step back, to Setup with the stored values
  await page.getByRole('link', { name: 'Indietro', exact: true }).click();
  await expect(page).toHaveURL(/#\/setup$/);
  await expect(page.getByRole('radio', { name: 'Scegli una data' })).toBeChecked();
  await expect(page.getByRole('radio', { name: '45 minuti', exact: true })).toBeChecked();
  await page.getByRole('button', { name: 'Inizia il test' }).click();

  // once begun, Back is gone and the language and Setup are closed
  const begin = page.getByRole('button', { name: 'Comincia' });
  await expect(begin).toBeEnabled({ timeout: NET_WAIT.begin });
  await begin.click();
  await expect(page.getByRole('button', { name: 'VERO', exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Indietro', exact: true })).toHaveCount(0);
  await page.goto('./#/welcome');
  await expect(page).toHaveURL(/#\/today$/);

  noErrors();
});

test('Back in first run by keyboard only @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Via Libera' })).toBeFocused();
  await tabTo(page, 'button', /^English/);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/setup$/);

  // "Back" is the first Tab stop on Setup
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Back', exact: true })).toBeFocused();
  // the arrow keys move through each group of choices
  await page.keyboard.press('Tab');
  await expect(page.getByRole('radio', { name: 'No date yet' })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: 'In about 1 month' })).toBeChecked();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('radio', { name: '30 minutes', exact: true })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await expect(page.getByRole('radio', { name: '45 minutes', exact: true })).toBeChecked();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('link', { name: 'Back', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/welcome$/);

  await expect(page.getByRole('heading', { level: 1, name: 'Via Libera' })).toBeFocused();
  await tabTo(page, 'button', /^Italiano/);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/setup$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  await expect(page.getByRole('radio', { name: 'Tra circa 1 mese' })).toBeChecked();
  await expect(page.getByRole('radio', { name: '45 minuti', exact: true })).toBeChecked();

  await tabTo(page, 'button', 'Inizia il test');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/check$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Indietro', exact: true })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/setup$/);
  await expect(page.getByRole('radio', { name: '45 minuti', exact: true })).toBeChecked();

  noErrors();
});

test('Setup at 390x844: a focused choice is never under the sticky "Start the check" bar (WCAG 2.4.11) @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await welcome(page, 'en');
  await page.getByRole('radio', { name: 'Pick a date' }).check();
  await page.getByRole('radio', { name: 'Pick a date' }).focus();
  await tabTo(page, 'radio', '30 minutes');
  await page.waitForTimeout(300); // the focus scroll, if any
  const place = await page.evaluate(() => {
    const el = document.activeElement as HTMLElement;
    const bar = document.querySelector('form button[type=submit]')!.parentElement!.getBoundingClientRect();
    return { bottom: el.getBoundingClientRect().bottom, barTop: bar.top };
  });
  expect(place.bottom, `focused tile ${JSON.stringify(place)}`).toBeLessThanOrEqual(place.barTop);
  noErrors();
});

test('Check: V, F and N work on the statement right after Begin, with no Tab (D-70) @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  await welcome(page, 'en');
  await setup(page);
  const begin = page.getByRole('button', { name: 'Begin' });
  await expect(begin).toBeEnabled({ timeout: NET_WAIT.begin });
  await begin.click();
  await expect(page.getByText('1 of 60', { exact: true }).first()).toBeAttached();
  await expect(page.locator('main p[lang=it]').first()).toBeFocused();
  await page.keyboard.press('v');
  await expect(page.getByText('2 of 60', { exact: true }).first()).toBeAttached();
  await expect(page.locator('main p[lang=it]').first()).toBeFocused();
  await page.keyboard.press('f');
  await expect(page.getByText('3 of 60', { exact: true }).first()).toBeAttached();
  await page.keyboard.press('n');
  await expect(page.getByText('4 of 60', { exact: true }).first()).toBeAttached();
  noErrors();
});
