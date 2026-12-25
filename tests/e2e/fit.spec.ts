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

/**
 * w5-r1-ux M1: the same-rule card ends above the fade over "Next", or its heading and two lines are clear of the fade
 * with the verdict line still in view (the statement stays on screen first, D-45). When neither fits without pushing
 * the statement under the session bar, the card starts below the fade, never half behind "Next" (w6 G4).
 */
async function cardPlace(page: Page) {
  return page.locator('[data-same-rule]').evaluate(async (c) => {
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const next = Array.from(document.querySelectorAll('button')).find((b) => /^(Next|Finish)$/.test(b.textContent?.trim() ?? ''));
    const pin = next?.parentElement ?? null;
    const fixed = pin && getComputedStyle(pin).position === 'fixed';
    const fade = fixed ? pin!.getBoundingClientRect().top - 16 : window.innerHeight;
    const bar = document.querySelector('[data-session-bar]')!.getBoundingClientRect().bottom;
    const head = c.querySelector('h2')!.getBoundingClientRect();
    const line = c.closest('section')!.querySelector('p')!.getBoundingClientRect();
    const r = c.getBoundingClientRect();
    const stage = c.closest('section')!.parentElement!.parentElement!.getBoundingClientRect();
    const whole = r.bottom <= fade + 1;
    const head2 = Math.min(head.bottom + 48, r.bottom) <= fade + 1 && line.top >= bar - 1;
    const below = r.top >= fade - 1 && stage.top >= bar - 5;
    return { ok: whole || head2 || below, whole, head: head2, below, top: Math.round(r.top), bottom: Math.round(r.bottom), fade: Math.round(fade), fig: !!c.querySelector('img'), mt: getComputedStyle(c).marginTop, y: Math.round(scrollY), max: document.documentElement.scrollHeight - innerHeight };
  });
}

/**
 * The card is readable once the page has come to rest (B-02): polled, so a slow machine has the time the scroll and the
 * push need, and the place must hold on two reads in a row with the page still, not at one moment of a scroll.
 */
async function cardReadable(page: Page): Promise<void> {
  let last: Awaited<ReturnType<typeof cardPlace>> | null = null;
  await expect
    .poll(
      async () => {
        const place = await cardPlace(page);
        const still = last !== null && last.y === place.y && last.top === place.top;
        last = place;
        if (process.env.VL_FIT_LOG) console.log('same-rule card', JSON.stringify(place));
        return still && place.ok ? 'readable' : JSON.stringify(place);
      },
      { message: 'the same-rule card is readable, not half behind Next', timeout: 10_000, intervals: [100, 200, 300, 500] },
    )
    .toBe('readable');
}

/** Wait until the page has stopped scrolling: the same scroll position on two reads in a row. */
async function atRest(page: Page): Promise<void> {
  await page.waitForTimeout(200);
  let y = -1;
  await expect
    .poll(async () => {
      const now = await page.evaluate(() => scrollY);
      const still = now === y;
      y = now;
      return still;
    }, { timeout: 10_000, intervals: [150] })
    .toBe(true);
}

/**
 * A phone at the two larger text sizes (M-03): the mock statement is never cut into an inner scroll box. It grows, the
 * page scrolls, and the answers come after its last line. The figure above it is 180px high at most.
 */
async function phoneMisfit(page: Page, text?: string): Promise<string[]> {
  return page.evaluate(async (t) => {
    const p = document.querySelector<HTMLElement>('main p[lang=it]')!;
    if (t) {
      p.textContent = t;
      window.dispatchEvent(new Event('resize'));
    }
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const out: string[] = [];
    if (p.scrollHeight > p.clientHeight + 1 || p.style.maxHeight) out.push(`the statement scrolls in a box (${p.scrollHeight} > ${p.clientHeight})`);
    const group = document.querySelector('main [role=group]')!;
    if (group.getBoundingClientRect().top < p.getBoundingClientRect().bottom - 1) out.push('the answers cover the statement');
    const pinned = group.parentElement!;
    if (getComputedStyle(pinned).position !== 'static') out.push(`the answers are pinned (${getComputedStyle(pinned).position})`);
    const img = document.querySelector<HTMLImageElement>('main figure img');
    if (img && img.getBoundingClientRect().height > 181) out.push(`the figure is ${Math.round(img.getBoundingClientRect().height)}px high`);
    if (document.documentElement.scrollWidth > document.documentElement.clientWidth) out.push('the page scrolls sideways');
    if (document.body.innerText.includes('The statement continues')) out.push('a cue for an inner box');
    return out;
  }, text);
}

