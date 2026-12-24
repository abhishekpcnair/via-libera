// Stats (D-72, docs/stories/stats-and-back.md): the empty state of a fresh profile, then a seeded history restored
// from a copy, in both languages and both themes, at 1280×800, 1024×640 and 390×844. Screenshots go to
// test-results/stats-shots (not committed) for the UX and SME review.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { setup, watchErrors, welcome } from './flows';

const ROOT = process.cwd();
const SHOTS = join(ROOT, 'test-results', 'stats-shots');
const DAY = 864e5;
const bank = JSON.parse(readFileSync(join(ROOT, 'content', 'quiz.json'), 'utf8')) as { q: unknown[][] };
const QIDS = bank.q.map((q) => String(q[5]));

/** A seeded rng (mulberry32), so every run restores the same history. */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const localDay = (ts: number) => {
  const d = new Date(ts);
  const p = (v: number) => String(v).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

/** A copy with the check 20 days ago, practice and reviews on 16 of the days since, and a mock every 4 days. */
function seededCopy(lang: 'en' | 'it'): string {
  const r = rng(68);
  const now = Date.now();
  const start = now - 20 * DAY;
  const sessions: unknown[] = [];
  const tests: unknown[] = [];
  const pick = () => QIDS[Math.floor(r() * QIDS.length)]!;
  const check = Array.from({ length: 60 }, pick);
  sessions.push({
    id: 'seed-check', day: localDay(start), start, end: start + 60 * 20000, activeMs: 60 * 20000, kind: 'check', qids: check,
    events: check.map((q, i) => [q, r() < 0.6 ? 1 : 0, 20000, 0, 'c', start + i * 20000, r() < 0.1 ? 1 : 0]),
  });
  for (let d = 19; d >= 0; d--) {
    if (d % 5 === 3) continue;
    const t0 = now - d * DAY - 2 * 3600_000;
    const p = Math.min(0.9, 0.6 + (19 - d) * 0.015);
    const qs = Array.from({ length: 24 }, pick);
    sessions.push({
      id: `seed-p${d}`, day: localDay(t0), start: t0, end: t0 + qs.length * 25000, activeMs: qs.length * 25000, kind: 'practice', qids: qs,
      events: qs.map((q, i) => [q, r() < p ? 1 : 0, 25000, 0, i % 6 === 5 ? 'r' : 'p', t0 + i * 25000, 0]),
    });
    if (d % 4 === 1) {
      const tm = t0 + 3600_000;
      const mq = Array.from({ length: 30 }, pick);
      const ok = mq.map(() => (r() < p + 0.03 ? 1 : 0));
      sessions.push({
        id: `seed-m${d}`, day: localDay(tm), start: tm, end: tm + 30 * 30000, activeMs: 30 * 30000, kind: 'mock', timed: true, qids: mq,
        events: mq.map((q, i) => [q, ok[i], 30000, 0, 'x', tm + i * 30000, 0]),
      });
      tests.push({ id: `seed-m${d}`, date: localDay(tm), errors: ok.filter((x) => !x).length, secs: 900, fresh: true, missedSubs: [] });
    }
  }
  const prefs = [{ id: 'me', lang, setupDone: true, checkState: 'done', minutes: 30, hintsSeen: true, theme: 'system' }];
  return JSON.stringify({ app: 'via-libera', format: 1, exportedAt: now, data: { sessions, tests, prefs, words: [] } });
}

async function restoreSeed(page: Page, lang: 'en' | 'it', dir: string): Promise<void> {
  mkdirSync(dir, { recursive: true });
  const file = join(dir, `seed-${lang}.json`);
  writeFileSync(file, seededCopy(lang));
  await page.goto('./');
  await page.getByTestId('restore-file').setInputFiles(file);
  const dialog = page.getByRole('dialog');
  await dialog.getByRole('button', { name: /^(Restore|Ripristina)$/ }).click();
  await expect(page).toHaveURL(/#\/today$/);
}

const VIEWPORTS = [
  { name: '1280x800', width: 1280, height: 800 },
  { name: '1024x640', width: 1024, height: 640 },
  { name: '390x844', width: 390, height: 844 },
];

test('a fresh profile: the Stats sub-tab shows one card until 25 check answers', async ({ page }) => {
  const errors = watchErrors(page);
  await welcome(page, 'en');
  await setup(page);
  await page.getByRole('button', { name: 'Begin' }).click();
  for (let i = 0; i < 5; i++) await page.getByRole('button', { name: 'VERO', exact: true }).click();
  await page.getByRole('button', { name: 'Pause' }).click();
  await page.getByRole('button', { name: 'Stop for now' }).click();
  await page.goto('./#/progress/stats');
  await expect(page.getByRole('heading', { level: 1, name: 'Stats' })).toBeFocused();
  await expect(page.getByRole('navigation', { name: 'Progress and stats' }).getByRole('link', { name: 'Stats' })).toHaveAttribute('aria-current', 'page');
  await expect(page.getByTestId('stats-start')).toContainText('Your stats start after 25 answers in the check. You have 5.');
  await expect(page.getByRole('button', { name: 'Finish the check' })).toBeVisible();
  mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: join(SHOTS, 'empty-en-light-1280x800.png'), fullPage: true });
  errors();
});

