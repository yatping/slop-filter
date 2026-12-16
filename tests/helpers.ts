import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { DEFAULT_SETTINGS } from '../src/storage';
import type { ContentItem, DetectorContext } from '../src/core/types';

export function loadFixture(name: string): void {
  document.body.innerHTML = readFileSync(resolve(__dirname, 'fixtures', name), 'utf8');
}

export function makeContext(overrides: Partial<DetectorContext> = {}): DetectorContext {
  return {
    settings: { ...DEFAULT_SETTINGS },
    userBlocklist: {},
    userAllowlist: {},
    community: {},
    labeledAuthors: {},
    ...overrides,
  };
}

export function makeItem(overrides: Partial<ContentItem> = {}): ContentItem {
  return {
    platform: 'youtube',
    element: document.createElement('div'),
    kind: 'video',
    authorId: '@someone',
    authorName: 'Someone',
    title: 'A video',
    labels: [],
    ...overrides,
  };
}
