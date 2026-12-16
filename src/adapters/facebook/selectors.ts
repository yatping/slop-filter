/**
 * Every Facebook DOM selector lives here. Facebook generates its class names, so these
 * rely only on roles, aria/data attributes and link patterns, which change far less often.
 * When posts stop being detected, refresh tests/fixtures/facebook-*.html and fix this file.
 */

/** A feed post. Comments are also role="article", but they're nested inside posts and dropped. */
export const POST = [
  '[role="feed"] > div',
  'div[aria-posinset]',
  'div[role="article"]:not([aria-label^="Comment"])',
].join(',');

/** The author link in a post header, most specific first. */
export const AUTHOR_LINK = [
  '[data-ad-rendering-role="profile_name"] a[href]',
  'h2 a[href]',
  'h3 a[href]',
  'h4 a[href]',
  'strong a[href]',
].join(',');

/** The post's own text (not comments). */
export const MESSAGE = [
  '[data-ad-rendering-role="story_message"]',
  '[data-ad-comet-preview="message"]',
  '[data-ad-preview="message"]',
].join(',');

export const REEL_LINK = 'a[href*="/reel/"]';

/**
 * Meta's AI disclosure ("AI info", formerly "Made with AI") shows as a small label in the
 * post header. Matched only against short label elements, never post text.
 * English only for now; add translations here.
 */
export const AI_LABEL_EXACT = /^(AI info|Made with AI)$/i;
export const AI_LABEL_ARIA = /\b(AI info|Made with AI)\b/i;
