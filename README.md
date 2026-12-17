<p align="center">
  <img src="assets/icon.svg" width="96" height="96" alt="Slop Filter icon">
</p>

<h1 align="center">Slop Filter</h1>

<p align="center">
  A browser extension that hides AI-generated content on YouTube and Facebook.<br>
  Runs entirely in your browser. No account, no tracking.
</p>

<p align="center">
  <a href="https://github.com/yatping/slop-filter/actions/workflows/ci.yml"><img src="https://github.com/yatping/slop-filter/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <a href="https://github.com/yatping/slop-filter/actions/workflows/e2e.yml"><img src="https://github.com/yatping/slop-filter/actions/workflows/e2e.yml/badge.svg" alt="Live site check"></a>
  <a href="https://github.com/yatping/slop-filter/releases/latest"><img src="https://img.shields.io/github/v/release/yatping/slop-filter?sort=semver" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/yatping/slop-filter" alt="MIT license"></a>
</p>

---

Hidden videos and posts aren't silently removed. Each leaves a one-line reminder saying
**why** it was hidden, with **Show** to see it anyway and **Not AI** to stop hiding that account.

<p align="center">
  <img src="docs/images/youtube.png" width="720" alt="YouTube search results with two videos replaced by Slop Filter reminders">
  <br><sub>Illustration with made-up videos.</sub>
</p>

## Features

- **YouTube**: home, subscriptions, search, channel pages, the watch-page sidebar and the
  Shorts shelf. On a video you open directly, a banner explains why it's flagged instead.
- **Facebook**: posts in your feed, groups, pages and search.
- **Uses the sites' own AI labels**: YouTube's "ⓘ AI" / "Altered or synthetic content" and
  Meta's "AI info".
- **Mark as AI** on any video or post to hide that account from then on.
- **Community blocklist**, maintained in this repo with evidence for every entry.
- **Explains every decision**, and lets you undo it in one click.
- **Private**: nothing you browse leaves your device. See the [privacy policy](PRIVACY.md).

<p align="center">
  <img src="docs/images/popup.png" width="280" alt="The Slop Filter popup: on/off switch, hidden counts, strictness setting, community blocklist and your marked accounts">
</p>

## Install

Store listings are on the way. Until then:

1. Download `slop-filter-<version>-chrome.zip` from the [latest release](https://github.com/yatping/slop-filter/releases/latest) and unzip it.
2. Open `chrome://extensions` (works in Chrome, Edge, Brave and other Chromium browsers).
3. Turn on **Developer mode**, click **Load unpacked**, and select the unzipped folder.

For Firefox, use the `-firefox.zip` from the same release via `about:debugging` → **Load Temporary Add-on**.

## How it decides

No tool can reliably tell AI content from human content, so Slop Filter only uses signals
it can explain:

| Signal                                                      | Score                             |
| ----------------------------------------------------------- | --------------------------------- |
| You marked the account as AI                                | 1.0                               |
| The site labels the content as AI-generated                 | 0.95                              |
| The account is on the [community blocklist](blocklists/)    | 0.9 (0.8 if matched by name only) |
| The account has posted other content the site labeled as AI | 0.75                              |

Signals are combined (`1 − Π(1 − score)`) and the item is hidden if the total reaches the
level set in the popup: **Strict** (0.7, the default), **Balanced** (0.85) or
**Only accounts I marked** (0.99). Accounts you mark as **Not AI** are never hidden.

## Community blocklist

The lists in [`blocklists/`](blocklists/) are for accounts that **mostly** publish
AI-generated content without saying so, not for creators who sometimes use AI tools.
Every entry needs evidence others can check, and CI rejects entries without it.

- Suggest an account: [blocklist submission](https://github.com/yatping/slop-filter/issues/new?template=2-blocklist-submission.yml)
- Listed by mistake: [removal request](https://github.com/yatping/slop-filter/issues/new?template=3-blocklist-removal.yml)

The extension downloads the lists from this repo about twice a day, so merged changes
reach users without a new release.

## Development

Requires Node.js 22+.

```sh
npm install
npm run dev              # Chrome with the extension loaded and hot reload
npm run dev:firefox
npm run check            # types, lint, formatting and unit tests
npm run test:e2e         # live tests against YouTube and Facebook (run `npx playwright install chromium` once)
```

```
src/
  core/          detection: signals, scoring, blocklist parsing (no DOM)
  adapters/      one folder per site; all DOM selectors live in */selectors.ts
  content/       engine (watches the page) and the injected UI
  storage/       extension storage wrappers
  entrypoints/   background worker, popup, per-site content scripts
blocklists/      community-maintained lists
tests/           unit tests and saved page markup (fixtures)
e2e/             Playwright tests against the live sites
```

See [docs/architecture.md](docs/architecture.md) for how the parts fit together, and
[CONTRIBUTING.md](CONTRIBUTING.md) for how to fix selectors, add a site or a signal,
and how releases work.

## Roadmap

- [x] YouTube
- [x] Facebook
- [ ] Chrome Web Store and Firefox Add-ons listings
- [ ] Text and metadata heuristics, each with an explanation
- [ ] Translations of the sites' AI labels beyond English
- [ ] More sites (Instagram, TikTok, X)
- [ ] Optional on-device classifier

## License

[MIT](LICENSE). Not affiliated with YouTube, Google, Facebook or Meta.
