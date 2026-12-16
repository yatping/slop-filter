import type { ContentItem, Verdict } from '../core/types';

/** All injected markup uses this prefix so it can be found and removed reliably. */
export const P = 'slop-filter';

export interface ReminderHandlers {
  onShow(): void;
  /** Omitted when the item has no known author. */
  onNotAi?(): void;
}

export interface BannerHandlers {
  onBlock?(): void;
  onNotAi?(): void;
  onDismiss(): void;
}

function button(label: string, onClick: () => void, extraClass = ''): HTMLButtonElement {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `${P}-btn ${extraClass}`.trim();
  b.textContent = label;
  b.addEventListener('click', (e) => {
    // Cards are wrapped in YouTube's own click handling; keep our clicks to ourselves.
    e.preventDefault();
    e.stopPropagation();
    onClick();
  });
  return b;
}

function span(className: string, content: string): HTMLSpanElement {
  const s = document.createElement('span');
  s.className = className;
  s.textContent = content;
  return s;
}

/** A short way to name the hidden item in its reminder. */
export function describe(item: ContentItem): string {
  const quote = (s: string) => `“${s.replace(/^["“”']+|["“”']+$/g, '')}”`;
  if (item.title) return quote(item.title);
  if (item.text) return quote(item.text.length > 80 ? `${item.text.slice(0, 80).trimEnd()}…` : item.text);
  const kind = {
    video: 'A video',
    short: item.platform === 'facebook' ? 'A reel' : 'A Short',
    post: 'A post',
    watch: 'A video',
  }[item.kind];
  return item.authorName ? `${kind} by ${item.authorName}` : kind;
}

/** Hide the item's own content and leave a one-line reminder in its place. */
export function hideWithReminder(item: ContentItem, verdict: Verdict, handlers: ReminderHandlers): void {
  const el = item.element;
  el.classList.add(`${P}-hidden`);
  const reminder = document.createElement('div');
  reminder.className = `${P}-reminder`;
  reminder.setAttribute('role', 'note');

  const textBox = document.createElement('div');
  textBox.className = `${P}-reminder-text`;
  const what = describe(item);
  // Why it was hidden matters most, so it goes first; what was hidden is the second line.
  textBox.append(
    span(`${P}-reminder-title`, `Hidden: ${verdict.hits[0]?.reason ?? 'likely AI'}`),
    span(`${P}-reminder-reason`, what),
  );
  textBox.title = verdict.hits.map((h) => `• ${h.reason}`).join('\n');

  const actions = document.createElement('div');
  actions.className = `${P}-actions`;
  actions.append(button('Show', handlers.onShow));
  if (handlers.onNotAi) actions.append(button('Not AI', handlers.onNotAi));

  reminder.append(textBox, actions);
  el.prepend(reminder);
}

/** A small "Mark as AI" button shown when hovering a card. */
export function addMarkButton(item: ContentItem, onMark: () => void): void {
  item.element.classList.add(`${P}-card`);
  item.element.append(button('Mark as AI', onMark, `${P}-mark`));
}

/** Banner above a page the user opened directly. We don't hide it; we remind. */
export function showBanner(item: ContentItem, verdict: Verdict, handlers: BannerHandlers): void {
  const banner = document.createElement('div');
  banner.className = `${P}-banner`;
  banner.setAttribute('role', 'note');
  banner.append(
    span(`${P}-reminder-title`, 'Slop Filter: this video is likely AI-generated'),
    span(`${P}-reminder-reason`, verdict.hits.map((h) => h.reason).join(' · ')),
  );
  const actions = document.createElement('div');
  actions.className = `${P}-actions`;
  if (handlers.onBlock) actions.append(button('Block channel', handlers.onBlock));
  if (handlers.onNotAi) actions.append(button('Not AI', handlers.onNotAi));
  actions.append(button('Dismiss', handlers.onDismiss));
  banner.append(actions);
  item.element.before(banner);
}

/** Remove everything we added to (or next to) an element. */
export function clearUi(el: HTMLElement): void {
  el.classList.remove(`${P}-hidden`, `${P}-card`);
  el.querySelectorAll(`:scope > .${P}-reminder, :scope > .${P}-mark`).forEach((n) => n.remove());
  const prev = el.previousElementSibling;
  if (prev?.classList.contains(`${P}-banner`)) prev.remove();
}

export function clearAllUi(doc: Document = document): void {
  doc.querySelectorAll<HTMLElement>(`.${P}-hidden, .${P}-card`).forEach(clearUi);
  doc.querySelectorAll(`.${P}-banner, .${P}-reminder, .${P}-mark`).forEach((n) => n.remove());
}
