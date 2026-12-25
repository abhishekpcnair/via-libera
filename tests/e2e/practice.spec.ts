// Journey 2 (TEST-PLAN, practice part): a practice block with wrong answers. The verdict names the right answer, "Why?" is open with an
// explanation, focus goes to Next, and the mistakes show up on the Mistakes tab.
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { EN, answerUntilWrong, firstRun, next, setup, startFirstStep, tab, verdict, watchErrors, welcome } from './flows';

/** The words with help in Italian (the IT trap-word pack). */
const IT_HELP = new Set((JSON.parse(readFileSync('content/lang/it/traps.json', 'utf8')) as { words: { w: string }[] }).words.map((x) => x.w));

test('practice with wrong answers shows the verdict and Why @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  await firstRun(page);
  await startFirstStep(page);

  let withWhy = 0;
  let wrong = 0;
  while (withWhy < 2) {
    expect(await answerUntilWrong(page, EN), 'the block ended before two wrong answers with a Why').toBe(true);
    wrong++;
    await expect(page.locator('main').getByText(EN.wrong)).toBeVisible();
    // VERO stays pressed and the answers are locked
    const vero = page.getByRole('button', { name: 'VERO', exact: true });
    await expect(vero).toHaveAttribute('aria-pressed', 'true');
    await expect(vero).toBeDisabled();
    // focus goes to Next, so Enter moves on
    await expect(page.getByRole('button', { name: 'Next', exact: true })).toBeFocused();
    const why = page.locator('details').filter({ has: page.locator('summary', { hasText: 'Why?' }) });
    if ((await why.count()) > 0) {
      // a wrong answer opens Why at once
      await expect(why).toHaveAttribute('open', '');
      await expect(why.locator('p').first()).not.toBeEmpty();
      await expect(page.locator('main').getByText('Explanation written for this app. The official answer is above.')).toHaveCount(1);
      withWhy++;
    } else {
      await expect(page.getByText('No explanation yet.')).toBeVisible();
    }
    await next(page, EN);
  }

  // stop for now: the answers are kept
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Stop for now' }).click();
  await expect(page).toHaveURL(/#\/today$/);

  await tab(page, 'Mistakes');
  await expect(page).toHaveURL(/#\/mistakes$/);
  await expect(page.getByText('No mistakes yet. They appear here after your first practice.')).toHaveCount(0);
  const toReview = page.getByText(/^\d+ (to review today|mistakes?)$/).first();
  await expect(toReview).toBeVisible();
  const n = Number((await toReview.textContent())?.match(/^\d+/)?.[0]);
  expect(n).toBeGreaterThanOrEqual(1);
  expect(wrong).toBeGreaterThanOrEqual(2);

  noErrors();
});

// m-27: topic practice names the chapter in the session bar (EN with the Italian name in brackets, marked lang="it").
// M-04: in Italian only the trap words and words with help in Italian are underlined and tappable after the answer.
// m-28: on a phone "La tua risposta" sits under VERO, not beside it.
test('topic practice: the chapter in the bar, Italian words with help only, "Your answer" under the label on a phone @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  await welcome(page);
  await setup(page);
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Stop for now' }).click();

  // English, 1280x800: "Right of way (Precedenza …)" with the Italian part marked
  await page.goto('./#/practice');
  const pick = page.getByLabel('Topic');
  const name = (await pick.locator('option:checked').textContent())!.trim();
  await page.getByRole('button', { name: 'Practise this topic' }).click();
  await expect(page).toHaveURL(/#\/session$/);
  const bar = page.locator('[data-session-bar]');
  await expect(bar).toContainText(name);
  await expect(bar.locator('span[lang=it]')).toHaveText(/\S/);
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Stop for now' }).click();

  // Italian, on a phone
  await page.goto('./#/settings');
  await page.getByRole('radio', { name: /Italiano/ }).check();
  await expect(page.locator('main h1')).toHaveText('Impostazioni');
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('./#/practice');
  const nome = (await page.getByLabel('Argomento').locator('option:checked').textContent())!.trim();
  await page.getByRole('button', { name: 'Esercitati su questo argomento' }).click();
  await expect(page).toHaveURL(/#\/session$/);
  await expect(bar).toContainText(nome);

  let checked = 0;
  for (let i = 0; i < 4; i++) {
    await page.getByRole('button', { name: 'VERO', exact: true }).click();
    await expect(verdict(page)).toBeVisible();
    const words = await page.locator('main p[lang=it]').first().locator('[role=button]').evaluateAll((els) =>
      els.map((e) => ({ t: (e.textContent ?? '').toLowerCase().replace(/^.*['\u2019]/, ''), mark: e.hasAttribute('data-mark') })),
    );
    for (const w of words) expect(w.mark || IT_HELP.has(w.t), `"${w.t}" is underlined but has no help in Italian`).toBe(true);
    checked += words.length;
    // the tag under the label
    const place = await page.getByRole('button', { name: 'VERO', exact: true }).evaluate((b) => {
      const [label, tag] = Array.from(b.querySelectorAll('span'));
      return { label: label!.getBoundingClientRect().bottom, tag: tag ? tag.getBoundingClientRect().top : null, text: tag?.textContent };
    });
    expect(place.text).toBe('La tua risposta');
    expect(place.tag!, '"La tua risposta" sits under VERO').toBeGreaterThanOrEqual(place.label - 1);
    const go = page.getByRole('button', { name: 'Avanti', exact: true });
    if (!(await go.isVisible())) break;
    await go.click();
    await expect(verdict(page)).toHaveCount(0);
  }
  test.info().annotations.push({ type: 'note', description: `${checked} tappable words checked` });
  noErrors();
});
