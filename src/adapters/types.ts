import type { ContentItem, Platform } from '../core/types';

/**
 * Everything platform-specific lives behind this interface. Supporting a new site
 * means writing one adapter; detection and UI stay the same.
 */
export interface PlatformAdapter {
  platform: Platform;
  /** Feed items (cards, posts) currently in the DOM. Outermost elements only. */
  findItems(root: ParentNode): ContentItem[];
  /** The item the user deliberately opened (e.g. a watch page), if any. Gets a banner, not hidden. */
  findOpenItem?(doc: Document): ContentItem | null;
  /** Subscribe to the site's client-side navigation. Returns an unsubscribe function. */
  onNavigate?(callback: () => void): () => void;
}
