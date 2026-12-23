// PWA install evidence (PLAN v0.5, D-33): a valid manifest with our icons, a service worker in control, and no
// installability error from Chromium. Headless Chromium cannot show the install prompt itself, so the browser's own
// installability check (DevTools protocol) stands in for it; one manual install is noted in the test report.
import { expect, test } from '@playwright/test';
import { NET_WAIT, watchErrors, watchHosts } from './flows';

test.use({ serviceWorkers: 'allow' });

test('the web app is installable: manifest, icons, service worker @smoke', async ({ page, context }) => {
  const hosts = watchHosts(context);
  const noErrors = watchErrors(page);
  await page.goto('./');
  await expect(page.getByRole('heading', { level: 1, name: 'Via Libera' })).toBeVisible();

  // the manifest the page links, read as the browser reads it
  const href = await page.locator('link[rel="manifest"]').getAttribute('href');
  expect(href, 'index.html links a manifest').toBeTruthy();
  const manifestUrl = new URL(href as string, page.url()).href;
  const res = await page.request.get(manifestUrl);
  expect(res.ok()).toBe(true);
  const m = (await res.json()) as {
    name: string;
    short_name: string;
    start_url: string;
    scope: string;
    display: string;
    theme_color: string;
    background_color: string;
    icons: { src: string; sizes: string; type: string; purpose?: string }[];
  };
  expect(m.name).toBe('Via Libera');
  expect(m.short_name).toBe('Via Libera');
  expect(m.display).toBe('standalone');
  expect(m.theme_color).toMatch(/^#[0-9a-f]{6}$/i);
  expect(m.background_color).toMatch(/^#[0-9a-f]{6}$/i);
  // start_url and scope are the base path the build was made for ('/' here, '/via-libera/' on Pages)
  const base = new URL('./', page.url()).pathname;
  expect(m.start_url).toBe(base);
  expect(m.scope).toBe(base);

  // 192, 512 and a maskable 512, each a real PNG of the size it claims
  const want = [
    ['192x192', 'any'],
    ['512x512', 'any'],
    ['512x512', 'maskable'],
  ];
  for (const [sizes, purpose] of want) {
    const icon = m.icons.find((i) => i.sizes === sizes && (i.purpose ?? 'any') === purpose);
    expect(icon, `an icon ${sizes} ${purpose}`).toBeTruthy();
    expect(icon?.type).toBe('image/png');
    const url = new URL(icon?.src as string, manifestUrl).href;
    const size = await page.evaluate(async (u) => {
      const b = await createImageBitmap(await (await fetch(u)).blob());
      return `${b.width}x${b.height}`;
    }, url);
    expect(size, `${icon?.src} is ${sizes}`).toBe(sizes);
  }

  // a service worker controls the page once its precache is complete
  await expect
    .poll(() => page.evaluate(() => navigator.serviceWorker.controller !== null), { timeout: NET_WAIT.worker, message: 'a service worker controls the page' })
    .toBe(true);

  // Chromium's own verdict: no installability error, and it parsed the manifest without errors
  const cdp = await context.newCDPSession(page);
  const parsed = (await cdp.send('Page.getAppManifest')) as { url: string; errors: { message: string }[] };
  expect(parsed.url).toBe(manifestUrl);
  expect(parsed.errors.map((e) => e.message)).toEqual([]);
  const { installabilityErrors } = (await cdp.send('Page.getInstallabilityErrors')) as {
    installabilityErrors: { errorId: string }[];
  };
  expect(installabilityErrors.map((e) => e.errorId)).toEqual([]);

  hosts.check();
  noErrors();
});
