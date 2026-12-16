export type Platform = 'youtube' | 'facebook';

/** A piece of content on a page, extracted by a platform adapter. Detection only ever sees this. */
export interface ContentItem {
  platform: Platform;
  /** The outermost element for this item; hidden as a unit. */
  element: HTMLElement;
  kind: 'video' | 'short' | 'post' | 'watch';
  /** Normalized author id: "@handle" (lowercase) or a channel id like "UC…". */
  authorId?: string;
  authorName?: string;
  title?: string;
  text?: string;
  /** AI disclosure labels the platform itself shows on this item. */
  labels: string[];
}

export interface SignalResult {
  signal: string;
  /** 0..1, how strongly this signal says "AI-generated". */
  score: number;
  /** Shown to the user in the reminder, so it must make sense on its own. */
  reason: string;
}

export interface Verdict {
  score: number;
  hits: SignalResult[];
  isSlop: boolean;
  allowlisted: boolean;
}

export interface Settings {
  enabled: boolean;
  /** Items scoring at or above this are hidden. */
  threshold: number;
  useCommunityList: boolean;
}

export interface AuthorEntry {
  name?: string;
  addedAt: number;
}

export interface CommunityEntry {
  name: string;
  reason: string;
}

export interface CommunityList {
  fetchedAt: number;
  source: 'none' | 'bundled' | 'remote';
  /** Keyed by authorKey(). */
  entries: Record<string, CommunityEntry>;
}

export interface Stats {
  day: string;
  hiddenToday: number;
  hiddenTotal: number;
}

export interface DetectorContext {
  settings: Settings;
  userBlocklist: Record<string, AuthorEntry>;
  userAllowlist: Record<string, AuthorEntry>;
  community: Record<string, CommunityEntry>;
  /** Authors seen posting content the platform itself labeled as AI. */
  labeledAuthors: Record<string, AuthorEntry>;
}
