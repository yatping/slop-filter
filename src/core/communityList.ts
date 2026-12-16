import { authorKey, youtubeAuthorIdFromHref } from './authors';
import type { CommunityEntry, Platform } from './types';

export interface ParsedCommunityList {
  entries: Record<string, CommunityEntry>;
  errors: string[];
}

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Parse and validate a community blocklist file. Used by the extension at runtime
 * and by the test suite to check every file in /blocklists before merge.
 */
export function parseCommunityList(raw: unknown, platform: Platform): ParsedCommunityList {
  const errors: string[] = [];
  const entries: Record<string, CommunityEntry> = {};
  if (typeof raw !== 'object' || raw === null) return { entries, errors: ['not a JSON object'] };
  const doc = raw as Record<string, unknown>;
  if (doc.version !== 1) errors.push('version must be 1');
  if (doc.platform !== platform) errors.push(`platform must be "${platform}"`);
  if (!Array.isArray(doc.entries)) return { entries, errors: [...errors, 'entries must be an array'] };

  doc.entries.forEach((e: unknown, i: number) => {
    const at = `entries[${i}]`;
    if (typeof e !== 'object' || e === null) return void errors.push(`${at}: not an object`);
    const entry = e as Record<string, unknown>;
    const ids: string[] = [];
    if (typeof entry.handle === 'string') {
      const id = youtubeAuthorIdFromHref(`/${entry.handle}`);
      if (id?.startsWith('@')) ids.push(id);
      else errors.push(`${at}: handle must look like "@name"`);
    }
    if (typeof entry.channelId === 'string') {
      const id = youtubeAuthorIdFromHref(`/channel/${entry.channelId}`);
      if (id) ids.push(id);
      else errors.push(`${at}: channelId must look like "UC" + 22 characters`);
    }
    if (ids.length === 0) errors.push(`${at}: needs a handle or channelId`);
    if (typeof entry.name !== 'string' || !entry.name.trim()) errors.push(`${at}: name is required`);
    if (typeof entry.reason !== 'string' || !entry.reason.trim()) errors.push(`${at}: reason is required`);
    if (!Array.isArray(entry.evidence) || entry.evidence.length === 0 || !entry.evidence.every(isHttpUrl)) {
      errors.push(`${at}: evidence must be a non-empty list of URLs`);
    }
    if (typeof entry.added !== 'string' || !DATE.test(entry.added)) errors.push(`${at}: added must be YYYY-MM-DD`);

    for (const id of ids) {
      const key = authorKey(platform, id);
      if (entries[key]) errors.push(`${at}: duplicate of an earlier entry (${id})`);
      entries[key] = { name: String(entry.name ?? id), reason: String(entry.reason ?? 'listed') };
    }
  });
  return { entries, errors };
}

function isHttpUrl(v: unknown): boolean {
  if (typeof v !== 'string') return false;
  try {
    return ['http:', 'https:'].includes(new URL(v).protocol);
  } catch {
    return false;
  }
}
