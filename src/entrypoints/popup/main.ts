import { browser } from 'wxt/browser';
import { authorUrl } from '../../core/authors';
import type { AuthorEntry } from '../../core/types';
import {
  communityListItem,
  getSettings,
  removeFromList,
  settingsItem,
  statsItem,
  today,
  updateSettings,
  userAllowlistItem,
  userBlocklistItem,
} from '../../storage';
import type { RefreshResult } from '../background';

const THRESHOLD_HELP: Record<string, string> = {
  '0.7':
    'Content the site labels as AI, accounts on either blocklist, and accounts that have posted labeled AI content before.',
  '0.85': 'Content the site labels as AI and accounts on either blocklist.',
  '0.99': 'Only accounts you marked as AI yourself.',
};

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

const enabled = $<HTMLInputElement>('enabled');
const threshold = $<HTMLSelectElement>('threshold');
const useCommunity = $<HTMLInputElement>('use-community');
const communityStatus = $('community-status');
const refresh = $<HTMLButtonElement>('refresh');

async function renderSettings() {
  const s = await getSettings();
  enabled.checked = s.enabled;
  useCommunity.checked = s.useCommunityList;
  // Pick the preset closest to the stored value.
  const options = [...threshold.options];
  const closest = options.reduce((a, b) =>
    Math.abs(Number(b.value) - s.threshold) < Math.abs(Number(a.value) - s.threshold) ? b : a,
  );
  threshold.value = closest.value;
  $('threshold-help').textContent = THRESHOLD_HELP[closest.value] ?? '';
  document.body.classList.toggle('disabled', !s.enabled);
}

async function renderStats() {
  const stats = await statsItem.getValue();
  $('hidden-today').textContent = String(stats.day === today() ? stats.hiddenToday : 0);
  $('hidden-total').textContent = String(stats.hiddenTotal);
}

async function renderCommunity() {
  const list = await communityListItem.getValue();
  const count = Object.keys(list.entries).length;
  const when = list.fetchedAt ? new Date(list.fetchedAt).toLocaleString() : 'never';
  const source = { none: 'not loaded yet', bundled: 'built-in copy', remote: 'online' }[list.source];
  communityStatus.textContent = `${count} accounts (${source}, updated ${when}).`;
}

function renderList(listId: string, countId: string, entries: Record<string, AuthorEntry>, list: 'block' | 'allow') {
  const ul = $(listId);
  ul.replaceChildren();
  const keys = Object.keys(entries).sort((a, b) => entries[b]!.addedAt - entries[a]!.addedAt);
  $(countId).textContent = keys.length ? `(${keys.length})` : '';
  if (keys.length === 0) {
    const li = document.createElement('li');
    li.className = 'muted';
    li.textContent = list === 'block' ? 'None yet. Hover a video or post and click “Mark as AI”.' : 'None.';
    ul.append(li);
    return;
  }
  for (const key of keys) {
    const id = key.split(/:(.*)/)[1] ?? key;
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = authorUrl(key, entries[key]!.name);
    a.target = '_blank';
    a.rel = 'noreferrer';
    a.textContent = entries[key]!.name || id;
    const site = document.createElement('span');
    site.className = 'site';
    site.textContent = key.startsWith('facebook:') ? 'Facebook' : 'YouTube';
    a.prepend(site);
    const remove = document.createElement('button');
    remove.type = 'button';
    remove.className = 'link';
    remove.textContent = 'Remove';
    remove.addEventListener('click', () => void removeFromList(list, key));
    li.append(a, remove);
    ul.append(li);
  }
}

async function renderLists() {
  renderList('block-list', 'block-count', await userBlocklistItem.getValue(), 'block');
  renderList('allow-list', 'allow-count', await userAllowlistItem.getValue(), 'allow');
}

enabled.addEventListener('change', () => void updateSettings({ enabled: enabled.checked }));
threshold.addEventListener('change', () => void updateSettings({ threshold: Number(threshold.value) }));
useCommunity.addEventListener('change', () => void updateSettings({ useCommunityList: useCommunity.checked }));
refresh.addEventListener('click', async () => {
  refresh.disabled = true;
  communityStatus.textContent = 'Refreshing…';
  const result = (await browser.runtime.sendMessage({ type: 'refresh-community-list' })) as RefreshResult;
  await renderCommunity();
  if (!result.ok) communityStatus.textContent += ` ${result.error}`;
  refresh.disabled = false;
});

settingsItem.watch(() => void renderSettings());
statsItem.watch(() => void renderStats());
communityListItem.watch(() => void renderCommunity());
userBlocklistItem.watch(() => void renderLists());
userAllowlistItem.watch(() => void renderLists());

void renderSettings();
void renderStats();
void renderCommunity();
void renderLists();
