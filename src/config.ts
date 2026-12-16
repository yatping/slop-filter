/**
 * Where the extension fetches the community blocklist from. If the fetch fails, the copy
 * bundled at build time is used instead. Set to '' to use only the bundled copy.
 */
export const COMMUNITY_LIST_URL = 'https://raw.githubusercontent.com/yatping/slop-filter/main/blocklists/youtube.json';

/** How often the background worker refreshes the community list. */
export const COMMUNITY_REFRESH_MINUTES = 12 * 60;

/** Cap on remembered "this author posted labeled AI content" entries. */
export const MAX_LABELED_AUTHORS = 5000;
