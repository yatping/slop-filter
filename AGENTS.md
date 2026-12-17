# AGENTS.md

Guidance for AI coding agents working in this repository. People should start with
[README.md](README.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## What this is

Slop Filter is a WXT browser extension (Manifest V3, Chrome and Firefox) that hides
AI-generated videos and posts on YouTube and Facebook. It runs entirely in the browser.
The only network request it makes is fetching the community blocklists from this repo.
See [docs/architecture.md](docs/architecture.md) for how the parts fit together.

## Commands

Node.js 22+ (see `.nvmrc`).

```sh
npm install              # also runs `wxt prepare` (generates .wxt/)
npm run check            # typecheck + lint + format:check + unit tests. Run before every commit.
npm test                 # vitest unit tests only (happy-dom)
npm run format           # prettier --write
npm run build            # Chrome build in .output/chrome-mv3
npm run build:firefox
npm run test:e2e         # builds, then Playwright against the LIVE sites (network, slow, may be skipped by bot checks)
```

CI (`.github/workflows/ci.yml`) runs typecheck, lint, format check, unit tests and both
builds on every push and PR. Live e2e tests run weekly, not per PR.

`npm run validate:blocklists` points at a script that doesn't exist. Blocklist files are
validated by `tests/blocklists.test.ts`, so `npm test` covers them.

## Layout

```
src/core/          detection logic. Pure TypeScript, no DOM access beyond the item's element reference.
  types.ts         ContentItem, Verdict, Settings, DetectorContext, ...
  detector.ts      SIGNALS and evaluate(): scoring with noisy-OR
  authors.ts       author keys, URL → id parsing, lookupAuthor()
  communityList.ts parses and validates blocklists/*.json
src/adapters/      one folder per site: DOM → ContentItem. ALL selectors live in <site>/selectors.ts
src/content/       engine.ts (MutationObserver, fingerprints, applies UI), ui.ts (injected DOM), run.ts (wiring)
src/storage/       typed wrappers over WXT storage (sync: user lists and settings; local: caches and stats)
src/entrypoints/   background.ts (blocklist refresh), popup/, <site>.content/ content scripts
src/config.ts      PLATFORMS, blocklist URL, refresh interval, caps
blocklists/        community blocklists, one JSON file per platform
tests/             vitest unit tests; tests/fixtures/*.html are trimmed, anonymized page markup
e2e/               Playwright tests that load the built extension against real sites
docs/              architecture notes, README images, store listing
```

## Rules

- **Keep the layers apart.** Adapters extract data and never decide anything. The detector
  scores and never touches the page. The engine is the only thing that changes the page,
  through `src/content/ui.ts`. Keep this split: it's what makes each part testable alone.
- **Selectors go only in `src/adapters/<site>/selectors.ts`.** On Facebook, use roles,
  `aria-*`/`data-*` attributes and link shapes, never class names (they're generated).
- **Every signal must explain itself.** A signal's `reason` is shown to the user as-is, so
  it must make sense without context. Scores are tuned against the popup's threshold
  presets (0.7 / 0.85 / 0.99 in `src/entrypoints/popup/`). If you change a score or add a
  signal, update those presets, the score table in README.md, and the tests.
- **Display names are weak evidence.** Name-only matches use `nameKey()` and score lower.
  Never record a "labeled author" from a name alone (see `engine.ts`).
- **Injected markup** uses the `slop-filter` class prefix (`P` in `ui.ts`) and `data-slop-*`
  attributes, so `clearUi`/`clearAllUi` can find and remove it. Button handlers stop event
  propagation, because the sites' own click handlers wrap the cards.
- **Privacy is a feature.** Don't add analytics, remote calls or new permissions
  (`wxt.config.ts` asks only for `storage` and `alarms`). If one is truly needed, update
  PRIVACY.md and say so in the PR.
- **Fixtures must be anonymized.** When you add or refresh `tests/fixtures/*.html`, remove
  real names, photos and text. Keep tags, roles, attributes and link shapes.
- **Storage changes must stay backward compatible.** `getSettings()` merges stored values
  over `DEFAULT_SETTINGS`. Add new settings with defaults; don't rename keys.

## Common tasks

- **Selectors broke:** update the fixture, add a failing test in `tests/<site>-adapter.test.ts`,
  then fix `selectors.ts`. See CONTRIBUTING.md, "Fixing broken selectors".
- **New signal:** add it to `SIGNALS` in `src/core/detector.ts` with tests in `tests/detector.test.ts`.
- **New site:** follow CONTRIBUTING.md, "Adding a site". Touch `Platform`, `PLATFORMS`,
  `ID_FIELDS` in `communityList.ts`, the bundled list import in `background.ts`, and
  `blocklists/<site>.json`.
- **Blocklist entry:** edit `blocklists/<site>.json`. Each entry needs `name`, `reason`,
  `evidence` (URLs) and `added` (YYYY-MM-DD), plus `handle`/`channelId` (YouTube) or
  `url` (Facebook). Never add an entry without real, checkable evidence.

## Conventions

- TypeScript strict mode, ES modules. Prettier (`.prettierrc.json`) and ESLint decide style.
- Comments explain _why_. User-facing strings are plain and short.
- Commit messages in the imperative ("Fix Shorts shelf detection"). Add user-facing changes
  to `CHANGELOG.md` under _Unreleased_.
- Releases: bump `package.json`, move the changelog notes, then push a `vX.Y.Z` tag. The
  release workflow checks that the tag matches `package.json`.
