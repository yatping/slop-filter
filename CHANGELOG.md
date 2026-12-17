# Changelog

All notable changes to this project are documented here.
The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [0.2.1] - 2026-12-17

### Changed

- New logo and extension icon.

## [0.2.0] - 2026-12-16

### Added

- Facebook support: feed, group, page and search posts, including Meta's "AI info" label.
- Community blocklist for Facebook (`blocklists/facebook.json`).
- Accounts can be marked by display name when a card has no link to them
  (YouTube's watch-page sidebar).
- Detection of YouTube's "ⓘ AI" badge ("Content was made with AI").
- Live end-to-end tests for YouTube and Facebook, run weekly in CI.
- Extension icon, privacy policy, security policy, code of conduct, release workflow.

### Changed

- The popup lists accounts from both sites and explains each strictness level.

## [0.1.0] - 2026-12-16

### Added

- YouTube support: home, search, sidebar and Shorts shelf cards; banner on watch pages.
- Hidden items leave a reminder with **Show** and **Not AI**.
- Signals: platform AI labels, your blocklist, the community blocklist, and accounts
  previously seen posting labeled content.
- Popup with on/off, strictness presets, stats and list management.

[Unreleased]: https://github.com/yatping/slop-filter/compare/v0.2.1...HEAD
[0.2.1]: https://github.com/yatping/slop-filter/compare/v0.2.0...v0.2.1
[0.2.0]: https://github.com/yatping/slop-filter/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/yatping/slop-filter/releases/tag/v0.1.0
