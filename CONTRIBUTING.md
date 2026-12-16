# Contributing

Thanks for helping! Bug reports, blocklist entries, selector fixes and new features are all
welcome. By taking part you agree to the [Code of Conduct](CODE_OF_CONDUCT.md).

## Setup

```sh
git clone https://github.com/yatping/slop-filter.git
cd slop-filter
npm install                       # Node.js 22+
npm run dev                       # opens Chrome with the extension and hot reload
```

Before opening a pull request, run:

```sh
npm run check                     # types, lint, formatting, unit tests
npm run format                    # fix formatting
```

## How it fits together

1. A **content script** per site (`src/entrypoints/*.content/`) starts the **engine**
   (`src/content/engine.ts`) with that site's **adapter**.
2. The **adapter** (`src/adapters/<site>/`) turns the page's DOM into `ContentItem`s:
   author, title or text, and any AI label the site shows. All selectors live in
   `selectors.ts`.
3. The **detector** (`src/core/detector.ts`) scores each item from its signals.
4. The engine hides items that reach the threshold and adds the reminder and buttons
   (`src/content/ui.ts`).

Detection never touches the DOM, and adapters never decide anything, so each part can be
tested on its own.

## Fixing broken selectors

Sites change their markup often. When something stops being detected:

1. On the live site, right-click a card or post → Inspect → copy the element's outerHTML.
2. Add a **trimmed and anonymized** version to `tests/fixtures/`: remove real people's
   names, photos and text. Keep the tags, roles, `aria-*`/`data-*` attributes and link shapes.
3. Add a test for it, then update `src/adapters/<site>/selectors.ts` until `npm test` passes.
4. If you can, confirm on the live site with `npm run test:e2e`.

Prefer tag names, roles, `aria-*`/`data-*` attributes and link patterns over class names.
Facebook's class names are generated and change constantly.

## Adding to the community blocklist

Open a [blocklist submission](https://github.com/yatping/slop-filter/issues/new?template=2-blocklist-submission.yml),
or a pull request editing `blocklists/<site>.json`.

YouTube entry:

```json
{
  "handle": "@ExampleChannel",
  "channelId": "UCxxxxxxxxxxxxxxxxxxxxxx",
  "name": "Example Channel",
  "reason": "AI voice-over and AI images, 30+ uploads a day",
  "evidence": ["https://www.youtube.com/@ExampleChannel/videos"],
  "added": "2026-12-16"
}
```

Facebook entry:

```json
{
  "url": "https://www.facebook.com/ExamplePage",
  "name": "Example Page",
  "reason": "AI-generated photos presented as real",
  "evidence": ["https://www.facebook.com/ExamplePage/posts/123"],
  "added": "2026-12-16"
}
```

Rules:

- The account must **mostly** publish AI-generated content without making that clear.
  Creators who sometimes use AI tools don't belong on the list.
- Evidence must be links others can check. "It feels like AI" isn't evidence.
- Reviewers check the evidence before merging. Owners who think they were listed by mistake
  can file a [removal request](https://github.com/yatping/slop-filter/issues/new?template=3-blocklist-removal.yml).

CI rejects entries that are malformed, duplicated or missing evidence.

## Adding a signal

Signals live in `src/core/detector.ts`. Each returns a score from 0 to 1 and a reason a
user can understand without context, because it's shown in the reminder. If you add one,
update the score table in the README and the threshold presets in the popup, and add tests.

## Adding a site

1. Add `src/adapters/<site>/` implementing `PlatformAdapter` (see `src/adapters/types.ts`).
2. Add `src/entrypoints/<site>.content/index.ts` (copy the Facebook one).
3. Add the platform to `Platform` in `src/core/types.ts` and `PLATFORMS` in `src/config.ts`,
   an empty `blocklists/<site>.json`, and the id rules in `src/core/communityList.ts`.
4. Add fixture tests and an e2e test.

## Commits and pull requests

- Keep pull requests focused on one change.
- Write commit messages in the imperative: "Fix Shorts shelf detection".
- Note user-facing changes in `CHANGELOG.md` under _Unreleased_.

## Releases (maintainers)

1. Move the _Unreleased_ notes in `CHANGELOG.md` under a new version heading.
2. Bump `version` in `package.json` to match.
3. Commit, then tag and push: `git tag v0.3.0 && git push origin v0.3.0`.

The release workflow checks that the tag matches `package.json`, runs all checks, builds
the Chrome and Firefox packages, and publishes a GitHub release with that version's notes.
