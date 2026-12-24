// Journey 4 (report part, TEST-PLAN; D-16, UI-SPEC 5.6): "This explanation looks wrong" opens a sheet. "Tell us on
// GitHub" builds a prefilled issue URL: only the URL is checked here, GitHub is never opened (window.open is stubbed
// and any request to another host fails the network log). "Hide this explanation for me" hides the Why and sends nothing.
import { expect, test, type Page } from '@playwright/test';
import { EN, answerUntilWrong, firstRun, next, startFirstStep, watchErrors, watchHosts } from './flows';

const ISSUES = 'https://github.com/abhishekpcnair/via-libera/issues/new';

/** Stub window.open so the issue page is never loaded; the URL handed to it is kept on window. */
async function stubOpen(page: Page): Promise<void> {
  await page.evaluate(() => {
    const w = window as unknown as { __opened: string[] };
    w.__opened = [];
    window.open = (url?: string | URL) => {
      w.__opened.push(String(url));
      return null;
    };
  });
}
const opened = (page: Page) => page.evaluate(() => (window as unknown as { __opened: string[] }).__opened);

/** Answer until a wrong answer whose Why is open. */
async function wrongWithWhy(page: Page): Promise<void> {
  for (let i = 0; i < 6; i++) {
    expect(await answerUntilWrong(page, EN), 'the block ended before a wrong answer with a Why').toBe(true);
    if ((await page.locator('details[open] [data-why-body]').count()) > 0) return;
    await next(page, EN);
  }
  throw new Error('no wrong answer with a Why in 6 tries');
}

test('"This explanation looks wrong": the prefilled issue URL, and Hide sends nothing @full', async ({ page, context }) => {
  const hosts = watchHosts(context);
  const noErrors = watchErrors(page);
  await firstRun(page);
  await startFirstStep(page);
  await stubOpen(page);

  await wrongWithWhy(page);
  const report = page.getByRole('button', { name: 'This explanation looks wrong' });
  await report.click();
  const sheet = page.getByRole('dialog', { name: 'This explanation looks wrong' });
  await expect(sheet).toBeVisible();
  await expect(sheet.getByText('The GitHub page already holds the question number, the version of the explanations, the language and the app version. Nothing is sent until you post it yourself.')).toBeVisible();
  // opening the sheet sends nothing
  expect(await opened(page)).toEqual([]);

  await sheet.getByRole('button', { name: 'Report the mistake (needs a free GitHub account)' }).click();
  await expect(sheet).toBeHidden();
  const urls = await opened(page);
  expect(urls).toHaveLength(1);
  const url = new URL(urls[0]!);
  expect(`${url.origin}${url.pathname}`).toBe(ISSUES);
  expect([...url.searchParams.keys()].sort()).toEqual(['body', 'title']);
  const title = url.searchParams.get('title') ?? '';
  const qid = title.match(/^Explanation looks wrong: (\S+)$/)?.[1];
  expect(qid, `title "${title}"`).toBeTruthy();
  const body = (url.searchParams.get('body') ?? '').split('\n');
  const fields = Object.fromEntries(body.map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
  expect(fields['Question']).toBe(qid);
  expect(fields['Language']).toBe('en');
  expect(fields['App version']).toMatch(/^(dev|\d+\.\d+\.\d+(-[\w.]+)?)$/);
  // D-16 lists four fields: statement id, pack name, language, app version. Nothing else is sent.
  expect.soft(Object.keys(fields).sort(), 'D-16: the issue holds the pack name too').toEqual(['App version', 'Language', 'Pack', 'Question']);
  expect(Object.keys(fields).every((k) => ['App version', 'Language', 'Pack', 'Question'].includes(k)), `extra fields in: ${body.join(' | ')}`).toBe(true);
  expect(url.searchParams.get('body')?.length ?? 0, 'the body holds only the short fields').toBeLessThan(200);

  // Hide: the Why goes for this statement, nothing is opened, nothing is sent
  await report.click();
  await expect(sheet).toBeVisible();
  await sheet.getByRole('button', { name: 'Hide this explanation for me' }).click();
  await expect(sheet).toBeHidden();
  await expect(page.locator('details[data-why]')).toHaveCount(0);
  expect(await opened(page)).toHaveLength(1);

  hosts.check();
  noErrors();
});
