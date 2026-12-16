import { beforeEach, describe, expect, it } from 'vitest';
import { youtubeAdapter } from '../src/adapters/youtube';
import { loadFixture } from './helpers';

describe('youtubeAdapter.findItems', () => {
  beforeEach(() => loadFixture('youtube-home.html'));

  it('finds outermost cards only', () => {
    const ids = youtubeAdapter.findItems(document).map((i) => i.element.id);
    expect(ids).toEqual(['card-normal', 'card-labeled', 'card-short', 'card-empty', 'card-sidebar']);
  });

  it('extracts author, title and kind', () => {
    const [normal, , short] = youtubeAdapter.findItems(document);
    expect(normal).toMatchObject({
      authorId: '@humancreator',
      authorName: 'Human Creator',
      title: 'How I built a canoe',
      kind: 'video',
      labels: [],
    });
    expect(short).toMatchObject({ authorId: 'UC1234567890123456789012', kind: 'short', title: 'Quick tip' });
  });

  it('reads the AI disclosure badge', () => {
    const labeled = youtubeAdapter.findItems(document)[1];
    expect(labeled).toMatchObject({ authorId: '@slopfactory', labels: ['Altered or synthetic content'] });
  });
});

describe('youtubeAdapter, newer markup', () => {
  it('reads the channel name from sidebar cards that have no channel link', () => {
    loadFixture('youtube-home.html');
    const sidebar = youtubeAdapter.findItems(document).find((i) => i.element.id === 'card-sidebar');
    expect(sidebar).toMatchObject({
      authorId: undefined,
      authorName: 'The Black Triumph',
      title: 'Millionaire Watched a Single Mom',
    });
  });

  it('reads the "ⓘ AI" badge on a watch page', () => {
    loadFixture('youtube-watch.html');
    window.history.replaceState(null, '', '/watch?v=ZFpQhheQ2DI');
    const item = youtubeAdapter.findOpenItem!(document);
    expect(item).toMatchObject({
      kind: 'watch',
      authorId: '@purringai01',
      authorName: 'AI PURRING',
      labels: ['Content was made with AI'],
    });
  });
});
