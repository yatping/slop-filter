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
export function itemAuthorKey(item: { platform: Platform; authorId?: string; authorName?: string }): string | undefined {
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
