/// <reference lib="dom" />
// Fit rule at the largest text size (UI-SPEC 4, D-11, D-44): in a mock the page never scrolls and no line of the statement
// is hidden or cut by the pinned answers, even for the longest statements of the bank. In practice the statement stays
// on screen next to its verdict.
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { answerUntilWrong, EN, setup, watchErrors, welcome } from './flows';

const bank = JSON.parse(readFileSync('content/quiz.json', 'utf8')) as { q: [number, string, number, number][] };
const longest = (fig: boolean) =>
  bank.q
    .filter((q) => !!q[3] === fig)
    .map((q) => q[1])
    .sort((a, b) => b.length - a.length)
    .slice(0, 5);
const LONG = { fig: longest(true), plain: longest(false) };
// every figure of the bank: the mock draws only a few, so a tall figure that breaks the fit would pass by luck (DEF-40)
const FIGURES = [...new Set(bank.q.map((q) => q[3]).filter((n) => n > 0))].sort((a, b) => a - b);

/** What is wrong with the layout now; empty when it fits. `text` puts another statement in the same place first. */
async function misfit(page: Page, text?: string): Promise<string[]> {
  return page.evaluate(async (t) => {
    const p = document.querySelector<HTMLElement>('main p[lang=it]')!;
    if (t) {
      p.textContent = t;
      window.dispatchEvent(new Event('resize'));
    }
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const img = document.querySelector<HTMLImageElement>('main figure img');
    const box = p.getBoundingClientRect();
    const top = Math.min(...Array.from(document.querySelectorAll('main [role=group] button')).map((b) => b.getBoundingClientRect().top));
    const line = parseFloat(getComputedStyle(p).lineHeight);
    const scrolls = p.scrollHeight > p.clientHeight + 1;
    const out: string[] = [];
    if (document.documentElement.scrollHeight > innerHeight + 2) out.push(`the page scrolls ${document.documentElement.scrollHeight - innerHeight}px`);
    if (box.bottom > top) out.push('the statement runs under the answers');
    if (img && img.getBoundingClientRect().bottom > top) out.push('the figure runs under the answers');
    if (scrolls && Math.abs(p.clientHeight / line - Math.round(p.clientHeight / line)) > 0.05) out.push('the last line is cut');
    if (scrolls && p.tabIndex !== 0) out.push('the scrolling statement is not reachable with the keyboard');
    if (scrolls && p.scrollTop === 0 && !document.body.innerText.includes('The statement continues')) out.push('no cue that the statement continues');
    return out;
  }, text);
}

for (const [width, height] of [[1280, 800], [1024, 640]] as const)
  test(`largest text ${width}x${height}: mock and practice fit @full`, async ({ page }) => {
    const noErrors = watchErrors(page);
    await page.setViewportSize({ width, height });
    await welcome(page);
    await setup(page);
    await page.getByRole('button', { name: 'Begin' }).click();
    await page.getByRole('button', { name: 'Pause' }).click();
    await page.getByRole('button', { name: 'Stop for now' }).click();
    await page.goto('./#/settings');
    await page.getByRole('radio', { name: 'Larger', exact: true }).click(); // not check(): the radio follows once the choice is saved
    await expect(page.locator('html')).toHaveAttribute('data-size', '2');

    await page.goto('./#/mock');
    await page.getByRole('button', { name: 'Start the mock' }).click();
    let swept = false;
    for (let i = 0; i < 30; i++) {
      await expect(page.getByText(`Statement ${i + 1} of 30`, { exact: true })).toBeVisible();
      const img = page.locator('main figure img');
      const fig = (await img.count()) > 0;
      if (fig) await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0)).toBe(true);
      expect(await misfit(page), `statement ${i + 1}`).toEqual([]);
      for (const text of fig ? LONG.fig : LONG.plain) expect(await misfit(page, text), text).toEqual([]);
      if (fig && !swept) {
        // the longest figure statement beside each figure of the bank in turn
        swept = true;
        for (const n of FIGURES) {
          await img.evaluate(async (e: HTMLImageElement, k) => {
            e.src = e.src.replace(/\/\d+\.(svg|png)$/, `/${k}.svg`);
            await e.decode();
          }, n);
          expect(await misfit(page, LONG.fig[0]), `figure ${n}`).toEqual([]);
        }
      }
      if (i < 29) await page.getByRole('button', { name: 'Next', exact: true }).click();
    }
    expect(swept, 'the mock drew a figure statement, so every figure was tried').toBe(true);
    await page.getByRole('button', { name: 'Leave the mock' }).click();
    await page.getByRole('button', { name: 'Leave', exact: true }).click();
    await expect(page).toHaveURL(/#\/today$/);

    // practice: after a wrong answer the statement and the verdict are both on screen
    await page.goto('./#/practice');
    await page.getByRole('button', { name: 'Practise this topic' }).click();
    await expect(page).toHaveURL(/#\/session$/);
    expect(await answerUntilWrong(page, EN)).toBe(true);
    await page.waitForTimeout(400); // the smooth scroll, if any
    const seen = await page.evaluate(() => {
      const bar = document.querySelector('[data-session-bar]')!.getBoundingClientRect().bottom;
      return document.querySelector('main p[lang=it]')!.getBoundingClientRect().top >= bar;
    });
    expect(seen, 'the statement is still on screen').toBe(true);
    await expect(page.locator('main').getByText(EN.wrong)).toBeInViewport({ ratio: 1 });
    // the "true on the same rule" card (D-56) sits under the Why: Italian statement, VERO in ink, never wider than the panel
    const card = page.locator('[data-same-rule]');
    if ((await card.count()) > 0) {
      await expect(card.getByText('True, on the same rule')).toBeVisible();
      await expect(card.locator('p[lang=it]')).toHaveCount(1);
      const fits = await card.evaluate((c) => {
        const panel = c.closest('section')!.getBoundingClientRect();
        const r = c.getBoundingClientRect();
        const vero = Array.from(c.querySelectorAll('span[lang=it]')).find((x) => x.textContent === 'VERO');
        return { inside: r.left >= panel.left - 1 && r.right <= panel.right + 1, ink: vero ? getComputedStyle(vero).color : '' };
      });
      expect(fits.inside, 'the card stays inside the verdict panel').toBe(true);
      expect(fits.ink, 'VERO in ink, not the green of a right answer').toBe('rgb(35, 40, 44)');
    }
    noErrors();
  });
