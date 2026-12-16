import { type BrowserContext, chromium, type Page, test as base, type Worker } from '@playwright/test';
import { resolve } from 'node:path';

const EXTENSION_PATH = resolve(import.meta.dirname, '../.output/chrome-mv3');

/** A Chromium instance with the built extension loaded, and its service worker for reading storage. */
export const test = base.extend<{ context: BrowserContext; extension: Worker }>({
  context: async ({}, use) => {
    const context = await chromium.launchPersistentContext('', {
      channel: 'chromium',
      headless: !process.env.HEADED,
      locale: 'en-US',
      viewport: { width: 1400, height: 1000 },
      args: [`--disable-extensions-except=${EXTENSION_PATH}`, `--load-extension=${EXTENSION_PATH}`],
    });
    // Pre-answer YouTube's cookie consent dialog ("Reject all") so it doesn't cover the page.
    await context.addCookies([{ name: 'SOCS', value: 'CAI', domain: '.youtube.com', path: '/' }]);
    await use(context);
    await context.close();
  },
  extension: async ({ context }, use) => {
    const worker = context.serviceWorkers()[0] ?? (await context.waitForEvent('serviceworker'));
    await use(worker);
  },
});

export const expect = test.expect;

/** Block an account the same way the "Mark as AI" button does. */
export async function blockInStorage(extension: Worker, key: string, name: string): Promise<void> {
  await extension.evaluate(
    ([k, n]) => chrome.storage.sync.set({ userBlocklist: { [k]: { name: n, addedAt: Date.now() } } }),
    [key, name] as const,
  );
}

/**
 * Open a YouTube page. If YouTube answers with its bot check (common after many automated
 * loads, and on shared CI IPs), skip the test: that says nothing about our selectors.
 */
export async function openYouTube(page: Page, url: string): Promise<void> {
  await page.goto(url);
  const botCheck =
    page.url().includes('/sorry/') ||
    (await page.getByText(/unusual traffic|not a robot|confirm you.re not a bot/i).count()) > 0;
  test.skip(botCheck, 'YouTube showed a bot check; try again later or from another network');
}

/** Open a public Facebook page signed out, declining optional cookies. */
export async function openFacebook(page: Page, url: string): Promise<void> {
  await page.goto(url);
  await page
    .getByRole('button', { name: /decline optional cookies/i })
    .first()
    .click({ timeout: 8_000 })
    .catch(() => {});
  const blocked = page.url().includes('/login') || page.url().includes('checkpoint');
  test.skip(blocked, 'Facebook required a login for this page; try again later or from another network');
}
