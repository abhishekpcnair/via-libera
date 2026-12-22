// Journey 4 (TEST-PLAN, the report sheet is in report-why.spec.ts): switch the language to Italian in Settings. The whole UI follows; a wrong answer in practice shows the
// Italian verdict and the Italian "Perché?" (content/lang/it/why.json, DEF-06), never the English text.
import { expect, test } from '@playwright/test';
import { IT, answerUntilWrong, firstRun, startFirstStep, tab, watchErrors } from './flows';

test('language switch to Italian @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  await firstRun(page);

  await tab(page, 'Settings');
  const lang = page.getByRole('group', { name: 'Language' });
  await lang.getByRole('radio', { name: 'Italiano' }).click(); // not check(): the radio follows once the choice is saved

  await expect(page.locator('html')).toHaveAttribute('lang', 'it');
  await expect(page.getByRole('group', { name: 'Lingua' }).getByRole('radio', { name: 'Italiano' })).toBeChecked();
  const bar = page.getByRole('banner');
  for (const name of ['Oggi', 'Esercizi', 'Errori', 'Progressi', 'Impostazioni']) await expect(bar.getByRole('link', { name, exact: true })).toBeVisible();
  await expect(bar.getByRole('link', { name: 'Today', exact: true })).toHaveCount(0);

  // the choice is saved
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'it');

  await tab(page, 'Oggi');
  await expect(page.getByText(/^\d+ (tappa|tappe), circa \d+ minuti$/)).toBeVisible();
  await startFirstStep(page);
  await expect(page.getByRole('button', { name: 'VERO', exact: true })).toBeVisible();
  expect(await answerUntilWrong(page, IT), 'no wrong answer in the block').toBe(true);
  await expect(page.locator('main').getByText(IT.wrong)).toBeVisible();
  await expect(page.getByRole('button', { name: 'Avanti', exact: true })).toBeFocused();
  // Italian learners never get the English meaning panel
  await expect(page.getByText('English meaning')).toHaveCount(0);
  await expect(page.getByText('Significato in inglese')).toHaveCount(0);

  const why = page.locator('details').filter({ has: page.locator('summary', { hasText: 'Perché?' }) });
  await expect(why).toHaveAttribute('open', '');
  await expect(page.locator('main').getByText('Spiegazione scritta per questa app. La risposta ufficiale è qui sopra.')).toBeVisible();
  await expect(page.getByText('Nessuna spiegazione per ora.')).toHaveCount(0);
  const shown = (await why.locator('p').first().textContent())?.trim() ?? '';
  const texts = async (lang: string) => Object.values((await (await page.request.get(`content/lang/${lang}/why.json`)).json()) as Record<string, string>);
  expect(await texts('it')).toContain(shown);
  expect(await texts('en')).not.toContain(shown);

  noErrors();
});
