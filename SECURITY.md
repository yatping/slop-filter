# Security Policy

## Supported versions

Only the latest release gets security fixes.

## Reporting a vulnerability

Please **don't** open a public issue. Report it privately through
[GitHub's private vulnerability reporting](https://github.com/yatping/slop-filter/security/advisories/new).

Include what you found, how to reproduce it, and what an attacker could do with it.
You'll get a reply within 7 days. Once it's fixed and released, you'll be credited in the
advisory unless you'd rather not be.

## What's in scope

- Script injection through content the extension reads from pages (titles, names, post text)
- Data the extension stores leaking to websites or third parties
- The community blocklist being used to make the extension do something it shouldn't
- Anything that lets a website read or change the extension's settings or lists

Blocklist entries you disagree with aren't security issues; open a normal issue for those.
