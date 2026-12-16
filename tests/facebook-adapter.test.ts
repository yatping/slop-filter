import { beforeEach, describe, expect, it } from 'vitest';
import { facebookAdapter } from '../src/adapters/facebook';
import { loadFixture } from './helpers';

describe('facebookAdapter.findItems', () => {
  beforeEach(() => loadFixture('facebook-feed.html'));

  it('finds one item per post and ignores nested comments', () => {
    const ids = facebookAdapter.findItems(document).map((i) => i.element.id);
    expect(ids).toEqual(['post-labeled', 'post-friend', 'post-group', 'post-loading']);
  });

  it('reads the author, message and the "AI info" label', () => {
    const [labeled] = facebookAdapter.findItems(document);
    expect(labeled).toMatchObject({
      platform: 'facebook',
      kind: 'post',
      authorId: 'sloppage',
      authorName: 'Slop Page',
      labels: ['AI info'],
    });
    expect(labeled?.text).toContain('Grandma turned 103');
  });

  it('does not treat "AI info" inside post text as a label', () => {
    const friend = facebookAdapter.findItems(document)[1];
    expect(friend).toMatchObject({ authorId: '100001234567890', authorName: 'Jane Doe', labels: [] });
  });

  it('takes the member, not the group, as the author of a group post', () => {
    const group = facebookAdapter.findItems(document)[2];
    expect(group).toMatchObject({ authorId: '100009876543210', authorName: 'Sam Lee', kind: 'short' });
  });
});

describe('facebook post text', () => {
  it('drops the "See more" expander', () => {
    loadFixture('facebook-feed.html');
    expect(facebookAdapter.findItems(document)[0]?.text).toMatch(/Amen\?…$/);
  });
});