for (const lang of ['en', 'it'] as const) {
  test(`a seeded history in ${lang.toUpperCase()}: every card, its tables, no percentage, axe clean, screenshots`, async ({ page }, info) => {
    const errors = watchErrors(page);
    await restoreSeed(page, lang, info.outputDir);
    const W = lang === 'en'
      ? { progress: 'Progress', stats: 'Stats', link: 'How the app works this out', topics: 'Topics and rules', table: 'Show as a table', pass: /^Out of 10 mocks today, you would pass (about \d+|9 or more|1 or fewer)/, mid: /^About \d+ errors? in a mock$/ }
      : { progress: 'Progressi', stats: 'Statistiche', link: "Come lo calcola l'app", topics: 'Argomenti e regole', table: 'Mostra come tabella', pass: /^Su 10 simulazioni oggi, ne supereresti (circa \d+|9 o più|1 o meno)/, mid: /^Circa \d+ errori? in una simulazione$/ };

    // Progress: the sub-tabs, and the link under the topic bars focuses "Topics and rules" on Stats
    await page.getByRole('navigation').first().getByRole('link', { name: W.progress, exact: true }).click();
    await expect(page.getByRole('navigation', { name: lang === 'en' ? 'Progress and stats' : 'Progressi e statistiche' })).toBeVisible();
    await page.getByRole('link', { name: W.link }).click();
    await expect(page).toHaveURL(/#\/progress\/stats\/topics$/);
    await expect(page.getByRole('heading', { level: 2, name: W.topics })).toBeFocused();
    // the main tab stays marked
    await expect(page.getByRole('link', { name: W.progress, exact: true }).first()).toHaveAttribute('aria-current', 'page');

    const main = page.locator('main');
    await expect(main.getByText(W.mid)).toBeVisible();
    await expect(main.getByText(W.pass)).toBeVisible();
    expect(await main.innerText()).not.toMatch(/%/);
    for (const id of ['stats-exam', 'stats-practice', 'stats-topics', 'stats-mistakes', 'stats-mocks', 'stats-plan', 'stats-guess', 'stats-blind'])
      await expect(page.getByTestId(id)).toBeVisible();
    // every chart is an image with a one-sentence label
    for (const svg of await main.locator('svg[role="img"]').all()) expect((await svg.getAttribute('aria-label'))?.length).toBeGreaterThan(20);
    // more than 300 answers outside the check: the guess card has its verdict
    await expect(page.getByTestId('guess-verdict')).toBeVisible();
    // the exam chart's table
    const exam = page.getByTestId('stats-exam');
    await exam.getByText(W.table).click();
    await expect(exam.getByRole('table')).toBeVisible();
    await exam.getByText(W.table).click();

    for (const scheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme: scheme });
      const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes.length}`)).toEqual([]);
      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        // nothing wider than the window (390px and 200% zoom stack the cards)
        const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        expect(over).toBeLessThanOrEqual(0);
        await page.screenshot({ path: join(SHOTS, `stats-${lang}-${scheme}-${vp.name}.png`), fullPage: true });
        // one picture per card, for a closer look at the charts
        if (vp.name !== '1024x640')
          for (const id of ['stats-exam', 'stats-practice', 'stats-topics', 'stats-mistakes', 'stats-plan', 'stats-guess'])
            await page.getByTestId(id).screenshot({ path: join(SHOTS, 'cards', `${id}-${lang}-${scheme}-${vp.name}.png`) });
      }
      await page.setViewportSize({ width: 1280, height: 800 });
    }
    errors();
  });
}
