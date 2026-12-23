// About's "Updates" card, read the same way in the installed app (tests/windows) and in the browser over the stand-in
// Tauri bridge (tests/e2e/windows-app.spec.ts), so the update steps are tried on Linux before a tag (w5-r2-qa B1, B2).
// No Node side effects here: tests/e2e imports it.
import { expect, type Page } from '@playwright/test';

/** The English lines of About's Updates card (S0 strings, W3). */
export const UPDATE = {
  check: 'Check for updates',
  install: 'Update',
  checking: 'Checking…',
  latest: 'You have the latest version.',
  offline: 'Could not check. Are you online?',
  ready: 'A new version is ready.',
  readyVersion: (v: string) => `Version ${v} is ready.`,
  installing: 'Updating. The app restarts by itself.',
  failed: 'The update did not finish. Your progress is safe. Try again later.',
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** A line a check or an install ends in (not "Checking…", not empty). */
const RESULT = new RegExp(`^(${[UPDATE.latest, UPDATE.offline, UPDATE.failed].map(esc).join('|')}|Version \\S+ is ready\\.)$`);

/** What About shows now, without pressing anything: which button, and the status line ('' when idle). */
export async function aboutUpdateLine(page: Page): Promise<{ button: 'check' | 'update' | 'none'; line: string }> {
  const card = page.getByTestId('about-updates');
  await expect(card).toBeVisible();
  const button = (await card.getByRole('button', { name: UPDATE.install, exact: true }).count())
    ? 'update'
    : (await card.getByRole('button', { name: UPDATE.check, exact: true }).count())
      ? 'check'
      : 'none';
  return { button, line: ((await card.getByRole('status').textContent()) ?? '').trim() };
}

/**
 * On About: the update the app offers. Reads the state About is in first (w5-r2-qa B1, B2):
 * - "Update" is shown ("Version X is ready.", found by the launch check or by an earlier check today, or "The update
 *   did not finish"): its line is the answer, and "Check for updates" is not pressed (About does not show it then).
 * - otherwise a running check is waited out, "Check for updates" is pressed, and the line it ends in is the answer.
 */
export async function updateOffered(page: Page): Promise<string> {
  const card = page.getByTestId('about-updates');
  await expect(card).toBeVisible();
  const check = card.getByRole('button', { name: UPDATE.check, exact: true });
  const install = card.getByRole('button', { name: UPDATE.install, exact: true });
  const line = card.getByRole('status');
  const text = async () => ((await line.textContent()) ?? '').trim();
  // a launch or daily check may be running: "Check for updates" is disabled until it ends
  await expect
    .poll(
      async () =>
        (await install.count()) > 0 ||
        // the button is never `disabled` (it keeps the focus, w5-r2-ux N1): aria-disabled says a check is running
        ((await check.count()) > 0 && (await check.isEnabled()) && (await check.getAttribute('aria-disabled')) !== 'true'),
      { timeout: 120_000 },
    )
    .toBe(true);
  if ((await install.count()) === 0) {
    const before = await text();
    // the state can still turn to "ready" between the look and the press: then the button is gone, and the line decides
    const pressed = await check.click({ timeout: 5_000 }).then(
      () => true,
      () => false,
    );
    // a line from an earlier check is still there until this one ends; a check that ends in the same line leaves it
    if (pressed && before) await expect.poll(text, { timeout: 15_000 }).not.toBe(before).catch(() => undefined);
  }
  await expect.poll(async () => RESULT.test(await text()), { timeout: 120_000 }).toBe(true);
  return text();
}
