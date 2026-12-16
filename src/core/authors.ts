import type { Platform } from './types';

/** Storage key for an author, e.g. "youtube:@somechannel". */
export function authorKey(platform: Platform, authorId: string): string {
  return `${platform}:${authorId}`;
}

/**
 * Fallback key when a card shows a channel name but no link to the channel
 * (e.g. YouTube's watch-page sidebar). Display names aren't unique, so these are
 * only used for lists the user builds themselves and, at a lower score, the community list.
 */
export function nameKey(platform: Platform, name: string): string {
  return `${platform}:name:${normalizeName(name)}`;
}

export function normalizeName(name: string): string {
  return name.replace(/\s+/g, ' ').trim().toLowerCase();
}

/** The storage key for an item's author: by id when known, else by display name. */
export function itemAuthorKey(item: {
  platform: Platform;
  authorId?: string;
  authorName?: string;
}): string | undefined {
  if (item.authorId) return authorKey(item.platform, item.authorId);
  if (item.authorName) return nameKey(item.platform, item.authorName);
  return undefined;
}

/** Turn a YouTube channel link into "@handle" (lowercased) or "UC…" channel id. */
export function youtubeAuthorIdFromHref(href: string | null | undefined): string | undefined {
  if (!href) return undefined;
  let path: string;
  try {
    path = new URL(href, 'https://www.youtube.com').pathname;
  } catch {
    return undefined;
  }
  const handle = path.match(/^\/(@[^/]+)/);
  if (handle?.[1]) {
    try {
      return decodeURIComponent(handle[1]).toLowerCase();
    } catch {
      return handle[1].toLowerCase();
    }
  }
  const channel = path.match(/^\/channel\/(UC[\w-]{22})/);
  return channel?.[1];
}

const nameIndexes = new WeakMap<object, Map<string, string>>();

/**
 * Find an author in a list keyed by authorKey/nameKey: exact key first, then by display
 * name. Returns the matched key and whether it matched only by name.
 */
export function lookupAuthor<T extends { name?: string }>(
  list: Record<string, T>,
  key: string | undefined,
  name: string | undefined,
): { entry: T; byName: boolean } | undefined {
  if (key && list[key]) return { entry: list[key], byName: false };
  if (!name) return undefined;
  let index = nameIndexes.get(list);
  if (!index) {
    index = new Map();
    for (const [k, v] of Object.entries(list)) if (v.name) index.set(normalizeName(v.name), k);
    nameIndexes.set(list, index);
  }
  const k = index.get(normalizeName(name));
  return k ? { entry: list[k]!, byName: true } : undefined;
}

/** First path segments on facebook.com that are features, not profiles or pages. */
const FACEBOOK_RESERVED = new Set([
  'ads',
  'bookmarks',
  'business',
  'events',
  'friends',
  'gaming',
  'groups',
  'hashtag',
  'help',
  'home.php',
  'l.php',
  'live',
  'login',
  'marketplace',
  'media',
  'memories',
  'messages',
  'notifications',
  'pages',
  'people',
  'permalink.php',
  'photo',
  'photo.php',
  'photos',
  'policies',
  'privacy',
  'profile.php',
  'reel',
  'reels',
  'saved',
  'search',
  'settings',
  'share',
  'sharer',
  'sharer.php',
  'stories',
  'story.php',
  'videos',
  'watch',
]);

/**
 * Turn a Facebook profile/page link into a stable id: the numeric id when the link has one
 * (profile.php?id=, /people/Name/<id>, /groups/<g>/user/<id>), else the lowercased vanity name.
 */
export function facebookAuthorIdFromHref(href: string | null | undefined): string | undefined {
  if (!href) return undefined;
  let url: URL;
  try {
    url = new URL(href, 'https://www.facebook.com');
  } catch {
    return undefined;
  }
  if (!/(^|\.)facebook\.com$/.test(url.hostname)) return undefined;
  const segs = url.pathname.split('/').filter(Boolean);
  const first = segs[0]?.toLowerCase();
  if (!first) return undefined;
  if (first === 'profile.php') return url.searchParams.get('id')?.match(/^\d+$/)?.[0];
  if (first === 'people') return segs[2]?.match(/^\d+$/)?.[0];
  if (first === 'groups' && segs[2] === 'user') return segs[3]?.match(/^\d+$/)?.[0];
  if (FACEBOOK_RESERVED.has(first)) return undefined;
  return /^[a-z0-9.\-_]+$/.test(first) ? first : undefined;
}

/** A link back to an author's page, for the popup's lists. */
export function authorUrl(key: string, name?: string): string {
  const [platform, rest = ''] = key.split(/:(.*)/);
  if (rest.startsWith('name:')) {
    const q = encodeURIComponent(name ?? rest.slice(5));
    return platform === 'facebook'
      ? `https://www.facebook.com/search/top?q=${q}`
      : `https://www.youtube.com/results?search_query=${q}&sp=EgIQAg%3D%3D`;
  }
  if (platform === 'facebook') {
    return /^\d+$/.test(rest) ? `https://www.facebook.com/profile.php?id=${rest}` : `https://www.facebook.com/${rest}`;
  }
  return rest.startsWith('@') ? `https://www.youtube.com/${rest}` : `https://www.youtube.com/channel/${rest}`;
}
