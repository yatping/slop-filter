import { itemAuthorKey, lookupAuthor } from './authors';
import type { ContentItem, DetectorContext, SignalResult, Verdict } from './types';

type Signal = (item: ContentItem, ctx: DetectorContext, key: string | undefined) => SignalResult | null;

const who = (item: ContentItem) => item.authorName || item.authorId || 'This account';

/** Scores are tuned against the threshold presets in the popup; change both together. */
export const SIGNALS: Signal[] = [
  function userBlocklist(item, ctx, key) {
    if (!lookupAuthor(ctx.userBlocklist, key, item.authorName)) return null;
    return { signal: 'user-blocklist', score: 1, reason: `You marked ${who(item)} as AI` };
  },
  function platformLabel(item) {
    if (item.labels.length === 0) return null;
    return { signal: 'platform-label', score: 0.95, reason: `Labeled by the platform: "${item.labels[0]}"` };
  },
  function communityBlocklist(item, ctx, key) {
    if (!ctx.settings.useCommunityList) return null;
    const hit = lookupAuthor(ctx.community, key, item.authorName);
    if (!hit) return null;
    // Display names aren't unique, so a name-only match counts for less.
    return {
      signal: 'community-blocklist',
      score: hit.byName ? 0.8 : 0.9,
      reason: `${who(item)} is on the community blocklist (${hit.entry.reason})`,
    };
  },
  function labeledAuthor(item, ctx, key) {
    if (item.labels.length > 0 || !item.authorId || !key || !ctx.labeledAuthors[key]) return null;
    return {
      signal: 'labeled-author',
      score: 0.75,
      reason: `${who(item)} has posted other content the platform labeled as AI`,
    };
  },
];

export function evaluate(item: ContentItem, ctx: DetectorContext): Verdict {
  const key = itemAuthorKey(item);
  if (lookupAuthor(ctx.userAllowlist, key, item.authorName)) {
    return { score: 0, hits: [], isSlop: false, allowlisted: true };
  }
  const hits = SIGNALS.map((s) => s(item, ctx, key))
    .filter((h): h is SignalResult => h !== null)
    .sort((a, b) => b.score - a.score);
  // Noisy-OR: independent signals reinforce each other but never exceed 1.
  const score = 1 - hits.reduce((p, h) => p * (1 - h.score), 1);
  return {
    score,
    hits,
    isSlop: ctx.settings.enabled && hits.length > 0 && score >= ctx.settings.threshold,
    allowlisted: false,
  };
}
