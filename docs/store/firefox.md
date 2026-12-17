# Firefox Add-ons (AMO) listing

Kept here so the listing can be reviewed and updated like code. The Chrome Web Store
listing is in [listing.md](listing.md); the description is shared.

Submit at https://addons.mozilla.org/developers/addon/submit/ → **On this site**.

## Files

- Add-on: `slop-filter-<version>-firefox.zip` (from the GitHub release, or `npm run zip:firefox` → `.output/`)
- Source code: `slop-filter-<version>-sources.zip` from the same place. Answer **Yes** to "Do you need to
  submit source code?", because the package is bundled by WXT/Vite.

## Name

Slop Filter

## Add-on URL

`slop-filter` (https://addons.mozilla.org/firefox/addon/slop-filter/)

## Summary (max 250 characters)

Hides AI-generated videos and posts on YouTube and Facebook. Every hidden item leaves a reminder saying why, with one click to show it or to stop hiding that account. Runs entirely in your browser: no account, no tracking.

## Description

Same as the Chrome listing's [Description](listing.md#description). AMO allows a little
markdown-like formatting, so the plain text and • bullets paste as they are.

## Categories

- Social & Communication
- Photos, Music & Videos

## Tags

youtube, facebook, ai, content filter, privacy

## Support

- Support website: https://github.com/yatping/slop-filter/issues
- Homepage: https://github.com/yatping/slop-filter
- Support email: optional; leave empty or add a project address

## License

MIT License

## Privacy policy

Slop Filter collects no data, so AMO doesn't require a policy. To add one anyway, paste the
text of [PRIVACY.md](../../PRIVACY.md). The manifest declares
`data_collection_permissions: { required: ["none"] }`.

## Images

- Icon: taken from the package (`icon/128.png`)
- Screenshots (1280×800): `screenshot-1-reminders.png`, `screenshot-2-popup.png`

## Notes to reviewer

```
Build from the attached source zip:

  Requirements: Node.js 22 or later, npm 10 or later (any OS)
  npm ci
  npx wxt build -b firefox

The output in .output/firefox-mv2/ is identical to the submitted package.
(`npm run zip:firefox` builds and zips it the same way.)

What it does: content scripts on www.youtube.com and www.facebook.com read video/post
details (author, title, the sites' own AI labels) and hide items judged AI-generated,
leaving a reminder that explains why.

Network: the only request is the background script fetching two public JSON data files
(community blocklists) from
https://raw.githubusercontent.com/yatping/slop-filter/main/blocklists/{youtube,facebook}.json
about every 12 hours. They are parsed and validated as data (src/core/communityList.ts);
no remote code is loaded or executed. Copies are bundled in the package as a fallback.

No analytics, no user data leaves the browser. Permissions: storage (settings and lists),
alarms (the 12-hour refresh).

To test: install, open youtube.com, click "Mark as AI" on any video card. That channel's
videos are then replaced by a one-line reminder with "Show" and "Not AI" buttons.
```
