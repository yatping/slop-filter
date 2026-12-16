import type { PlatformAdapter } from '../adapters/types';
import { itemAuthorKey, lookupAuthor } from '../core/authors';
import { evaluate } from '../core/detector';
import type { ContentItem, DetectorContext } from '../core/types';
import { addMarkButton, clearAllUi, clearUi, hideWithReminder, showBanner } from './ui';

/** Side effects the engine asks for; the content script wires these to storage. */
export interface EngineEffects {
  block(key: string, name?: string): void;
  allow(key: string, name?: string): void;
  labeledAuthorSeen(key: string, name?: string): void;
  hidden(count: number): void;
}

const FP = 'data-slop-fp';
const REVEALED = 'data-slop-revealed';
const DISMISSED = 'data-slop-dismissed';

/**
 * Watches the page, extracts items through the adapter, scores them, and applies UI.
 *
 * Sites like YouTube recycle card elements for new content, so each element is tagged
 * with a fingerprint of what it showed when we processed it; a changed fingerprint
 * means "new content in an old element" and it is processed again.
 */
export class Engine {
  private observer?: MutationObserver;
  private timer?: ReturnType<typeof setTimeout>;
  private interval?: ReturnType<typeof setInterval>;
  private unsubscribeNav?: () => void;
  /** Fingerprints already counted in stats, so re-renders don't inflate the count. */
  private counted = new Set<string>();

  constructor(
    private adapter: PlatformAdapter,
    private getContext: () => DetectorContext,
    private effects: EngineEffects,
    private doc: Document = document,
  ) {}

  start(): void {
    this.scan();
    this.observer = new MutationObserver(() => this.schedule());
    this.observer.observe(this.doc.body, { childList: true, subtree: true });
    this.unsubscribeNav = this.adapter.onNavigate?.(() => this.schedule());
    // Safety net for text-only updates the observer doesn't see.
    this.interval = setInterval(() => this.scan(), 3000);
  }

  stop(): void {
    this.observer?.disconnect();
    this.unsubscribeNav?.();
    clearTimeout(this.timer);
    clearInterval(this.interval);
    clearAllUi(this.doc);
    this.doc.querySelectorAll(`[${FP}]`).forEach((el) => el.removeAttribute(FP));
  }

  /** Re-evaluate everything, e.g. after settings or lists change. */
  rescanAll(): void {
    this.doc.querySelectorAll(`[${FP}]`).forEach((el) => el.removeAttribute(FP));
    this.scan();
  }

  private schedule(): void {
    if (this.timer !== undefined) return;
    this.timer = setTimeout(() => {
      this.timer = undefined;
      this.scan();
    }, 150);
  }

  scan(): void {
    const ctx = this.getContext();
    let newlyHidden = 0;
    for (const item of this.adapter.findItems(this.doc)) {
      const fp = fingerprint(item);
      if (!fp || item.element.getAttribute(FP) === fp) continue;
      item.element.setAttribute(FP, fp);
      if (this.applyToCard(item, fp, ctx)) newlyHidden++;
    }
    const open = this.adapter.findOpenItem?.(this.doc);
    if (open) {
      const fp = fingerprint(open);
      if (fp && open.element.getAttribute(FP) !== fp) {
        open.element.setAttribute(FP, fp);
        this.applyToOpenItem(open, fp, ctx);
      }
    }
    if (newlyHidden > 0) this.effects.hidden(newlyHidden);
  }

  /** Returns true if this is the first time this content was hidden. */
  private applyToCard(item: ContentItem, fp: string, ctx: DetectorContext): boolean {
    const el = item.element;
    clearUi(el);
    const key = itemAuthorKey(item);
    // Only remember by real id: display names aren't unique enough to taint a channel.
    if (item.authorId && key && item.labels.length > 0) this.effects.labeledAuthorSeen(key, item.authorName);

    const verdict = evaluate(item, ctx);
    if (!ctx.settings.enabled) return false;

    if (verdict.isSlop && el.getAttribute(REVEALED) !== fp) {
      hideWithReminder(item, verdict, {
        onShow: () => {
          el.setAttribute(REVEALED, fp);
          clearUi(el);
          if (key) addMarkButton(item, () => this.effects.block(key, item.authorName));
        },
        onNotAi: key ? () => this.effects.allow(key, item.authorName) : undefined,
      });
      if (this.counted.has(fp)) return false;
      this.counted.add(fp);
      return true;
    }
    if (key && !lookupAuthor(ctx.userBlocklist, key, item.authorName)) {
      addMarkButton(item, () => this.effects.block(key, item.authorName));
    }
    return false;
  }

  private applyToOpenItem(item: ContentItem, fp: string, ctx: DetectorContext): void {
    const el = item.element;
    clearUi(el);
    const key = itemAuthorKey(item);
    // Only remember by real id: display names aren't unique enough to taint a channel.
    if (item.authorId && key && item.labels.length > 0) this.effects.labeledAuthorSeen(key, item.authorName);

    const verdict = evaluate(item, ctx);
    if (!verdict.isSlop || el.getAttribute(DISMISSED) === fp) return;
    showBanner(item, verdict, {
      onBlock:
        key && !lookupAuthor(ctx.userBlocklist, key, item.authorName)
          ? () => this.effects.block(key, item.authorName)
          : undefined,
      onNotAi: key ? () => this.effects.allow(key, item.authorName) : undefined,
      onDismiss: () => {
        el.setAttribute(DISMISSED, fp);
        clearUi(el);
      },
    });
  }
}

/** What the element currently shows. Empty means "not rendered yet, try later". */
export function fingerprint(item: ContentItem): string {
  if (!item.authorId && !item.authorName && !item.title) return '';
  return [
    item.authorId ?? '',
    item.authorName ?? '',
    item.title ?? '',
    item.text?.slice(0, 100) ?? '',
    item.labels.join(','),
  ].join('|');
}
