import { beforeEach, describe, expect, it, vi } from 'vitest';
import { facebookAdapter } from '../src/adapters/facebook';
import { youtubeAdapter } from '../src/adapters/youtube';
import { Engine, type EngineEffects } from '../src/content/engine';
import type { DetectorContext } from '../src/core/types';
import { loadFixture, makeContext } from './helpers';

function setup(ctx: DetectorContext) {
  const effects: EngineEffects = { block: vi.fn(), allow: vi.fn(), labeledAuthorSeen: vi.fn(), hidden: vi.fn() };
  const engine = new Engine(youtubeAdapter, () => ctx, effects);
  engine.scan();
  return { engine, effects };
}

const card = (id: string) => document.getElementById(id)!;
const reminder = (id: string) => card(id).querySelector(':scope > .slop-filter-reminder');

describe('Engine', () => {
  beforeEach(() => loadFixture('youtube-home.html'));

  it('hides labeled cards with a reminder and leaves others alone', () => {
    const { effects } = setup(makeContext());
    expect(card('card-labeled').classList.contains('slop-filter-hidden')).toBe(true);
    expect(reminder('card-labeled')?.textContent).toContain('Cats save the world');
    expect(reminder('card-normal')).toBeNull();
    expect(effects.hidden).toHaveBeenCalledWith(1);
    expect(effects.labeledAuthorSeen).toHaveBeenCalledWith('youtube:@slopfactory', 'Slop Factory');
  });

  it('"Show" reveals the card and keeps it revealed on rescan', () => {
    const { engine } = setup(makeContext());
    reminder('card-labeled')!.querySelector<HTMLButtonElement>('button')!.click();
    expect(card('card-labeled').classList.contains('slop-filter-hidden')).toBe(false);
    engine.rescanAll();
    expect(card('card-labeled').classList.contains('slop-filter-hidden')).toBe(false);
  });

  it('"Not AI" allowlists the author', () => {
    const { effects } = setup(makeContext());
    const buttons = reminder('card-labeled')!.querySelectorAll('button');
    buttons[1]!.click();
    expect(effects.allow).toHaveBeenCalledWith('youtube:@slopfactory', 'Slop Factory');
  });

  it('adds "Mark as AI" to visible cards with a known author', () => {
    const { effects } = setup(makeContext());
    const mark = card('card-normal').querySelector<HTMLButtonElement>('.slop-filter-mark')!;
    mark.click();
    expect(effects.block).toHaveBeenCalledWith('youtube:@humancreator', 'Human Creator');
    expect(card('card-empty').querySelector('.slop-filter-mark')).toBeNull();
  });

  it('reprocesses a recycled card element when its content changes', () => {
    const ctx = makeContext({ userBlocklist: { 'youtube:@humancreator': { addedAt: 0 } } });
    const { engine } = setup(ctx);
    expect(reminder('card-normal')).not.toBeNull();
    // YouTube reuses the element for a different video.
    card('card-normal')
      .querySelectorAll('a[href="/@HumanCreator"]')
      .forEach((a) => a.setAttribute('href', '/@Other'));
    engine.scan();
    expect(reminder('card-normal')).toBeNull();
  });

  it('counts each hidden item once across rescans', () => {
    const { engine, effects } = setup(makeContext());
    engine.rescanAll();
    expect(effects.hidden).toHaveBeenCalledTimes(1);
  });

  it('hides sidebar cards by channel name and can mark them', () => {
    const { effects } = setup(makeContext());
    card('card-sidebar').querySelector<HTMLButtonElement>('.slop-filter-mark')!.click();
    expect(effects.block).toHaveBeenCalledWith('youtube:name:the black triumph', 'The Black Triumph');
  });

  it('stop() removes everything it added', () => {
    const { engine } = setup(makeContext());
    engine.stop();
    expect(document.querySelector('[class*="slop-filter"]')).toBeNull();
  });
});

describe('Engine on Facebook', () => {
  beforeEach(() => loadFixture('facebook-feed.html'));

  it('hides labeled posts with a reminder quoting the post text', () => {
    const effects: EngineEffects = { block: vi.fn(), allow: vi.fn(), labeledAuthorSeen: vi.fn(), hidden: vi.fn() };
    new Engine(facebookAdapter, () => makeContext(), effects).scan();
    expect(reminder('post-labeled')?.textContent).toContain('“Grandma turned 103');
    expect(reminder('post-labeled')?.textContent).toContain('Labeled by the platform: "AI info"');
    expect(reminder('post-friend')).toBeNull();
    expect(effects.labeledAuthorSeen).toHaveBeenCalledWith('facebook:sloppage', 'Slop Page');
  });
});
