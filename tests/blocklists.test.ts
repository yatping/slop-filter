import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseCommunityList } from '../src/core/communityList';
import type { Platform } from '../src/core/types';

const dir = resolve(__dirname, '../blocklists');

describe('community blocklist files', () => {
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    it(`${file} is valid`, () => {
      const platform = file.replace('.json', '') as Platform;
      const { errors } = parseCommunityList(JSON.parse(readFileSync(resolve(dir, file), 'utf8')), platform);
      expect(errors).toEqual([]);
    });
  }
});

describe('parseCommunityList', () => {
  const valid = {
    handle: '@Example',
    channelId: 'UC1234567890123456789012',
    name: 'Example',
    reason: 'AI voice-over compilations, 40 uploads a day',
    evidence: ['https://www.youtube.com/@Example/videos'],
    added: '2026-12-16',
  };

  it('indexes an entry by both handle and channel id', () => {
    const { entries, errors } = parseCommunityList({ version: 1, platform: 'youtube', entries: [valid] }, 'youtube');
    expect(errors).toEqual([]);
    expect(Object.keys(entries)).toEqual(['youtube:@example', 'youtube:UC1234567890123456789012']);
  });

  it('rejects entries without evidence', () => {
    const { errors } = parseCommunityList(
      { version: 1, platform: 'youtube', entries: [{ ...valid, evidence: [] }] },
      'youtube',
    );
    expect(errors).toContain('entries[0]: evidence must be a non-empty list of URLs');
  });

  it('rejects duplicates', () => {
    const { errors } = parseCommunityList({ version: 1, platform: 'youtube', entries: [valid, valid] }, 'youtube');
    expect(errors.some((e) => e.includes('duplicate'))).toBe(true);
  });
});

describe('parseCommunityList (facebook)', () => {
  it('indexes Facebook entries by page name or numeric id', () => {
    const { entries, errors } = parseCommunityList(
      {
        version: 1,
        platform: 'facebook',
        entries: [
          {
            url: 'https://www.facebook.com/SlopPage',
            altUrl: 'https://www.facebook.com/profile.php?id=100001234567890',
            name: 'Slop Page',
            reason: 'AI images posted as real photos',
            evidence: ['https://www.facebook.com/SlopPage/posts/1'],
            added: '2026-12-16',
          },
        ],
      },
      'facebook',
    );
    expect(errors).toEqual([]);
    expect(Object.keys(entries)).toEqual(['facebook:sloppage', 'facebook:100001234567890']);
  });

  it('rejects non-profile URLs', () => {
    const { errors } = parseCommunityList(
      {
        version: 1,
        platform: 'facebook',
        entries: [
          {
            url: 'https://www.facebook.com/groups/1',
            name: 'x',
            reason: 'x',
            evidence: ['https://a.b'],
            added: '2026-12-16',
          },
        ],
      },
      'facebook',
    );
    expect(errors).toContain('entries[0]: url must be a facebook.com profile or page URL');
  });
});
