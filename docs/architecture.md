# Architecture

How Slop Filter turns a web page into hidden items with explanations. For setup and
contribution steps, see [CONTRIBUTING.md](../CONTRIBUTING.md).

## Overview

```
 ┌──────────────── content script (per site) ────────────────┐
 │                                                            │
 │  page DOM ──► Adapter ──► ContentItem ──► Detector ──► Verdict
 │                  ▲                           ▲           │  │
 │                  │                           │           ▼  │
 │               Engine ◄── MutationObserver    │      UI (ui.ts)
 │                  │       + site nav events   │   reminder / banner / buttons
 │                  ▼                           │           │  │
 │           EngineEffects ──► storage ─────────┘◄──────────┘  │
 └────────────────────────────────┬───────────────────────────┘
                                  │ watch()
        popup ◄──► storage ◄──────┤
                                  │
   background worker ── alarm ──► fetch blocklists/*.json ──► storage (local:communityList)
```

The extension is built with [WXT](https://wxt.dev). `src/` is the source dir, and each
file in `src/entrypoints/` becomes part of the manifest.

## Components

### Adapters (`src/adapters/`)

An adapter implements `PlatformAdapter` (`src/adapters/types.ts`):

- `findItems(root)`: every feed card or post in the DOM, as `ContentItem`s. Only the
  outermost elements: nested matches are dropped with `el.parentElement?.closest(...)`.
- `findOpenItem(doc)` (optional): the item the user opened on purpose, such as a YouTube
  watch page. It gets a banner instead of being hidden.
- `onNavigate(cb)` (optional): hooks into the site's client-side navigation (YouTube's
  `yt-navigate-finish` and `yt-page-data-updated`).

A `ContentItem` holds the element to hide, `kind` (`video`, `short`, `post`, `watch`),
author id and name, title or text, and `labels`: any AI disclosure text the site shows.
Adapters extract data and decide nothing.

Every selector lives in `selectors.ts`, so when a site changes its markup only that file
changes. YouTube matches its AI badge with `AI_LABEL_PATTERNS` against text and
`aria-label`. Facebook matches "AI info" / "Made with AI" only in short leaf elements and
`aria-label`s, so post text that mentions the phrase doesn't count.

### Author identity (`src/core/authors.ts`)

Lists are keyed by **author key**:

| Form                     | Example                     | When                                                         |
| ------------------------ | --------------------------- | ------------------------------------------------------------ |
| `<platform>:<id>`        | `youtube:@somechannel`      | id from a link: `@handle` (lowercased) or `UC…` channel id   |
|                          | `facebook:1000123`          | numeric id, or the lowercased vanity name                    |
| `<platform>:name:<name>` | `youtube:name:some channel` | only a display name was shown (e.g. YouTube's watch sidebar) |

`lookupAuthor()` tries the exact key first, then the normalized display name, and reports
whether it matched by name only. Display names aren't unique, so name-only matches count
for less.

### Detector (`src/core/detector.ts`)

`evaluate(item, ctx)` runs each function in `SIGNALS`. Each returns `null` or
`{ signal, score, reason }`:

| Signal                | Score     | Source                                                                  |
| --------------------- | --------- | ----------------------------------------------------------------------- |
| `user-blocklist`      | 1.0       | the user clicked **Mark as AI**                                         |
| `platform-label`      | 0.95      | `item.labels` is not empty                                              |
| `community-blocklist` | 0.9 / 0.8 | in `blocklists/*.json` (0.8 if matched by name only); can be turned off |
| `labeled-author`      | 0.75      | this author was seen before with a platform AI label                    |

Scores combine as a noisy-OR, `1 − Π(1 − score)`. An item is hidden when the extension is
on, at least one signal fired, and the score is at or above `settings.threshold`. Authors
on the user's allowlist (**Not AI**) skip all signals.

The popup's presets: **Strict** 0.7 (any signal), **Balanced** 0.85 (site labels, your
marks and id-matched community entries; a name-only community match or `labeled-author`
alone falls short), **Only accounts I marked** 0.99.

### Engine (`src/content/engine.ts`)

The engine connects an adapter, the detector and the UI:

- **Scanning:** one scan at start, then debounced scans (150 ms) on DOM mutations and
  navigation, plus a scan every 3 s for text-only changes the observer misses.
