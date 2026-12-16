/**
 * Every YouTube DOM selector lives here. When YouTube changes its markup, this is
 * the file to fix; tests/fixtures/youtube-*.html should be refreshed to match.
 */

/** Video/Short cards across home, subscriptions, search, channel pages and the watch sidebar. */
export const CARD = [
  'ytd-rich-item-renderer', // home & subscriptions grid
  'ytd-video-renderer', // search results
  'ytd-grid-video-renderer', // channel pages (older layout)
  'ytd-compact-video-renderer', // watch sidebar (older layout)
  'yt-lockup-view-model', // newer card layout used in many places
  'ytd-reel-item-renderer', // Shorts shelf (older layout)
  'ytm-shorts-lockup-view-model', // Shorts shelf
  'ytm-shorts-lockup-view-model-v2',
].join(',');

export const SHORTS_CARD = 'ytd-reel-item-renderer, ytm-shorts-lockup-view-model, ytm-shorts-lockup-view-model-v2';

export const CHANNEL_LINK = 'a[href^="/@"], a[href^="/channel/"], a[href*="youtube.com/@"]';

export const CHANNEL_NAME = [
  'ytd-channel-name #text',
  '#channel-name #text',
  'ytd-channel-name a',
  // Newer lockups: the first metadata row is the channel name, often without a link.
  'yt-content-metadata-view-model .ytContentMetadataViewModelMetadataRow:first-child .ytContentMetadataViewModelMetadataText',
].join(',');

/** Avatar buttons in newer lockups have no link, only an aria-label "Go to channel <name>". */
export const AVATAR_CHANNEL_LABEL = '[aria-label^="Go to channel "]';
export const AVATAR_CHANNEL_PREFIX = 'Go to channel ';

export const TITLE = [
  '#video-title',
  '.ytLockupMetadataViewModelTitle',
  '.yt-lockup-metadata-view-model__title',
  '.yt-lockup-metadata-view-model-wiz__title',
  'h3 [title]',
  'h3',
].join(',');

/** Places a card can show a badge, including the AI disclosure. */
export const BADGE = 'ytd-badge-supported-renderer, badge-shape, .badge, .yt-badge-shape';

/** Watch page. */
export const WATCH_METADATA = 'ytd-watch-metadata';
export const WATCH_OWNER_LINK = 'ytd-video-owner-renderer a[href^="/@"], ytd-video-owner-renderer a[href^="/channel/"]';
export const WATCH_OWNER_NAME =
  'ytd-video-owner-renderer ytd-channel-name #text, ytd-video-owner-renderer ytd-channel-name a';
export const WATCH_TITLE = 'ytd-watch-metadata h1';
/** Where YouTube shows "How this content was made" / the synthetic-content disclosure. */
export const WATCH_DISCLOSURE = [
  'ytd-watch-metadata ytd-badge-supported-renderer', // the "ⓘ AI" badge under the title
  'ytd-how-this-was-made-section-view-model',
  'ytd-watch-metadata #description',
  'ytd-info-panel-content-renderer',
].join(',');

/**
 * Text YouTube uses for its AI disclosure, matched against text and aria-labels.
 * The badge under a video title is a "ⓘ AI" chip with aria-label "AI: Content was made with AI".
 * English only for now; add translations here as contributors report them.
 */
export const AI_LABEL_PATTERNS: RegExp[] = [/content was made with AI/i, /altered or synthetic content/i];
