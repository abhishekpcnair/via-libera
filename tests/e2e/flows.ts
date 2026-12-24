// Shared steps for the e2e journeys. Every journey starts from a fresh browser context, so a fresh profile.
import { expect, type BrowserContext, type Locator, type Page } from '@playwright/test';

/** True when the journeys run against a site that is already up (PW_BASE_URL, see playwright.config.ts). */
export const REMOTE = !!process.env.PW_BASE_URL;

/** The app's own origin: the only host the web build may reach (D-27, TEST-PLAN "Allowed hosts"). */
export const ORIGIN = new URL(process.env.PW_BASE_URL ?? 'http://127.0.0.1:4173/').origin;

/** Waits that depend on the network: "Begin" waits for the figure precache, the service worker fills its cache. */
export const NET_WAIT = { begin: REMOTE ? 150_000 : 30_000, worker: REMOTE ? 150_000 : 60_000 };

export const CHECK_SIZE = 60;

/** Local YYYY-MM-DD, n days from today. */
export function daysAhead(n: number): string {
  const d = new Date();
  d.setDate(d.getDate() + n);
  const pad = (v: number) => String(v).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Collect console errors and uncaught page errors; call the result at the end of a journey to assert there were none. */
export function watchErrors(page: Page): () => void {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(`console: ${m.text()}`);
  });
  return () => expect(errors, errors.join('\n')).toEqual([]);
}

/**
 * Network log of a whole browser context (pages, popups and the service worker). Call the result at the end of a
 * journey: every request must go to the app's own origin. data: and blob: URLs never leave the device.
 */
export function watchHosts(context: BrowserContext): { urls: () => string[]; check: () => void } {
  const urls: string[] = [];
  context.on('request', (r) => urls.push(r.url()));
  const outside = () => urls.filter((u) => !/^(data|blob):/.test(u) && new URL(u).origin !== ORIGIN);
  return {
    urls: () => urls.slice(),
    check: () => {
      expect(urls.length, 'the network log is empty: the watcher was not attached').toBeGreaterThan(0);
      expect(outside(), `requests outside ${ORIGIN}`).toEqual([]);
    },
  };
}

