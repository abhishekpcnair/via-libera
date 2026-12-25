// Short window (the Windows app, 1024x640): figures fit whole above the answers, the lightbox enlarges, Esc closes only
// the top layer, words can be kept, and Progress leads to real rules.
import { expect, test, type Page } from '@playwright/test';
import { CHECK_SIZE, tab, watchErrors } from './flows';

test.use({ viewport: { width: 1024, height: 640 } });

const dialogs = (page: Page) => page.locator('dialog[open]');
const enlarge = (page: Page) => page.locator('main figure:not([data-same-rule] figure)').getByRole('button', { name: 'Ingrandisci la figura' }).first();
const btn = (page: Page, name: string) => page.getByRole('button', { name, exact: true });

/** The statement's own figure: after a wrong answer the "true on the same rule" card (D-56) may show one more below. */
const statementFig = (page: Page) => page.locator('main figure:not([data-same-rule] figure) img').first();

/** The figure (if any) is whole: above the answers and inside the window. Returns true when there is one. */
async function figureWhole(page: Page): Promise<boolean> {
  const img = statementFig(page);
  if (!(await img.count())) return false;
  // wait for the image itself, not a height: a wide panel figure (e.g. the striped rear panel) is 180 by 60
  await expect.poll(() => img.evaluate((i) => (i as HTMLImageElement).complete && (i as HTMLImageElement).naturalWidth > 0)).toBe(true);
  await expect.poll(async () => (await img.boundingBox())?.height ?? 0).toBeGreaterThan(0);
  const fig = (await img.boundingBox())!;
  const ans = (await btn(page, 'VERO').boundingBox())!;
  expect(fig.y + fig.height, 'figure bottom against the answers').toBeLessThanOrEqual(ans.y);
  expect(Math.max(fig.width, fig.height)).toBeGreaterThanOrEqual(178);
  return true;
}

/** Enlarge, check the size, Esc: no dialog is left and focus is back on the figure. */
async function lightbox(page: Page): Promise<void> {
  const before = (await statementFig(page).boundingBox())!;
  await enlarge(page).focus();
  await page.keyboard.press('Enter');
  await expect(dialogs(page)).toHaveCount(1);
  const big = (await dialogs(page).locator('img').boundingBox())!;
  expect(big.height).toBeGreaterThan(before.height);
  expect(big.height).toBeGreaterThanOrEqual(0.7 * 640);
  await page.keyboard.press('Escape');
  await expect(dialogs(page)).toHaveCount(0);
  await expect(enlarge(page)).toBeFocused();
}

