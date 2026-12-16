import type { Platform } from './core/types';

/** Platforms with a content script and a community blocklist. */
export const PLATFORMS: Platform[] = ['youtube', 'facebook'];

/**
 * Where the extension fetches community blocklists from (`<base><platform>.json`). If a fetch
 * fails, the copy bundled at build time is used instead. Set to '' to use only bundled copies.
 */
export const COMMUNITY_LIST_BASE_URL = 'https://raw.githubusercontent.com/yatping/slop-filter/main/blocklists/';

/** How often the background worker refreshes the community list. */
export const COMMUNITY_REFRESH_MINUTES = 12 * 60;

/** Cap on remembered "this author posted labeled AI content" entries. */
export const MAX_LABELED_AUTHORS = 5000;
