# Privacy Policy

_Last updated: 2026-12-16_

Slop Filter is built to work without collecting anything about you.

## What it reads

On youtube.com and facebook.com, the extension reads the page in your browser to find
videos and posts and decide whether to hide them: titles, post text, channel or page
names and links, and the AI labels those sites show. This happens entirely on your device.
Nothing it reads is sent anywhere.

## What it stores

In your browser's extension storage:

- **Your settings** and **the accounts you marked** as AI or not AI. These use your
  browser's sync storage, so they follow you if you're signed in to browser sync.
- **A cached copy of the community blocklist**, a count of hidden items, and a list of
  accounts that posted content the site itself labeled as AI. These stay on this device.

Uninstalling the extension deletes all of it.

## Network requests

The only request the extension makes is downloading the public community blocklists
from this GitHub repository (`raw.githubusercontent.com`) about twice a day. That request
contains nothing about you; GitHub sees it like any other file download.

There are no analytics, no tracking, no ads, and no accounts.

## Permissions

| Permission                             | Why                                              |
| -------------------------------------- | ------------------------------------------------ |
| Access to youtube.com and facebook.com | To find and hide content on those sites          |
| `storage`                              | To save your settings and lists                  |
| `alarms`                               | To refresh the community blocklist on a schedule |

## Changes

Changes to this policy are made in this file, so its history is public.
Questions: open an issue at https://github.com/yatping/slop-filter/issues.
