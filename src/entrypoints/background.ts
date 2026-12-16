import { browser } from 'wxt/browser';
import { defineBackground } from 'wxt/utils/define-background';
import bundledFacebook from '../../blocklists/facebook.json';
import bundledYoutube from '../../blocklists/youtube.json';
import { COMMUNITY_LIST_BASE_URL, COMMUNITY_REFRESH_MINUTES, PLATFORMS } from '../config';
import { parseCommunityList } from '../core/communityList';
import type { CommunityEntry, CommunityList, Platform } from '../core/types';
import { communityListItem } from '../storage';

const ALARM = 'refresh-community-list';
const BUNDLED: Record<Platform, unknown> = { youtube: bundledYoutube, facebook: bundledFacebook };

export type RefreshResult = { ok: true; source: CommunityList['source']; count: number } | { ok: false; error: string };

async function fetchList(platform: Platform): Promise<Record<string, CommunityEntry>> {
  const res = await fetch(`${COMMUNITY_LIST_BASE_URL}${platform}.json`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`${platform}: HTTP ${res.status}`);
  const parsed = parseCommunityList(await res.json(), platform);
  if (parsed.errors.length > 0) console.warn(`[slop-filter] ${platform} list has errors`, parsed.errors);
  return parsed.entries;
}

/** Fetch every platform's community list; fall back to the copies bundled with the extension. */
async function refreshCommunityList(): Promise<RefreshResult> {
  if (COMMUNITY_LIST_BASE_URL) {
    try {
      const lists = await Promise.all(PLATFORMS.map(fetchList));
      const entries = Object.assign({}, ...lists) as Record<string, CommunityEntry>;
      await communityListItem.setValue({ fetchedAt: Date.now(), source: 'remote', entries });
      return { ok: true, source: 'remote', count: Object.keys(entries).length };
    } catch (err) {
      console.warn('[slop-filter] could not fetch community lists', err);
      const current = await communityListItem.getValue();
      if (current.source === 'remote') {
        return {
          ok: false,
          error: `Fetch failed, keeping the list from ${new Date(current.fetchedAt).toLocaleString()}`,
        };
      }
    }
  }
  const entries = Object.assign({}, ...PLATFORMS.map((p) => parseCommunityList(BUNDLED[p], p).entries)) as Record<
    string,
    CommunityEntry
  >;
  await communityListItem.setValue({ fetchedAt: Date.now(), source: 'bundled', entries });
  return { ok: true, source: 'bundled', count: Object.keys(entries).length };
}

async function ensureAlarm() {
  if (!(await browser.alarms.get(ALARM))) {
    await browser.alarms.create(ALARM, { periodInMinutes: COMMUNITY_REFRESH_MINUTES });
  }
}

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(() => {
    void refreshCommunityList();
    void ensureAlarm();
  });
  browser.runtime.onStartup.addListener(() => void ensureAlarm());
  browser.alarms.onAlarm.addListener((alarm) => {
    if (alarm.name === ALARM) void refreshCommunityList();
  });
  browser.runtime.onMessage.addListener((message: unknown) => {
    if ((message as { type?: string })?.type === 'refresh-community-list') return refreshCommunityList();
    return undefined;
  });
});
