import { browser } from 'wxt/browser';
import { defineBackground } from 'wxt/utils/define-background';
import bundledYoutubeList from '../../blocklists/youtube.json';
import { COMMUNITY_LIST_URL, COMMUNITY_REFRESH_MINUTES } from '../config';
import { parseCommunityList } from '../core/communityList';
import { communityListItem } from '../storage';
import type { CommunityList } from '../core/types';

const ALARM = 'refresh-community-list';

export type RefreshResult = { ok: true; source: CommunityList['source']; count: number } | { ok: false; error: string };

/** Fetch the community list; fall back to the copy bundled with the extension. */
async function refreshCommunityList(): Promise<RefreshResult> {
  if (COMMUNITY_LIST_URL) {
    try {
      const res = await fetch(COMMUNITY_LIST_URL, { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const parsed = parseCommunityList(await res.json(), 'youtube');
      if (parsed.errors.length > 0) console.warn('[slop-filter] community list has errors', parsed.errors);
      await communityListItem.setValue({ fetchedAt: Date.now(), source: 'remote', entries: parsed.entries });
      return { ok: true, source: 'remote', count: Object.keys(parsed.entries).length };
    } catch (err) {
      console.warn('[slop-filter] could not fetch community list', err);
      const current = await communityListItem.getValue();
      if (current.source === 'remote') {
        return { ok: false, error: `Fetch failed, keeping the list from ${new Date(current.fetchedAt).toLocaleString()}` };
      }
    }
  }
  const parsed = parseCommunityList(bundledYoutubeList, 'youtube');
  await communityListItem.setValue({ fetchedAt: Date.now(), source: 'bundled', entries: parsed.entries });
  return { ok: true, source: 'bundled', count: Object.keys(parsed.entries).length };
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