for (const [width, height] of [[360, 800], [390, 844]] as const)
  for (const size of ['Large', 'Larger'] as const)
    test(`phone ${width}x${height} at ${size}: the mock statement grows and the page scrolls (M-03) @full`, async ({ page }) => {
      const noErrors = watchErrors(page);
      await page.setViewportSize({ width, height });
      await welcome(page);
      await setup(page);
      await page.getByRole('button', { name: 'Begin' }).click();
      await page.getByRole('button', { name: 'Pause' }).click();
      await page.getByRole('button', { name: 'Stop for now' }).click();
      await page.goto('./#/settings');
      await page.getByRole('radio', { name: size, exact: true }).click();
      await expect(page.locator('html')).toHaveAttribute('data-size', size === 'Large' ? '1' : '2');

      await page.goto('./#/mock');
      await page.getByRole('button', { name: 'Start the mock' }).click();
      let figs = 0;
      for (let i = 0; i < 12; i++) {
        await expect(page.getByText(`Statement ${i + 1} of 30`, { exact: true })).toBeVisible();
        const img = page.locator('main figure img');
        const fig = (await img.count()) > 0;
        if (fig) {
          figs++;
          await expect.poll(() => img.evaluate((e: HTMLImageElement) => e.complete && e.naturalWidth > 0)).toBe(true);
        }
        expect(await phoneMisfit(page), `statement ${i + 1}`).toEqual([]);
        for (const text of (fig ? LONG.fig : LONG.plain).slice(0, 2)) expect(await phoneMisfit(page, text), text).toEqual([]);
        // the answers are reached by scrolling the page
        await page.getByRole('button', { name: 'Next', exact: true }).scrollIntoViewIfNeeded();
        await page.getByRole('button', { name: 'Next', exact: true }).click();
      }
      if (figs === 0) test.info().annotations.push({ type: 'note', description: 'no figure statement in the first 12' });
      await page.getByRole('button', { name: 'Leave the mock' }).click();
      await page.getByRole('button', { name: 'Leave', exact: true }).click();
      await expect(page).toHaveURL(/#\/today$/);
      noErrors();
    });

// the second run is on a CPU 4 times slower, as on a slow phone or a loaded machine, where the push was lost (B-02)
for (const slow of [1, 4])
  test(`normal text 1024x640, English${slow > 1 ? `, CPU ${slow}x slower` : ''}: the same-rule card is reached by the verdict scroll (E7, w5-r1-ux M1, B-02) @full`, async ({ page }) => {
    const noErrors = watchErrors(page);
    test.setTimeout(300_000);
    await page.setViewportSize({ width: 1024, height: 640 });
    await welcome(page);
    await setup(page);
    await page.getByRole('button', { name: 'Begin' }).click();
    await page.getByRole('button', { name: 'Pause' }).click();
    await page.getByRole('button', { name: 'Stop for now' }).click();
    if (slow > 1) await (await page.context().newCDPSession(page)).send('Emulation.setCPUThrottlingRate', { rate: slow });
    const card = page.locator('[data-same-rule]');
    let found = false;
    for (let block = 0; block < 8 && !found; block++) {
      await page.goto('./#/practice');
      await page.getByRole('button', { name: 'Practise this topic' }).click();
      await expect(page).toHaveURL(/#\/session$/);
      while (await answerUntilWrong(page, EN)) {
        if ((await card.count()) > 0) {
          found = true;
          break;
        }
        const go = page.getByRole('button', { name: 'Next', exact: true });
        if (!(await go.isVisible())) break;
        await go.click();
      }
    }
    expect(found, 'a wrong answer brought a same-rule card').toBe(true);
    await cardReadable(page);
    noErrors();
  });

for (const [width, height] of [[1280, 800], [1024, 640]] as const)
  test(`largest text ${width}x${height}: mock and practice fit @full`, async ({ page }) => {
    const noErrors = watchErrors(page);
    test.setTimeout(420_000); // a whole mock, then practice until a same-rule card comes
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

    // practice: after every wrong answer the statement and the verdict are both on screen (D-45), and the run goes on
    // until a wrong answer brings a same-rule card, so the card case is always tried (D-78), not left to the draw
    const card = page.locator('[data-same-rule]');
    let found = false;
    let wrongs = 0;
    for (let block = 0; block < 8 && !found; block++) {
      await page.goto('./#/practice');
      await page.getByRole('button', { name: 'Practise this topic' }).click();
      await expect(page).toHaveURL(/#\/session$/);
      while (await answerUntilWrong(page, EN)) {
        wrongs++;
        await atRest(page); // the smooth scroll, if any
        const seen = await page.evaluate(() => {
          const bar = document.querySelector('[data-session-bar]')!.getBoundingClientRect().bottom;
          const p = document.querySelector('main p[lang=it]')!;
          return { top: Math.round(p.getBoundingClientRect().top), bar: Math.round(bar), text: p.textContent };
        });
        expect(seen.top >= seen.bar, `the statement is still on screen: ${JSON.stringify(seen)}`).toBe(true);
        await expect(page.locator('main').getByText(EN.wrong)).toBeInViewport({ ratio: 1 });
        if ((await card.count()) > 0) {
          found = true;
          break;
        }
        const go = page.getByRole('button', { name: 'Next', exact: true });
        if (!(await go.isVisible())) break;
        await go.click();
      }
    }
    expect(wrongs, 'a wrong answer was tried').toBeGreaterThan(0);
    expect(found, 'a wrong answer brought a same-rule card').toBe(true);
    // the "true on the same rule" card (D-56) sits under the Why: Italian statement, VERO in ink, never wider than the panel
    {
      await expect(card.getByText('Another statement on the same topic')).toBeVisible();
      await expect(card.locator('p[lang=it]')).toHaveCount(1);
      const fits = await card.evaluate((c) => {
        const panel = c.closest('section')!.getBoundingClientRect();
        const r = c.getBoundingClientRect();
        const vero = Array.from(c.querySelectorAll('span[lang=it]')).find((x) => x.textContent === 'VERO');
        return { inside: r.left >= panel.left - 1 && r.right <= panel.right + 1, ink: vero ? getComputedStyle(vero).color : '' };
      });
      expect(fits.inside, 'the card stays inside the verdict panel').toBe(true);
      await cardReadable(page);
      expect(fits.ink, 'VERO in ink, not the green of a right answer').toBe('rgb(35, 40, 44)');
    }
    noErrors();
  });

// M-03 (D-83, integration): where the mock statement still scrolls in its box, the cue under it is a button that shows
// the whole statement; nothing is pinned then and the page scrolls. The next statement starts boxed again.
test('larger text 1024x640: the "continues" cue expands the mock statement (M-03) @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  await page.setViewportSize({ width: 1024, height: 640 });
  await welcome(page);
  await setup(page);
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Stop for now' }).click();
  await page.goto('./#/settings');
  await page.getByRole('radio', { name: 'Larger', exact: true }).click();
  await expect(page.locator('html')).toHaveAttribute('data-size', '2');
  await page.goto('./#/mock');
  await page.getByRole('button', { name: 'Start the mock' }).click();
  await expect(page.getByText('Statement 1 of 30', { exact: true })).toBeVisible();
  const cue = page.getByRole('button', { name: /The statement continues/ });
  // the longest statement of the bank twice over in this place (figure or not, as drawn): the bank's longest fit
  // at this size, so a text this long is needed for the box and its cue
  const fig = (await page.locator('main figure img').count()) > 0;
  const long = (fig ? LONG.fig : LONG.plain)[0]!;
  await page.evaluate((t) => {
    document.querySelector<HTMLElement>('main p[lang=it]')!.textContent = t;
    window.dispatchEvent(new Event('resize'));
  }, `${long} ${long}`);
  await expect(cue).toBeVisible();
  const pinPos = () => page.getByRole('button', { name: 'Hand in' }).evaluate((b) => getComputedStyle(b.parentElement!.parentElement!).position);
  const before = await pinPos();
  expect(before).not.toBe('static');
  await cue.click();
  await expect(cue).toHaveCount(0);
  const after = await page.evaluate(() => {
    const p = document.querySelector<HTMLElement>('main p[lang=it]')!;
    return {
      boxed: p.scrollHeight > p.clientHeight + 1,
      focused: document.activeElement === p,
      pageScrolls: document.documentElement.scrollHeight > innerHeight + 2,
    };
  });
  expect(after).toEqual({ boxed: false, focused: true, pageScrolls: true });
  expect(await pinPos()).toBe('static');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText('Statement 2 of 30', { exact: true })).toBeVisible();
  expect(await pinPos()).toBe(before);
  noErrors();
});
