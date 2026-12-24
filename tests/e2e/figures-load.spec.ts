// First visit on a phone (D-65, the Reddit report "stuck on Preparo le figure"): "Begin" never waits for the offline
// cache. A progress bar counts the files saved for use without internet, a failed install says so at once, and the
// check runs with its figures from the network. Mobile emulation (Pixel 5, iPhone 13 in Chromium). A small proxy in
// front of the preview server slows every request or fails one figure, for the page and its service worker alike
// (a page-level throttle does not reach the worker).
import http from 'node:http';
import type { AddressInfo } from 'node:net';
import { devices, expect, test, type Page } from '@playwright/test';
import { ORIGIN, setup } from './flows';

test.use({ serviceWorkers: 'allow' });
// the proxy speaks plain http: a local preview server (also one given in PW_BASE_URL), not the live site
test.skip(ORIGIN.startsWith('https:'), 'needs a local preview server');

interface Proxy {
  url: string;
  close: () => Promise<void>;
}

/** latency per request (ms), bandwidth (bytes/s, 0 = no cap), and a path that answers 500. */
function proxy(latency: number, bps: number, fail?: string): Promise<Proxy> {
  const target = new URL(ORIGIN);
  const server = http.createServer((req, res) => {
    setTimeout(() => {
      if (fail && (req.url ?? '').split('?')[0]?.endsWith(fail)) {
        res.writeHead(500).end();
        return;
      }
      const up = http.request({ host: target.hostname, port: target.port, path: req.url, method: req.method, headers: { ...req.headers, host: target.host } }, (r) => {
        res.writeHead(r.statusCode ?? 502, r.headers);
        if (!bps) return void r.pipe(res);
        r.on('data', (c: Buffer) => {
          r.pause();
          res.write(c);
          setTimeout(() => r.resume(), (c.length / bps) * 1000);
        });
        r.on('end', () => res.end());
      });
      up.on('error', () => res.writeHead(502).end());
      req.pipe(up);
    }, latency);
  });
  return new Promise((resolve) =>
    server.listen(0, '127.0.0.1', () =>
      resolve({
        url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/`,
        close: () => new Promise((r) => (server.closeAllConnections(), server.close(() => r()))),
      }),
    ),
  );
}

/** Welcome in English and Setup's skip path, through the proxy; lands on the check intro. */
async function toCheck(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await page.getByRole('button', { name: /^English/ }).click();
  await setup(page);
}

const phone = (name: 'Pixel 5' | 'iPhone 13') => {
  // the device's viewport, touch and user agent; the browser stays the project's Chromium
  const d: Partial<(typeof devices)[string]> = { ...devices[name] };
  delete d.defaultBrowserType;
  return d;
};

const bar = (page: Page) => page.getByRole('progressbar', { name: 'Files saved for use without internet' });
const now = (page: Page) => bar(page).getAttribute('aria-valuenow').then(Number);

test.describe('first visit on a phone', () => {
  test.describe('normal network', () => {
    test.use(phone('Pixel 5'));
    test('Begin at once, the bar fills, then the app is ready offline', async ({ page }, info) => {
      const px = await proxy(20, 0);
      try {
        await toCheck(page, px.url);
        await expect(page.getByRole('button', { name: 'Begin' })).toBeEnabled({ timeout: 1_000 });
        await page.screenshot({ path: info.outputPath('pixel-normal-intro.png') });
        await expect.poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null), { timeout: 90_000 }).toBe(true);
        await expect(bar(page)).toHaveCount(0);
        await expect(page.getByText(/^(You can begin now|Saving is slow)/)).toHaveCount(0);
        await page.getByRole('button', { name: 'Begin' }).click();
        await expect(page.getByText('1 of 60', { exact: true }).first()).toBeAttached();
      } finally {
        await px.close();
      }
    });
  });

  test.describe('slow network', () => {
    test.use(phone('iPhone 13'));
    test('Begin at once; the bar moves with n of N files; the check runs on network figures', async ({ page }, info) => {
      // about a slow 3G link: 300 ms a request, 60 KB/s
      const px = await proxy(300, 60_000);
      try {
        await toCheck(page, px.url);
        const begin = page.getByRole('button', { name: 'Begin' });
        await expect(begin).toBeEnabled({ timeout: 1_000 });
        await expect(bar(page)).toBeVisible({ timeout: 15_000 });
        await expect(bar(page)).toHaveAttribute('aria-valuemax', /^\d{3}$/);
        const total = Number(await bar(page).getAttribute('aria-valuemax'));
        expect(total).toBeGreaterThan(400);
        await expect(page.getByText(new RegExp(`^Saving the app for use without internet: \\d+ of ${total} files\\.$`))).toBeVisible();
        const first = await now(page);
        await expect.poll(() => now(page), { timeout: 30_000, message: 'the bar moves' }).toBeGreaterThan(first);
        await expect(bar(page)).toHaveAttribute('aria-valuetext', new RegExp(`^\\d+ of ${total} files$`));
        await page.screenshot({ path: info.outputPath('iphone-slow-intro.png') });
        await begin.click();
        await expect(page.getByText('1 of 60', { exact: true }).first()).toBeAttached({ timeout: 30_000 });
        await page.screenshot({ path: info.outputPath('iphone-slow-check.png') });
      } finally {
        await px.close();
      }
    });
  });

  test.describe('one figure fails', () => {
    test.use(phone('Pixel 5'));
    test('a failed install says so at once, and Begin works', async ({ page, request }, info) => {
      // the first figure the precache asks for answers 500, so the whole install fails early
      const sw = await (await request.get(`${ORIGIN}/sw.js`)).text();
      const fig = /url:"(content\/fig\/\d+\.svg)"/.exec(sw)?.[1];
      expect(fig, 'a figure in the precache manifest').toBeTruthy();
      const px = await proxy(20, 0, fig);
      try {
        await toCheck(page, px.url);
        const begin = page.getByRole('button', { name: 'Begin' });
        await expect(begin).toBeEnabled({ timeout: 1_000 });
        await expect(page.getByRole('status').filter({ hasText: /^The app could not be saved for use without internet\. You can begin anyway/ })).toBeVisible({ timeout: 60_000 });
        await expect(bar(page)).toHaveCount(0);
        expect(await page.evaluate(() => navigator.serviceWorker.controller)).toBeNull();
        await page.screenshot({ path: info.outputPath('pixel-failed-intro.png') });
        await begin.click();
        await expect(page.getByText('1 of 60', { exact: true }).first()).toBeAttached();
      } finally {
        await px.close();
      }
    });
  });
});