/** Welcome: pick the language. Lands on Setup. */
export async function welcome(page: Page, lang: 'en' | 'it' = 'en'): Promise<void> {
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Via Libera' })).toBeVisible();
  await page.getByRole('button', { name: lang === 'en' ? /^English/ : /^Italiano/ }).click();
  await expect(page).toHaveURL(/#\/setup$/);
}

export interface SetupChoice {
  /** YYYY-MM-DD; left out = "No date yet". */
  examDate?: string;
  minutes?: 15 | 30 | 45 | 60;
}

/** Setup: keep "No date yet" and 30 minutes (the "skip" path), or pick a date and minutes. Lands on the check intro. */
export async function setup(page: Page, opts: SetupChoice = {}): Promise<void> {
  await expect(page.getByText('Two quick choices. You can change both later in Settings.')).toBeVisible();
  if (opts.examDate) {
    await page.getByRole('radio', { name: 'Pick a date' }).check();
    const [year, month, day] = opts.examDate.split('-').map((x) => String(Number(x))) as [string, string, string];
    const field = page.getByRole('group', { name: 'Exam date', exact: true });
    await field.getByLabel('Day').selectOption(day);
    await field.getByLabel('Month').selectOption(month);
    await field.getByLabel('Year').selectOption(year);
  }
  if (opts.minutes) await page.getByRole('radio', { name: `${opts.minutes} minutes`, exact: true }).check();
  await page.getByRole('button', { name: 'Start the check' }).click();
  await expect(page).toHaveURL(/#\/check$/);
}

/** The "n of 60" count of the check (it is in the session bar and in a screen-reader line). */
const count = (page: Page, n: number): Locator => page.getByText(`${n} of ${CHECK_SIZE}`, { exact: true }).first();

/**
 * Knowledge check: Begin, then answer every statement (VERO, FALSO and "I don't know" in turn).
 * With all 60 answered the check ends by itself and the Result shows.
 */
export async function knowledgeCheck(page: Page): Promise<void> {
  const begin = page.getByRole('button', { name: 'Begin' });
  await expect(begin).toBeEnabled({ timeout: NET_WAIT.begin });
  await begin.click();
  const choices = ['VERO', 'FALSO', "I don't know"] as const;
  for (let i = 0; i < CHECK_SIZE; i++) {
    await expect(count(page, i + 1)).toBeAttached();
    await page.getByRole('button', { name: choices[i % 3], exact: true }).click();
    if (i + 1 < CHECK_SIZE) await expect(count(page, i + 2)).toBeAttached();
  }
}

/** Result after a full check: the estimate and the fixed lines. */
export async function result(page: Page): Promise<void> {
  await expect(page).toHaveURL(/#\/result$/, { timeout: 20_000 });
  await expect(page.getByText(/^(If you took the exam today|More than 10 errors)/)).toBeVisible();
  await expect(page.getByText('To be safe, aim for about 2 errors or fewer in your mocks.')).toBeVisible();
  await expect(page.getByText('Every number here is an estimate.')).toBeVisible();
}

export const todaySummary = /^\d+ steps?, about \d+ minutes$/;

/** Today as the learner sees the route: the greeting line and every step with its state, reason and size. */
export async function planOf(page: Page): Promise<string[]> {
  await expect(page.getByText(todaySummary)).toBeVisible();
  const steps = page.getByRole('list', { name: "Today's steps" }).getByRole('listitem');
  return [(await page.getByText(todaySummary).textContent()) ?? '', ...(await steps.allTextContents())];
}

export async function toToday(page: Page): Promise<void> {
  await page.getByRole('button', { name: "See today's plan" }).click();
  await expect(page).toHaveURL(/#\/today$/);
  await expect(page.getByText(todaySummary)).toBeVisible();
}

export const hint = (page: Page): Locator => page.getByRole('complementary', { name: 'Hint' });

/** The three first-run hints on Today (D-30), closed one after another with "Got it". */
export async function tour(page: Page): Promise<void> {
  const texts = [
    'This is your next step. Do the steps in order.',
    'This says why the coach chose it.',
    'The Progress tab shows how close you are to the exam.',
  ];
  for (const [i, text] of texts.entries()) {
    await expect(hint(page)).toHaveCount(1);
    await expect(hint(page)).toContainText(`Hint ${i + 1} of 3:`);
    await expect(hint(page)).toContainText(text);
    await hint(page).getByRole('button', { name: 'Got it' }).click();
  }
  await expect(hint(page)).toHaveCount(0);
}

/** Fresh profile through to Today: Welcome in English, Setup, the full check, Result, Today, the tour. */
export async function firstRun(page: Page, opts: SetupChoice = {}): Promise<void> {
  await welcome(page, 'en');
  await setup(page, opts);
  await knowledgeCheck(page);
  await result(page);
  await toToday(page);
  await tour(page);
}

/** A tab of the top bar (the four tabs, and the gear for Settings). */
export async function tab(page: Page, name: string): Promise<void> {
  await page.getByRole('banner').getByRole('link', { name, exact: true }).click();
}

/** Start the first step of Today's plan; lands in a practice session. */
export async function startFirstStep(page: Page): Promise<void> {
  await page.getByRole('list', { name: /^(Today's steps|Le tappe di oggi)$/ }).getByRole('button').first().click();
  await expect(page).toHaveURL(/#\/session$/);
}

export interface SessionWords {
  wrong: RegExp;
  next: string;
}
export const EN: SessionWords = { wrong: /^Not right\. The answer is FALSO\.$/, next: 'Next' };
export const IT: SessionWords = { wrong: /^Non è giusto\. La risposta è FALSO\.$/, next: 'Avanti' };

/** The verdict line under the answer buttons, after an answer in practice. */
export const verdict = (page: Page): Locator => page.locator('main').getByText(/^(Correct\.|Not right\.|Giusto\.|Non è giusto\.) /);

/**
 * In a practice session, answer VERO until a statement turns out to be false (a wrong answer).
 * Returns true with the wrong verdict on screen, false if the block ended first.
 */
export async function answerUntilWrong(page: Page, words: SessionWords, max = 30): Promise<boolean> {
  for (let i = 0; i < max; i++) {
    await page.getByRole('button', { name: 'VERO', exact: true }).click();
    await expect(verdict(page)).toBeVisible();
    if (words.wrong.test((await verdict(page).textContent()) ?? '')) return true;
    const next = page.getByRole('button', { name: words.next, exact: true });
    if (!(await next.isVisible())) return false; // the last statement shows "Finish" instead
    await next.click();
    await expect(verdict(page)).toHaveCount(0);
  }
  return false;
}

/** Go on to the next statement after a verdict. */
export async function next(page: Page, words: SessionWords): Promise<void> {
  await page.getByRole('button', { name: words.next, exact: true }).click();
  await expect(verdict(page)).toHaveCount(0);
}

/** Answer VERO through the rest of a practice block (Next, then Finish) until its end card; then back to Today. */
export async function finishBlock(page: Page): Promise<void> {
  const back = page.getByRole('button', { name: 'Back to today' });
  const go = page.getByRole('button', { name: /^(Next|Finish)$/ });
  for (let i = 0; i < 60 && !(await back.isVisible()); i++) {
    await page.getByRole('button', { name: 'VERO', exact: true }).click();
    const last = (await go.textContent()) === 'Finish';
    await go.click();
    if (last) await expect(back).toBeVisible();
  }
  await expect(back).toBeVisible();
}

/** Open the mock from the Practice tab: the confirm card, or the running mock when one is open. */
export async function toMock(page: Page): Promise<void> {
  await tab(page, 'Practice');
  // with a mock running the button says how long is left (G1 U-07)
  await page.getByRole('button', { name: /^(Go to the mock|Continue: \d+ minutes? left)$/ }).click();
  await expect(page).toHaveURL(/#\/mock$/);
}
