import { defineConfig, devices } from '@playwright/test';
import { homedir } from 'node:os';
import { join } from 'node:path';

// Browsers are not downloaded by npm install.
// Locally (WSL) run with PW_LOCAL=1 to reuse the cached Chromium 1140 that matches @playwright/test 1.48.2 (D-26).
// Without PW_LOCAL (CI) Playwright uses the Chromium it installed itself with `npx playwright install chromium`.
const local = process.env.PW_LOCAL === '1' && process.env.PW_USE_BUNDLED !== '1';
const executablePath = local
  ? (process.env.PW_CHROMIUM_PATH ?? join(homedir(), '.cache/ms-playwright/chromium-1140/chrome-linux/chrome'))
  : undefined;

// The journeys run against the production build served by `vite preview` on 4173.
// PW_NO_BUILD=1 serves the dist/ that is already there (a job that just ran `npm run build`).
const serve = 'npx vite preview --host 127.0.0.1 --port 4173 --strictPort';
const command = process.env.PW_NO_BUILD === '1' ? serve : `npx vite build && ${serve}`;

export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: '**/*.spec.ts',
  outputDir: 'test-results/e2e',
  // every journey starts from a fresh browser context (its own IndexedDB), so they can run side by side
  fullyParallel: true,
  workers: process.env.CI ? 2 : 3,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  // a full knowledge check is 60 answers
  timeout: 180_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: 'http://127.0.0.1:4173/',
    locale: 'en-GB',
    timezoneId: 'Europe/Rome',
    acceptDownloads: true,
    // no service worker: each journey reads the build from the server, and "Begin" in the check is not held
    // back by the figure precache (figuresReady() resolves at once without a worker)
    serviceWorkers: 'block',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 800 }, launchOptions: { executablePath } },
    },
  ],
  webServer: {
    command,
    url: 'http://127.0.0.1:4173/',
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
});
