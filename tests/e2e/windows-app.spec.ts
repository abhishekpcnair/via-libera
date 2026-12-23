// The v0.6 Windows screens in a browser (w5-r1 ux B1, qa B1 to B3): the app runs as the Windows app over a stand-in
// Tauri bridge (window.__TAURI_INTERNALS__), so the updater's states can be set from the test. Covered here:
// - Today: the update notice after the goal card (D-29, D-54), not on day one, "Not now" for 7 days;
// - About: Version X, "Check for updates" and every line it can end in, "Update", "The update did not finish";
// - Help: the Windows app's Updates line, and on the web the numbered installer steps (from 0.6.0, D-28) with the
//   link to the stable installer asset (W5).
// With VL_CAPTURE=<dir> each screen is also saved at 1280x800, 1024x640 and 390x844 in EN and IT for the UX review.
// The real updater (Rust, signatures, NSIS) is tested on the Windows runner (tests/windows, release.yml).
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { CHECK_SIZE, daysAhead, knowledgeCheck, result, setup, toToday, tour, watchErrors, welcome } from './flows';

const DAY = 86_400_000;
const SIZES = [
  [1280, 800],
  [1024, 640],
  [390, 844],
] as const;
const CAPTURE = process.env.VL_CAPTURE;
const INSTALLER = 'https://github.com/abhishekpcnair/via-libera/releases/latest/download/ViaLibera-setup.exe';

type Ctl = { check?: 'none' | 'offline' | 'ready' | 'hang'; download?: 'ok' | 'fail'; version?: string };

/** The stand-in bridge: plugin:updater|check, download and install answer as the test says in localStorage. */
async function asWindowsApp(page: Page): Promise<void> {
  await page.addInitScript(() => {
    let id = 1;
    const ctl = (): Record<string, string> => JSON.parse(localStorage.getItem('vl.e2e.update') ?? '{"check":"none"}');
    const never = () => new Promise(() => undefined);
    (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__ = {
      metadata: { currentWindow: { label: 'main' }, currentWebview: { label: 'main', windowLabel: 'main' } },
      transformCallback: () => id++,
      unregisterCallback: () => undefined,
      convertFileSrc: (p: string) => p,
      invoke: async (cmd: string) => {
        const c = ctl();
        if (cmd === 'plugin:updater|check') {
          if (c.check === 'hang') return never();
          if (c.check === 'offline') throw 'error sending request for url (https://github.com/...)';
          if (c.check === 'ready') return { rid: 7, currentVersion: '0.6.0', version: c.version ?? '0.6.1', rawJson: {} };
          return null;
        }
        if (cmd === 'plugin:updater|download') {
          if (c.download === 'fail') throw 'the signature verification failed';
          return 8;
        }
        // on Windows the installer ends the app: here the page just waits
        if (cmd === 'plugin:updater|install' || cmd === 'plugin:process|restart') return never();
        if (cmd === 'plugin:resources|close') return null;
        throw new Error(`unexpected Tauri command ${cmd}`);
      },
    };
  });
}

const setCtl = (page: Page, c: Ctl) => page.evaluate((v) => localStorage.setItem('vl.e2e.update', JSON.stringify(v)), c);

async function shot(page: Page, name: string, lang: string): Promise<void> {
  if (!CAPTURE) return;
  mkdirSync(CAPTURE, { recursive: true });
  const keep = page.viewportSize()!;
  for (const [width, height] of SIZES) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    await page.screenshot({ path: join(CAPTURE, `${lang}-${width}x${height}-${name}.png`) });
  }
  await page.setViewportSize(keep);
}

/** The check with about two seconds per answer, so day one counts as a study day (as in goal-fit.spec.ts). */
async function timedCheck(page: Page): Promise<void> {
  await page.getByRole('button', { name: 'Begin' }).click();
  const choices = ['VERO', 'FALSO', "I don't know"] as const;
  for (let i = 0; i < CHECK_SIZE; i++) {
    await expect(page.getByText(`${i + 1} of ${CHECK_SIZE}`, { exact: true }).first()).toBeAttached();
    await page.clock.fastForward(2000);
    await page.getByRole('button', { name: choices[i % 3], exact: true }).click();
  }
  await result(page);
}

async function language(page: Page, lang: 'en' | 'it'): Promise<void> {
  await page.goto('./#/settings');
  await page.getByRole('radio', { name: lang === 'it' ? 'Italiano' : 'English' }).check();
}

