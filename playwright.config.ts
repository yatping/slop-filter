import { defineConfig } from '@playwright/test';

/**
 * End-to-end tests against the live YouTube site. They catch YouTube markup changes
 * that the fixture tests can't. Run `npm run test:e2e` (it builds first).
 * Network-dependent, so they run on a weekly schedule in CI, not on every PR.
 */
export default defineConfig({
  testDir: 'e2e',
  timeout: 90_000,
  retries: 1,
  workers: 1,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    locale: 'en-US',
    viewport: { width: 1400, height: 1000 },
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },
});
