import { youtubeAuthorIdFromHref } from '../../core/authors';
import type { ContentItem } from '../../core/types';
import type { PlatformAdapter } from '../types';
import * as S from './selectors';

const text = (el: Element | null | undefined): string =>
  (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

function findLabels(els: Iterable<Element>): string[] {
  const labels = new Set<string>();
  for (const el of els) {
    const ariaLabels = [el, ...el.querySelectorAll('[aria-label]')].map((e) => e.getAttribute('aria-label') ?? '');
    const t = [text(el), ...ariaLabels].join(' ');
    for (const pattern of S.AI_LABEL_PATTERNS) {
      const m = t.match(pattern);
      if (m) labels.add(m[0]);
    }
  }
  return [...labels];
}

function extractCard(el: HTMLElement): ContentItem {
  const links = [...el.querySelectorAll<HTMLAnchorElement>(S.CHANNEL_LINK)];
  const authorId = links.map((a) => youtubeAuthorIdFromHref(a.getAttribute('href'))).find(Boolean);
  const titleEl = el.querySelector(S.TITLE);
  const title = text(titleEl) || titleEl?.getAttribute('title') || undefined;
  const avatarLabel = el.querySelector(S.AVATAR_CHANNEL_LABEL)?.getAttribute('aria-label');
  const authorName =
    text(el.querySelector(S.CHANNEL_NAME)) ||
    links.map(text).find(Boolean) ||
    avatarLabel?.slice(S.AVATAR_CHANNEL_PREFIX.length).trim() ||
    undefined;
  const isShort =
    el.matches(S.SHORTS_CARD) || el.querySelector('a[href^="/shorts/"]') !== null;

  return {
    platform: 'youtube',
    element: el,
    kind: isShort ? 'short' : 'video',
    authorId,
    authorName,
    title,
    labels: findLabels(el.querySelectorAll(S.BADGE)),
  };
}

export const youtubeAdapter: PlatformAdapter = {
  platform: 'youtube',

  findItems(root) {
    const items: ContentItem[] = [];
    for (const el of root.querySelectorAll<HTMLElement>(S.CARD)) {
      // Newer layouts nest card types (e.g. a lockup inside a rich item); keep the outermost.
      if (el.parentElement?.closest(S.CARD)) continue;
      items.push(extractCard(el));
    }
    return items;
  },

  findOpenItem(doc) {
    if (doc.location.pathname !== '/watch') return null;
    const el = doc.querySelector<HTMLElement>(S.WATCH_METADATA);
    if (!el) return null;
    return {
      platform: 'youtube',
      element: el,
      kind: 'watch',
      authorId: youtubeAuthorIdFromHref(doc.querySelector(S.WATCH_OWNER_LINK)?.getAttribute('href')),
      authorName: text(doc.querySelector(S.WATCH_OWNER_NAME)) || undefined,
      title: text(doc.querySelector(S.WATCH_TITLE)) || undefined,
      labels: findLabels(doc.querySelectorAll(S.WATCH_DISCLOSURE)),
    };
  },

  onNavigate(callback) {
    const events = ['yt-navigate-finish', 'yt-page-data-updated'];
    events.forEach((e) => document.addEventListener(e, callback));
    return () => events.forEach((e) => document.removeEventListener(e, callback));
  },
};