const notice = (page: Page) => page.getByTestId('notice-update');
const route = (page: Page) => page.getByRole('list', { name: /^(Today's steps|Le tappe di oggi)$/ });

test.describe('Windows app screens @full', () => {
  test('Today: the update notice is not shown on day one, then sits in the slot; "Not now" for 7 days', async ({ page }) => {
    const noErrors = watchErrors(page);
    await asWindowsApp(page);
    await page.clock.install();
    await page.goto('./');
    await setCtl(page, { check: 'ready' });
    await welcome(page, 'en');
    await setup(page);
    await timedCheck(page);
    await toToday(page);
    await tour(page);
    // day one: the launch check found 0.6.1, but no notice shows on day one (D-29)
    await expect(page.getByText('A new version is ready.')).toHaveCount(0);
    await shot(page, 'today-day1', 'en');

    const now = await page.evaluate(() => Date.now());
    await page.clock.setSystemTime(now + DAY);
    await page.reload();
    await expect(notice(page)).toBeVisible();
    await expect(notice(page)).toContainText('A new version is ready.');
    await expect(notice(page).getByRole('button', { name: 'Update', exact: true })).toBeVisible();
    // one notice at most: the update comes before the backup and install cards; it sits under the route (D-50)
    await expect(page.getByTestId('notice-backup')).toHaveCount(0);
    await expect(page.getByTestId('notice-goal')).toHaveCount(0);
    const r = (await route(page).boundingBox())!;
    expect((await notice(page).boundingBox())!.y).toBeGreaterThan(r.y);
    await shot(page, 'today-update', 'en');

    await language(page, 'it');
    await page.goto('./#/today');
    await expect(notice(page)).toContainText('È pronta una nuova versione.');
    await expect(notice(page).getByRole('button', { name: 'Aggiorna', exact: true })).toBeVisible();
    await shot(page, 'today-update', 'it');

    // "Non ora": gone now, after a reload, and for 7 days
    await notice(page).getByRole('button', { name: 'Non ora' }).click();
    await expect(notice(page)).toHaveCount(0);
    await expect(page.getByRole('complementary', { name: 'Avviso' })).toHaveCount(0);
    await shot(page, 'today-notnow', 'it');
    await page.reload();
    await expect(route(page)).toBeVisible();
    await expect(notice(page)).toHaveCount(0);
    await page.clock.setSystemTime(now + 7 * DAY);
    await page.reload();
    await expect(route(page)).toBeVisible();
    await expect(notice(page)).toHaveCount(0);
    await page.clock.setSystemTime(now + 8 * DAY + 60_000);
    await page.reload();
    await expect(notice(page)).toBeVisible();
    await language(page, 'en');
    noErrors();
  });

  test('Today: with the goal card, the update notice waits (one notice, goal first, D-29)', async ({ page }) => {
    const noErrors = watchErrors(page);
    await asWindowsApp(page);
    await page.clock.install();
    await page.goto('./');
    await setCtl(page, { check: 'ready' });
    await welcome(page, 'en');
    await setup(page, { examDate: daysAhead(50), minutes: 15 });
    await timedCheck(page);
    await toToday(page);
    await tour(page);
    const now = await page.evaluate(() => Date.now());
    await page.clock.setSystemTime(now + 8 * DAY);
    await page.reload();
    await expect(page.getByTestId('notice-goal')).toBeVisible();
    await expect(notice(page)).toHaveCount(0);
    await shot(page, 'today-goal', 'en');
    await language(page, 'it');
    await page.goto('./#/today');
    await expect(page.getByTestId('notice-goal')).toBeVisible();
    await expect(notice(page)).toHaveCount(0);
    await shot(page, 'today-goal', 'it');
    noErrors();
  });

  for (const lang of ['en', 'it'] as const)
  test(`About (${lang}): Version X, "Check for updates" and every line, "Update" and "The update did not finish"`, async ({ page }) => {
    const noErrors = watchErrors(page);
    await asWindowsApp(page);
    await welcome(page, 'en');
    await setup(page);
    await knowledgeCheck(page);
    await result(page);
    {
      const T =
        lang === 'en'
          ? {
              check: 'Check for updates',
              install: 'Update',
              checking: 'Checking…',
              latest: 'You have the latest version.',
              offline: 'Could not check. Are you online?',
              ready: 'Version 0.6.1 is ready.',
              installing: 'Updating. The app restarts by itself.',
              failed: 'The update did not finish. Your progress is safe. Try again later.',
              version: /^Version \S+$/,
            }
          : {
              check: 'Cerca aggiornamenti',
              install: 'Aggiorna',
              checking: 'Controllo in corso…',
              latest: "Hai già l'ultima versione.",
              offline: 'Controllo non riuscito. Sei connesso a internet?',
              ready: 'La versione 0.6.1 è pronta.',
              installing: "Aggiornamento in corso. L'app si riavvia da sola.",
              failed: "L'aggiornamento non è riuscito. I tuoi progressi sono al sicuro. Riprova più tardi.",
              version: /^Versione \S+$/,
            };
      await language(page, lang);
      const card = page.getByTestId('about-updates');
      const line = card.getByRole('status');
      const open = async (c: Ctl) => {
        await setCtl(page, c);
        await page.goto('./#/about');
        await page.reload();
        await expect(card).toBeVisible();
      };
      await open({ check: 'none' });
      await expect(card.getByText(T.version)).toBeVisible();
      // "Check for updates" is in view without a scroll at the smallest desktop size
      await page.setViewportSize({ width: 1024, height: 640 });
      await expect(card.getByRole('button', { name: T.check })).toBeInViewport({ ratio: 1 });
      await page.setViewportSize({ width: 1280, height: 800 });
      await shot(page, 'about-idle', lang);
      const states: Array<[Ctl, string, string]> = [
        [{ check: 'hang' }, T.checking, 'about-checking'],
        [{ check: 'none' }, T.latest, 'about-latest'],
        [{ check: 'offline' }, T.offline, 'about-offline'],
        [{ check: 'ready' }, T.ready, 'about-ready'],
      ];
      for (const [c, text, name] of states) {
        await open(c);
        await card.getByRole('button', { name: T.check }).click();
        await expect(line).toHaveText(text);
        await expect(page.getByRole('alert')).toHaveCount(0);
        await shot(page, name, lang);
      }
      // the update found is offered again after a relaunch the same day: Update, then the installer runs
      await open({ check: 'ready', download: 'ok' });
      await expect(line).toHaveText(T.ready);
      await card.getByRole('button', { name: T.install, exact: true }).click();
      await expect(line).toHaveText(T.installing);
      await shot(page, 'about-installing', lang);
      // a bad signature: "The update did not finish", no error card, the data still there
      await open({ check: 'ready', download: 'fail' });
      await card.getByRole('button', { name: T.install, exact: true }).click();
      await expect(line).toHaveText(T.failed);
      await expect(page.getByRole('alert')).toHaveCount(0);
      await shot(page, 'about-failed', lang);
      // the app still works after the failed update: the store was opened again
      await page.goto('./#/today');
      await expect(route(page)).toBeVisible();
    }
    noErrors();
  });

  test('Help in the Windows app: the Updates line, no "Get the Windows app" card', async ({ page }) => {
    const noErrors = watchErrors(page);
    await asWindowsApp(page);
    await welcome(page, 'en');
    await setup(page);
    await knowledgeCheck(page);
    await result(page);
    await page.goto('./#/help');
    await expect(page.getByRole('heading', { name: 'Updates' })).toBeVisible();
    await expect(page.getByText(/^The Windows app checks once a day if there is a new version/)).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Get the Windows app' })).toHaveCount(0);
    await shot(page, 'help-app', 'en');
    await language(page, 'it');
    await page.goto('./#/help');
    await expect(page.getByRole('heading', { name: 'Aggiornamenti' })).toBeVisible();
    await shot(page, 'help-app', 'it');
    await language(page, 'en');
    noErrors();
  });
});

test.describe('web build: the Windows screens stay out, Help offers the installer @full', () => {
  test('Help: from Settings in 2 clicks; from 0.6.0 the numbered steps and the stable installer link (W5)', async ({ page }) => {
    const noErrors = watchErrors(page);
    await welcome(page, 'en');
    await setup(page);
    await knowledgeCheck(page);
    await result(page);
    await toToday(page);
    await tour(page);
    // nothing of the updater on the web
    await expect(notice(page)).toHaveCount(0);
    await page.goto('./#/about');
    await expect(page.getByTestId('about-updates')).toHaveCount(0);
    for (const lang of ['en', 'it'] as const) {
      await language(page, lang);
      await page.goto('./#/today');
      await page.getByRole('banner').getByRole('link', { name: lang === 'en' ? 'Settings' : 'Impostazioni', exact: true }).click();
      await page.getByRole('link', { name: lang === 'en' ? 'Help' : 'Aiuto', exact: true }).click();
      await expect(page).toHaveURL(/#\/help$/);
      const card = page.getByRole('region', { name: lang === 'en' ? /^(Get the Windows app|Use it like an app)$/ : /^(Scarica l'app per Windows|Usala come un'app)$/ });
      await expect(card).toBeVisible();
      const download = card.locator(`a[href="${INSTALLER}"]`);
      const published = (await page.getByRole('heading', { name: lang === 'en' ? 'Get the Windows app' : "Scarica l'app per Windows" }).count()) > 0;
      if (published) {
        await expect(download).toHaveCount(1);
        await expect(card.locator('ol > li')).toHaveCount(3);
        await expect(card.getByText(lang === 'en' ? /^The Windows app checks once a day/ : /^L'app Windows controlla una volta al giorno/)).toBeVisible();
        await page.setViewportSize({ width: 1024, height: 640 });
        await download.scrollIntoViewIfNeeded();
        await expect(download).toBeInViewport({ ratio: 1 });
        await page.setViewportSize({ width: 1280, height: 800 });
        await card.scrollIntoViewIfNeeded();
      } else {
        // before 0.6.0 there is no installer to offer (D-28, v05-r2)
        await expect(download).toHaveCount(0);
      }
      await shot(page, published ? 'help-web-steps' : 'help-web', lang);
    }
    await language(page, 'en');
    noErrors();
  });
});
