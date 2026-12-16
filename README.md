# Slop Filter

A browser extension that hides AI-generated content on YouTube (Facebook is next).
Hidden items leave a one-line reminder saying why, with **Show** and **Not AI** buttons,
so nothing disappears without an explanation.

Everything runs in your browser. No account, no tracking, no server. The only network
request is downloading the public community blocklist from this repository.

## How it decides

No tool can reliably tell AI content from human content, so Slop Filter adds up signals
it can explain:

| Signal | Score |
|---|---|
| You marked the channel as AI | 1.0 |
| YouTube labels the video "Altered or synthetic content" | 0.95 |
| The channel is on the [community blocklist](blocklists/youtube.json) | 0.9 |
| The channel has posted other videos YouTube labeled as AI | 0.75 |

Signals are combined (`1 − Π(1 − score)`), and the item is hidden if the total reaches the
level set in the popup: **Strict** (0.7), **Balanced** (0.85) or **Only channels I marked** (0.99).
Channels you mark as **Not AI** are never hidden.

On a watch page the video isn't hidden (you opened it on purpose); a banner explains
why it's flagged instead.

## Install for development

```sh
npm install
npm run dev          # opens Chrome with the extension loaded and hot reload
```

Or build it and load it by hand: `npm run build`, open `chrome://extensions`, turn on
Developer mode, click **Load unpacked** and pick `.output/chrome-mv3`.

```sh
npm test             # unit + DOM fixture tests, and blocklist validation
npm run typecheck
npm run build:firefox
npm run test:e2e     # builds, then checks the extension on the live YouTube site
npm run test:e2e:headed   # same, with a visible browser
```

The live tests (`e2e/`) catch YouTube markup changes. They run weekly in CI and on
demand, not on every PR. If YouTube shows its "unusual traffic" check, they're skipped
rather than failed; run them again later. Run `npx playwright install chromium` once first.

## Project layout

```
src/
  core/            detection: types, signals, scoring, blocklist parsing (no DOM)
  adapters/        one folder per site; all DOM selectors live in */selectors.ts
  content/         engine (watches the page) and the injected UI
  storage/         chrome.storage wrappers
  entrypoints/     background worker, popup, per-site content scripts
blocklists/        community-maintained lists, validated in CI
tests/fixtures/    saved snippets of real page markup
e2e/               Playwright tests against live YouTube
```

## Roadmap

- [x] YouTube: feed, search, sidebar, Shorts shelf, watch page banner
- [x] User and community blocklists, platform AI labels
- [ ] Facebook adapter (posts, Reels, Meta's "AI info" label)
- [ ] Text and metadata heuristics, each with an explanation
- [ ] Chrome Web Store and Firefox Add-ons release, translations
- [ ] Optional on-device classifier

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). The most useful contributions are fixing
selectors when YouTube changes its markup and adding blocklist entries with evidence.

## License

[MIT](LICENSE)