test('short window: figures, Esc, words and rules @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  await page.goto('./');
  await page.getByRole('button', { name: /^Italiano/ }).click();
  await page.getByRole('radio', { name: 'Scegli una data' }).check();
  await expect(btn(page, 'Inizia il test')).toBeInViewport({ ratio: 1 });
  await page.getByRole('radio', { name: 'Nessuna data' }).check();
  await btn(page, 'Inizia il test').click();
  await btn(page, 'Comincia').click();

  let looked = false;
  for (let i = 0; i < CHECK_SIZE; i++) {
    await expect(page.getByText(`${i + 1} di ${CHECK_SIZE}`, { exact: true }).first()).toBeAttached();
    if ((await figureWhole(page)) && !looked) {
      looked = true;
      await lightbox(page);
    }
    await btn(page, 'VERO').click();
  }
  await expect(page).toHaveURL(/#\/result$/, { timeout: 20_000 });

  // practice on the traffic lights
  await page.goto('./#/practice');
  const label = await page.locator('#practice-topic-select option').evaluateAll((o) => o.map((x) => x.textContent ?? '').find((x) => /semafor/i.test(x)) ?? '');
  await page.locator('#practice-topic-select').selectOption({ label });
  await btn(page, 'Esercitati su questo argomento').click();
  await expect(page).toHaveURL(/#\/session$/);
  let pinned: { x: number; y: number } | null = null;
  looked = false;
  let kept = false;
  let word = false;
  for (let i = 0; i < 9; i++) {
    const has = await figureWhole(page);
    if (has && !looked) {
      looked = true;
      await lightbox(page);
    }
    const before = has ? await statementFig(page).boundingBox() : null;
    await btn(page, 'VERO').click();
    const next = btn(page, 'Avanti');
    await expect(next).toBeFocused();
    await expect(next).toBeInViewport({ ratio: 1 });
    const at = (await next.boundingBox())!;
    if (pinned) expect(at).toMatchObject(pinned); // Next never moves
    pinned = { x: at.x, y: at.y };
    if (before) {
      const after = (await statementFig(page).boundingBox())!;
      expect([after.width, after.height]).toEqual([before.width, before.height]);
    }
    if (!kept) {
      kept = true;
      // the report sheet: Esc closes it and nothing else opens
      const why = page.locator('summary', { hasText: 'Perché?' });
      if (!(await page.locator('details[open]').count())) await why.click();
      await btn(page, 'Questa spiegazione sembra sbagliata').click();
      await expect(dialogs(page)).toHaveCount(1);
      await page.keyboard.press('Escape');
      await expect(dialogs(page)).toHaveCount(0);
      await expect(btn(page, 'Questa spiegazione sembra sbagliata')).toBeFocused();
    }
    // the word sheet, on the first statement with a word to tap: in Italian only trap words and words with Italian
    // help are tappable (M-04), so a statement may have none
    const words = page.locator('main p[lang=it] [role=button]');
    if (!word && (await words.count()) > 0) {
      word = true;
      await words.last().click();
      await btn(page, 'Aggiungi alle mie parole').click();
      await expect(btn(page, 'Togli dalle mie parole')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(dialogs(page)).toHaveCount(0);
    }
    await next.click();
  }
  expect(word, 'a statement with a word to tap').toBe(true);
  // nothing open: Esc is Pause
  await page.keyboard.press('Escape');
  await expect(dialogs(page)).toHaveCount(1);
  await btn(page, 'Basta per ora').click();

  await page.goto('./#/mistakes/words');
  await expect(page.getByRole('list', { name: 'Parole', exact: false }).last().getByRole('listitem')).toHaveCount(1);
  // the trap-word text is marked as written for this app in Italian too; a word with no text says so (UI-SPEC 9)
  const keptRow = page.getByRole('list', { name: 'Parole', exact: false }).last().getByRole('listitem').first();
  if (await keptRow.getByText('Parola trappola', { exact: true }).count()) await expect(page.getByText('Spiegazioni scritte per questa app.')).toBeVisible();
  else await expect(keptRow.getByText('Nessuna spiegazione per ora.')).toBeVisible();

  // the mock: every figure whole, and Esc on the lightbox does not open "Leave"
  await page.goto('./#/mock');
  await btn(page, 'Inizia la simulazione').click();
  looked = false;
  for (let i = 0; i < 30; i++) {
    await expect(page.locator('button[aria-current=step]')).toHaveText(String(i + 1));
    if ((await figureWhole(page)) && !looked) {
      looked = true;
      await lightbox(page);
    }
    if (i < 29) await btn(page, 'Avanti').click();
  }
  await btn(page, 'Esci dalla simulazione').click();
  await btn(page, 'Esci').click();
  await expect(page).toHaveURL(/#\/today$/);

  // Progress: a topic opens its rules; Fatto comes back
  await tab(page, 'Progressi');
  await page.getByRole('button', { name: /Regole di questo argomento/ }).first().click();
  await expect(page).toHaveURL(/#\/revision\/\d+$/);
  await expect(page.getByText(/^Regola scritta per questa app\./)).toBeVisible();
  while (await btn(page, 'Avanti').count()) await btn(page, 'Avanti').click();
  await btn(page, 'Fatto').click();
  await expect(page).toHaveURL(/#\/progress$/);
  noErrors();
});
