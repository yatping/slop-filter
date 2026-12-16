import { blockInStorage, expect, openYouTube, test } from './fixtures';

/**
 * A video YouTube labels "Content was made with AI". If it's taken down, replace it with
 * any video showing the "ⓘ AI" badge under its title.
 */
const LABELED_VIDEO = 'https://www.youtube.com/watch?v=ZFpQhheQ2DI';
const SEARCH = 'https://www.youtube.com/results?search_query=ai+generated+cat+video';

const processed = '[data-slop-fp]';

test('search results: finds cards, hides a blocked channel with a reminder, Show reveals it', async ({
  page,
  extension,
}) => {
  await openYouTube(page, SEARCH);
  const videos = page.locator(`ytd-video-renderer${processed}`);
  await expect(videos.first()).toBeAttached({ timeout: 20_000 });

  // Find a card whose channel id was extracted, i.e. the selectors still work.
  const fp = await page
    .locator(processed)
    .evaluateAll((els) => els.map((e) => e.getAttribute('data-slop-fp')!).find((f) => /^(@|UC)/.test(f)));
  expect(fp, 'no card had a channel id: check CHANNEL_LINK in selectors.ts').toBeTruthy();
  const [authorId, authorName] = fp!.split('|');

  await blockInStorage(extension, `youtube:${authorId}`, authorName || authorId!);
  const reminder = page.locator('.slop-filter-reminder').first();
  await expect(reminder).toContainText('Hidden: likely AI');
  await expect(reminder).toContainText('as AI');

  const hidden = page.locator('.slop-filter-hidden');
  const before = await hidden.count();
  await reminder.getByRole('button', { name: 'Show' }).click();
  await expect(hidden).toHaveCount(before - 1);
});

test('watch page: YouTube\'s "ⓘ AI" badge triggers the banner and the channel is remembered', async ({
  page,
  extension,
}) => {
  await openYouTube(page, LABELED_VIDEO);
  const banner = page.locator('.slop-filter-banner');
  await expect(banner).toContainText('Labeled by the platform', { timeout: 20_000 });
  await expect(banner.getByRole('button', { name: 'Block channel' })).toBeVisible();

  const labeled = await extension.evaluate(() => chrome.storage.local.get('labeledAuthors'));
  expect(Object.keys(labeled.labeledAuthors ?? {})).not.toHaveLength(0);

  await banner.getByRole('button', { name: 'Dismiss' }).click();
  await expect(banner).toHaveCount(0);
});

test('watch page sidebar: cards without channel links can be marked and get hidden', async ({ page }) => {
  await openYouTube(page, LABELED_VIDEO);
  const sidebarCard = page.locator(`#secondary ${processed}`).first();
  await expect(sidebarCard).toBeAttached({ timeout: 20_000 });

  const name = (await sidebarCard.getAttribute('data-slop-fp'))!.split('|')[1];
  expect(name, 'sidebar card had no channel name: check CHANNEL_NAME in selectors.ts').toBeTruthy();

  await sidebarCard.hover();
  await sidebarCard.locator('.slop-filter-mark').click({ force: true });
  await expect(page.locator('#secondary .slop-filter-reminder').first()).toContainText(`You marked ${name} as AI`);
});
