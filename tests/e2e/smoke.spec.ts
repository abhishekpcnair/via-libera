import { expect, test } from '@playwright/test';

// Placeholder smoke journey; the tester replaces it with the 3 release journeys.
test('app loads', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Via Libera' })).toBeVisible();
});