- **Fingerprints:** YouTube reuses card elements for new content. Each processed element
  gets `data-slop-fp`: author id, name, title, the first 100 characters of text, and
  labels. An element is processed again only when its fingerprint changes. An empty
  fingerprint means "not rendered yet".
- **Per card:** clear old UI, record labeled authors (by real id only), evaluate, then
  hide with a reminder or add a **Mark as AI** button. **Show** sets `data-slop-revealed`
  for the current fingerprint, so the card stays shown until its content changes.
- **Open item:** shows a banner with **Mark as AI**, **Not AI** and dismiss. Dismissal is
  remembered per fingerprint with `data-slop-dismissed`.
- **Stats:** a hidden fingerprint is counted once per page session, so re-renders don't
  inflate "hidden today".
- **Effects:** the engine never writes storage itself. It calls `EngineEffects`
  (`block`, `allow`, `labeledAuthorSeen`, `hidden`), which `run.ts` connects to storage.
  Tests can pass fakes.

`src/content/run.ts` is the shared body of every content script: load the
`DetectorContext`, start the engine, and call `rescanAll()` whenever storage changes. A
change made in the popup or another tab applies right away.

### UI (`src/content/ui.ts`, `style.css`)

All injected elements use the `slop-filter` class prefix. `clearUi(el)` and
`clearAllUi(doc)` remove them cleanly. Button clicks call `preventDefault` and
`stopPropagation`, because the cards sit inside the sites' own link and click handlers.
`document.documentElement.dataset.slopFilterPlatform` lets the CSS style each site.

### Storage (`src/storage/index.ts`)

| Key              | Area  | Contents                                                              |
| ---------------- | ----- | --------------------------------------------------------------------- |
| `settings`       | sync  | `enabled`, `threshold`, `useCommunityList`                            |
| `userBlocklist`  | sync  | accounts marked as AI: author key → `{name, addedAt}`                 |
| `userAllowlist`  | sync  | accounts marked **Not AI**                                            |
| `communityList`  | local | merged parsed blocklists, with `source` and `fetchedAt`               |
| `labeledAuthors` | local | authors seen with platform AI labels, capped at 5000 (oldest dropped) |
| `stats`          | local | hidden today and total                                                |

`blockAuthor` and `allowAuthor` each remove the author from the other list. `getSettings`
merges stored values over `DEFAULT_SETTINGS`, so settings added later get defaults.

### Background worker (`src/entrypoints/background.ts`)

On install, and every 12 hours via `browser.alarms`, it fetches
`blocklists/<platform>.json` from `main` on GitHub (`COMMUNITY_LIST_BASE_URL` in
`src/config.ts`). It parses them with `parseCommunityList` and stores the merged entries.
If a fetch fails, it keeps a previously fetched remote list. If there is none, it uses the
copies bundled at build time. The popup can trigger a refresh with a
`refresh-community-list` message.

### Community blocklists (`blocklists/`)

One file per platform: `{ "version": 1, "platform": "...", "entries": [...] }`.
`parseCommunityList` checks each entry (ids, `name`, `reason`, non-empty `evidence` URLs,
`added` date, no duplicates). The extension uses the same function at runtime, and
`tests/blocklists.test.ts` uses it so CI rejects bad entries. A YouTube entry may have
both `handle` and `channelId`, and a Facebook entry may have `url` and `altUrl`. Each id
becomes its own key.

## Testing

- **Unit tests** (`tests/`, vitest + happy-dom): detector, author parsing, blocklist
  parsing, engine behavior, and adapters against saved markup in `tests/fixtures/`.
  `tests/helpers.ts` provides `loadFixture`, `makeContext` and `makeItem`.
- **Live tests** (`e2e/`, Playwright): load `.output/chrome-mv3` into Chromium, block an
  account by writing to storage from the service worker, and check it gets hidden on the
  real site. Tests skip themselves when YouTube shows a bot check. They run weekly in CI
  to catch markup changes early.

## Builds and releases

`wxt build` and `wxt zip` write to `.output/`. Pushing a `v*` tag runs
`.github/workflows/release.yml`. It checks that the tag matches `package.json`, runs
`npm run check`, zips the Chrome and Firefox builds, and publishes a GitHub release whose
notes come from that version's section in `CHANGELOG.md`.
