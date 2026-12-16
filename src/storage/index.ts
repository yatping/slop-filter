import { storage } from 'wxt/utils/storage';
import { MAX_LABELED_AUTHORS } from '../config';
import type { AuthorEntry, CommunityList, DetectorContext, Settings, Stats } from '../core/types';

export const DEFAULT_SETTINGS: Settings = {
  enabled: true,
  threshold: 0.7,
  useCommunityList: true,
};

// sync: follows the user across browsers. local: caches and stats.
export const settingsItem = storage.defineItem<Settings>('sync:settings', { fallback: DEFAULT_SETTINGS });
export const userBlocklistItem = storage.defineItem<Record<string, AuthorEntry>>('sync:userBlocklist', {
  fallback: {},
});
export const userAllowlistItem = storage.defineItem<Record<string, AuthorEntry>>('sync:userAllowlist', {
  fallback: {},
});
export const communityListItem = storage.defineItem<CommunityList>('local:communityList', {
  fallback: { fetchedAt: 0, source: 'none', entries: {} },
});
export const labeledAuthorsItem = storage.defineItem<Record<string, AuthorEntry>>('local:labeledAuthors', {
  fallback: {},
});
export const statsItem = storage.defineItem<Stats>('local:stats', {
  fallback: { day: '', hiddenToday: 0, hiddenTotal: 0 },
});

export async function getSettings(): Promise<Settings> {
  // Merge so settings added in later versions get their defaults.
  return { ...DEFAULT_SETTINGS, ...(await settingsItem.getValue()) };
}

export async function updateSettings(patch: Partial<Settings>): Promise<void> {
  await settingsItem.setValue({ ...(await getSettings()), ...patch });
}

export async function loadDetectorContext(): Promise<DetectorContext> {
  const [settings, userBlocklist, userAllowlist, community, labeledAuthors] = await Promise.all([
    getSettings(),
    userBlocklistItem.getValue(),
    userAllowlistItem.getValue(),
    communityListItem.getValue(),
    labeledAuthorsItem.getValue(),
  ]);
  return { settings, userBlocklist, userAllowlist, community: community.entries, labeledAuthors };
}

/** Call onChange whenever anything the detector depends on changes. Returns an unwatch function. */
export function watchDetectorContext(onChange: () => void): () => void {
  const unwatchers = [settingsItem, userBlocklistItem, userAllowlistItem, communityListItem, labeledAuthorsItem].map(
    (item) => item.watch(() => onChange()),
  );
  return () => unwatchers.forEach((u) => u());
}

/** Block an author; also removes them from the allowlist. */
export async function blockAuthor(key: string, name?: string): Promise<void> {
  const [block, allow] = await Promise.all([userBlocklistItem.getValue(), userAllowlistItem.getValue()]);
  block[key] = { name, addedAt: Date.now() };
  delete allow[key];
  await Promise.all([userBlocklistItem.setValue(block), userAllowlistItem.setValue(allow)]);
}

/** Never hide this author; also removes them from the blocklist. */
export async function allowAuthor(key: string, name?: string): Promise<void> {
  const [block, allow] = await Promise.all([userBlocklistItem.getValue(), userAllowlistItem.getValue()]);
  allow[key] = { name, addedAt: Date.now() };
  delete block[key];
  await Promise.all([userBlocklistItem.setValue(block), userAllowlistItem.setValue(allow)]);
}

export async function removeFromList(list: 'block' | 'allow', key: string): Promise<void> {
  const item = list === 'block' ? userBlocklistItem : userAllowlistItem;
  const value = await item.getValue();
  delete value[key];
  await item.setValue(value);
}

export async function rememberLabeledAuthor(key: string, name?: string): Promise<void> {
  const value = await labeledAuthorsItem.getValue();
  if (value[key]) return;
  value[key] = { name, addedAt: Date.now() };
  const keys = Object.keys(value);
  if (keys.length > MAX_LABELED_AUTHORS) {
    keys
      .sort((a, b) => value[a]!.addedAt - value[b]!.addedAt)
      .slice(0, keys.length - MAX_LABELED_AUTHORS)
      .forEach((k) => delete value[k]);
  }
  await labeledAuthorsItem.setValue(value);
}

export function today(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export async function addHidden(count: number): Promise<void> {
  const stats = await statsItem.getValue();
  const day = today();
  await statsItem.setValue({
    day,
    hiddenToday: (stats.day === day ? stats.hiddenToday : 0) + count,
    hiddenTotal: stats.hiddenTotal + count,
  });
}
