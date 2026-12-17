# Chrome Web Store listing

Kept here so the listing can be reviewed and updated like code.

## Summary (max 132 characters)

Hide AI-generated videos and posts on YouTube and Facebook. Every hidden item says why, with one click to show it.

## Category

Tools (language: English)

## Description

Slop Filter hides AI-generated content on YouTube and Facebook, and tells you why.

Hidden videos and posts aren't silently removed. Each one leaves a short reminder explaining
why it was hidden, with "Show" to see it anyway and "Not AI" to stop hiding that account.

HOW IT DECIDES
• The site's own AI labels: YouTube's "AI" / "Altered or synthetic content" and Meta's "AI info"
• Accounts you mark with the "Mark as AI" button
• An optional community blocklist, maintained in public with evidence for every entry
• Accounts that have posted other content the site labeled as AI

Choose how strict to be: Strict, Balanced, or only the accounts you marked yourself.

WHERE IT WORKS
• YouTube: home, subscriptions, search, channel pages, the sidebar next to videos, and the Shorts shelf. On a video you open directly, a banner explains why it's flagged.
• Facebook: posts in your feed, groups, pages and search.

PRIVATE BY DESIGN
• Runs entirely in your browser. Nothing you browse is sent anywhere.
• No account, no analytics, no ads.
• The only network request downloads the public community blocklist from GitHub.

OPEN SOURCE
Slop Filter is free and open source (MIT). Report problems, suggest accounts for the
blocklist, or contribute at https://github.com/yatping/slop-filter

No tool can identify AI content perfectly. Slop Filter only acts on signals it can explain,
and every decision can be undone in one click.

Not affiliated with YouTube, Google, Facebook or Meta.

## Privacy practices

**Single purpose:** Hide AI-generated content on YouTube and Facebook, with a reminder explaining why each item was hidden.

**Permission justifications**

- `storage`: Saves the user's settings, the accounts they marked as AI or not AI, a cached copy of the public community blocklist, and a count of hidden items.
- `alarms`: Refreshes the public community blocklist from GitHub about twice a day.
- Host permissions (youtube.com, facebook.com): The content scripts read video and post details on these two sites to decide what to hide, and add the reminder and buttons to the page. They run nowhere else.

**Remote code:** No. All code is in the package. The community blocklist is a JSON data file, not code.

**Data usage:** Collects none of the listed data types. Certifies: no selling or transfer of user data to third parties, no use for unrelated purposes, no use for creditworthiness or lending.

**Privacy policy URL:** https://github.com/yatping/slop-filter/blob/main/PRIVACY.md

## Assets

- Icon: `public/icon/128.png`
- Screenshots (1280×800): `screenshot-1-reminders.png`, `screenshot-2-popup.png`
- Small promo tile (440×280): `promo-small-440x280.png`

Firefox Add-ons: see [firefox.md](firefox.md).

## Other fields

- Homepage URL: https://github.com/yatping/slop-filter
- Support URL: https://github.com/yatping/slop-filter/issues
- Visibility: Public; all regions
