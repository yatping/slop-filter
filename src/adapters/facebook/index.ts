import { facebookAuthorIdFromHref } from '../../core/authors';
import type { ContentItem } from '../../core/types';
import type { PlatformAdapter } from '../types';
import * as S from './selectors';

const text = (el: Element | null | undefined): string => (el?.textContent ?? '').replace(/\s+/g, ' ').trim();

function findLabels(post: Element): string[] {
  const labels = new Set<string>();
  for (const el of post.querySelectorAll('span, a, div[role="button"]')) {
    // Leaf-ish elements only, so post text that merely mentions "AI info" doesn't count.
    if (el.children.length > 1) continue;
    const t = text(el);
    if (t.length <= 16 && S.AI_LABEL_EXACT.test(t)) labels.add(t);
  }
  for (const el of post.querySelectorAll('[aria-label]')) {
    const m = el.getAttribute('aria-label')?.match(S.AI_LABEL_ARIA);
    if (m) labels.add(m[0]);
  }
  return [...labels];
}

function extractPost(el: HTMLElement): ContentItem {
  let authorId: string | undefined;
  let authorName: string | undefined;
  for (const a of el.querySelectorAll<HTMLAnchorElement>(S.AUTHOR_LINK)) {
    const id = facebookAuthorIdFromHref(a.getAttribute('href'));
    const name = text(a);
    if (id && name) {
      authorId = id;
      authorName = name;
      break;
    }
  }
  // Drop Facebook's "… See more" expander text.
  const message = text(el.querySelector(S.MESSAGE)).replace(/\s*…?\s*See more$/i, '…') || undefined;
  return {
    platform: 'facebook',
    element: el,
    kind: el.querySelector(S.REEL_LINK) ? 'short' : 'post',
    authorId,
    authorName,
    text: message,
    labels: findLabels(el),
  };
}

export const facebookAdapter: PlatformAdapter = {
  platform: 'facebook',

  findItems(root) {
    const items: ContentItem[] = [];
    for (const el of root.querySelectorAll<HTMLElement>(S.POST)) {
      if (el.parentElement?.closest(S.POST)) continue;
      items.push(extractPost(el));
    }
    return items;
  },
};
