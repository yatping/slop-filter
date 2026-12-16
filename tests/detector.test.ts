import { describe, expect, it } from 'vitest';
import { evaluate } from '../src/core/detector';
import { makeContext, makeItem } from './helpers';

const KEY = 'youtube:@someone';
const entry = { addedAt: 0 };

describe('evaluate', () => {
  it('does nothing for an unknown, unlabeled item', () => {
    const v = evaluate(makeItem(), makeContext());
    expect(v).toMatchObject({ isSlop: false, score: 0, hits: [] });
  });

  it('hides channels the user blocked', () => {
    const v = evaluate(makeItem(), makeContext({ userBlocklist: { [KEY]: entry } }));
    expect(v.isSlop).toBe(true);
    expect(v.hits[0]?.signal).toBe('user-blocklist');
  });

  it('hides items the platform labeled', () => {
    const v = evaluate(makeItem({ labels: ['Altered or synthetic content'] }), makeContext());
    expect(v.isSlop).toBe(true);
    expect(v.hits[0]?.reason).toContain('Altered or synthetic content');
  });

  it('respects the community list toggle', () => {
    const community = { [KEY]: { name: 'Someone', reason: 'mass-produced AI videos' } };
    expect(evaluate(makeItem(), makeContext({ community })).isSlop).toBe(true);
    const off = makeContext({ community });
    off.settings.useCommunityList = false;
    expect(evaluate(makeItem(), off).isSlop).toBe(false);
  });

  it('uses the "has posted labeled videos" signal only at strict thresholds', () => {
    const ctx = makeContext({ labeledAuthors: { [KEY]: entry } });
    expect(evaluate(makeItem(), ctx).isSlop).toBe(true);
    ctx.settings.threshold = 0.85;
    expect(evaluate(makeItem(), ctx).isSlop).toBe(false);
  });

  it('combines signals without exceeding 1', () => {
    const v = evaluate(
      makeItem({ labels: ['x'] }),
      makeContext({ community: { [KEY]: { name: 'S', reason: 'r' } } }),
    );
    expect(v.score).toBeGreaterThan(0.95);
    expect(v.score).toBeLessThanOrEqual(1);
    expect(v.hits.map((h) => h.signal)).toEqual(['platform-label', 'community-blocklist']);
  });

  it('allowlist overrides everything', () => {
    const v = evaluate(
      makeItem({ labels: ['x'] }),
      makeContext({ userAllowlist: { [KEY]: entry }, userBlocklist: { [KEY]: entry } }),
    );
    expect(v).toMatchObject({ isSlop: false, allowlisted: true });
  });

  it('never hides when disabled', () => {
    const ctx = makeContext({ userBlocklist: { [KEY]: entry } });
    ctx.settings.enabled = false;
    expect(evaluate(makeItem(), ctx).isSlop).toBe(false);
  });

  it('matches by channel name when the card has no channel link', () => {
    const item = makeItem({ authorId: undefined, authorName: 'The  Black Triumph' });
    const ctx = makeContext({ userBlocklist: { 'youtube:@blacktriumph': { name: 'The Black Triumph', addedAt: 0 } } });
    expect(evaluate(item, ctx).isSlop).toBe(true);
  });

  it('scores a name-only community match lower', () => {
    const item = makeItem({ authorId: undefined, authorName: 'Someone' });
    const ctx = makeContext({ community: { [KEY]: { name: 'Someone', reason: 'r' } } });
    expect(evaluate(item, ctx).score).toBeCloseTo(0.8);
  });
});
