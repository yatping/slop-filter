# Contributing

## Fixing broken selectors

Sites change their markup often. When cards stop being detected:

1. On the live site, right-click a card → Inspect → copy the card element's outerHTML.
2. Add a trimmed version to `tests/fixtures/` and a test case for it.
3. Update `src/adapters/<site>/selectors.ts` until `npm test` passes.

Prefer tag names, `id`s, `href` patterns and ARIA attributes over generated class names.

## Adding a channel to the community blocklist

Open a "Blocklist submission" issue, or a PR editing `blocklists/youtube.json`:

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

Rules:
- At least one of `handle` / `channelId`; both is better.
- Evidence must be links others can check. "It feels like AI" is not evidence.
- The list is for channels that mostly publish AI-generated content, not creators who
  sometimes use AI tools.
- Creators who believe they were listed by mistake can open an issue; a maintainer
  will review it and remove the entry if the evidence doesn't hold up.

CI rejects entries that are malformed, duplicated or missing evidence.

## Adding a signal

Signals live in `src/core/detector.ts`. Each returns a score from 0 to 1 and a reason
a user can understand. If you add one, update the score table in the README and the
threshold presets in the popup, and add tests.

## Code

TypeScript, no framework. Run `npm test` and `npm run typecheck` before opening a PR.
