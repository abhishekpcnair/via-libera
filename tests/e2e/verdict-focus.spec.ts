/// <reference lib="dom" />
// After a wrong answer in practice (UI-SPEC 5.6, 11; US-18): every control of the verdict panel that takes focus is
// clear of the pinned "Next" and its fade, so its focus ring is seen, and the open Why is read in full above the fade.
// Both window sizes, all three text sizes.
import { expect, test, type Page } from '@playwright/test';
import { answerUntilWrong, EN, setup, verdict, watchErrors, welcome } from './flows';

/** Height of the fade above the pinned "Next" (Session.tsx FADE). */
const FADE = 32;

/** Where the focused element sits; null when focus is outside the verdict panel. */
async function focusPlace(page: Page) {
  return page.evaluate(async (fade) => {
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    const el = document.activeElement as HTMLElement | null;
    const panel = document.querySelector('main section');
    if (!el || !panel?.contains(el)) return null;
    const r = el.getBoundingClientRect();
    const next = Array.from(document.querySelectorAll('main button')).find((b) => /^(Next|Finish)$/.test(b.textContent ?? ''));
    const floor = next ? next.parentElement!.getBoundingClientRect().top - fade : innerHeight;
    const bar = document.querySelector('[data-session-bar]')!.getBoundingClientRect().bottom;
    return { name: (el.textContent ?? '').trim().slice(0, 40), covered: r.bottom > floor + 1 || r.top < bar - 1 };
  }, FADE);
}

for (const [width, height] of [[1280, 800], [1024, 640]] as const)
  for (const size of ['Normal', 'Large', 'Larger'] as const)
    test(`verdict panel focus and Why ${width}x${height} at ${size} @full`, async ({ page }) => {
      const noErrors = watchErrors(page);
      await page.setViewportSize({ width, height });
      await welcome(page);
      await setup(page);
      await page.getByRole('button', { name: 'Begin' }).click();
      await page.getByRole('button', { name: 'Pause' }).click();
      await page.getByRole('button', { name: 'Stop for now' }).click();
      await page.goto('./#/settings');
      await page.getByRole('radio', { name: size, exact: true }).click();
      await expect(page.locator('html')).toHaveAttribute('data-size', String(['Normal', 'Large', 'Larger'].indexOf(size)));

      await page.goto('./#/practice');
      await page.getByRole('button', { name: 'Practise this topic' }).click();
      await expect(page).toHaveURL(/#\/session$/);

      let checked = 0;
      let focused = 0;
      for (let round = 0; round < 3 && checked < 2; round++) {
        if (!(await answerUntilWrong(page, EN))) break;
        await page.waitForTimeout(400); // the smooth scroll, if any
        const why = page.locator('details[open] [data-why-body]');
        if ((await why.count()) > 0) {
          // the open Why is read in full above the fade over "Next"
          const clear = await page.evaluate((fade) => {
            const body = document.querySelector('details[open] [data-why-body]')!.getBoundingClientRect();
            const next = Array.from(document.querySelectorAll('main button')).find((b) => /^(Next|Finish)$/.test(b.textContent ?? ''))!;
            return body.bottom <= next.parentElement!.getBoundingClientRect().top - fade + 1;
          }, FADE);
          expect(clear, 'the Why ends above the fade over Next').toBe(true);
          checked++;
        }
        // walk back from "Next" through the panel: each focused control is clear of the pinned block (the figure button
        // of a "true on the same rule" card, D-56, comes first when there is one)
        // "Finish" when the wrong answer was the block's last statement
        await expect(page.getByRole('button', { name: /^(Next|Finish)$/ })).toBeFocused();
        for (let i = 0; i < 4; i++) {
          await page.keyboard.press('Shift+Tab');
          const at = await focusPlace(page);
          if (!at) break;
          focused++;
          expect(at.covered, `"${at.name}" is covered`).toBe(false);
        }
        // and forward again into "Next"
        for (let i = 0; i < 4; i++) {
          await page.keyboard.press('Tab');
          const at = await focusPlace(page);
          if (at) expect(at.covered, `"${at.name}" is covered`).toBe(false);
        }
        const nextBtn = page.getByRole('button', { name: EN.next, exact: true });
        if (!(await nextBtn.isVisible())) break;
        await nextBtn.click();
      }
      expect(checked, 'wrong answers with an open Why').toBeGreaterThan(0);
      expect(focused, 'controls of the panel reached with the keyboard').toBeGreaterThan(0);
      noErrors();
    });

// M-10, m-22, m-23: the first statement of a practice block takes focus, as in the check (D-70), so V answers at once,
// with no click and no Tab first. A keyboard user sees the focus ring on it. The session bar's exit has a 44px hit area.
test('practice: Start, V, verdict on the first statement, with the focus ring for the keyboard (M-10, m-22) @full', async ({ page }) => {
  const noErrors = watchErrors(page);
  await page.setViewportSize({ width: 1024, height: 640 });
  await welcome(page);
  await setup(page);
  await page.getByRole('button', { name: 'Begin' }).click();
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Stop for now' }).click();

  await page.goto('./#/practice');
  // from the keyboard: Tab to "Practise this topic" and Enter
  const start = page.getByRole('button', { name: 'Practise this topic' });
  await start.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(start).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#\/session$/);
  const text = page.locator('main p[lang=it]').first();
  await expect(text).toBeFocused();
  const ring = await text.evaluate((p) => ({ visible: p.matches(':focus-visible'), style: getComputedStyle(p).outlineStyle, width: getComputedStyle(p).outlineWidth }));
  expect(ring, 'the statement shows the focus ring to a keyboard user').toEqual({ visible: true, style: 'solid', width: '2px' });

  // the exit's hit area is 44px high (m-23), though it is drawn 32px high
  const hit = await page.getByRole('button', { name: 'Pause' }).evaluate((b) => {
    const r = b.getBoundingClientRect();
    const x = r.left + r.width / 2;
    let top = r.top;
    while (top > r.top - 12 && b.contains(document.elementFromPoint(x, top - 1))) top--;
    let bottom = r.bottom;
    while (bottom < r.bottom + 12 && b.contains(document.elementFromPoint(x, bottom))) bottom++;
    return Math.round(bottom - top);
  });
  expect(hit, 'the hit area of Pause').toBeGreaterThanOrEqual(44);

  await page.keyboard.press('v');
  await expect(verdict(page)).toBeVisible();
  await expect(page.getByRole('button', { name: 'VERO', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: EN.next, exact: true })).toBeFocused();
  // Enter goes on, and the next statement takes focus again
  await page.keyboard.press('Enter');
  await expect(verdict(page)).toHaveCount(0);
  await expect(text).toBeFocused();
  await page.keyboard.press('f');
  await expect(verdict(page)).toBeVisible();
  noErrors();
});
