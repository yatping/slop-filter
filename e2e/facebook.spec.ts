import { blockInStorage, expect, openFacebook, test } from './fixtures';

/** A public page that shows posts without logging in. */
const PUBLIC_PAGE = 'https://www.facebook.com/NASA';

test('public page: reads post authors, hides a blocked page with reminders', async ({ page, extension }) => {
  await openFacebook(page, PUBLIC_PAGE);
  const post = page.locator('[data-slop-fp]').first();
  await expect(post, 'no post detected: check POST/AUTHOR_LINK in adapters/facebook/selectors.ts').toBeAttached({
    timeout: 20_000,
  });

  const [authorId, authorName] = (await post.getAttribute('data-slop-fp'))!.split('|');
  expect(authorId).toBe('nasa');
  expect(authorName).toBeTruthy();

  await blockInStorage(extension, 'facebook:nasa', authorName!);
  const reminder = page.locator('.slop-filter-reminder').first();
  await expect(reminder).toContainText('Hidden: ');
  await expect(reminder).toContainText(`You marked ${authorName} as AI`);
});
