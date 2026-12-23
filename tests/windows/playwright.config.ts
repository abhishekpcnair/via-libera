// Windows specs only (stories v0.6 W2, W4): the installed app over CDP on the Windows runner. Not part of the
// default e2e run (playwright.config.ts has testDir tests/e2e). No browser is downloaded and no web server starts.
//   npx playwright test -c tests/windows/playwright.config.ts --grep "W2.4"
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  testMatch: '*.spec.ts',
  outputDir: '../../test-results/windows/pw',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  forbidOnly: !!process.env.CI,
  // 25 check answers and a practice block in the installed app, or a download and an NSIS install
  timeout: 600_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: { trace: 'off', screenshot: 'off' },
});
