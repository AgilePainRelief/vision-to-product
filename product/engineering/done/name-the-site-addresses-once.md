---
title: Name the addresses of the site once
type: improvement
parent: "[[hosts]]"
rank: 110
done: 2026-12-23
---

## Card

The web app and the published pages link to the home page, the demo and Get started with bare strings such as `'../demo/'`. Name each address once, as `src/links.ts` does for web addresses.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- `grep -rnE "'\.\./(demo/|get-started/)?'" src/web` lists them, in `app.ts` and `published.ts`.
- The paragraph `link('About Vision to Product', '../')` is written three times in `app.ts`.
- The rule in `AGENTS.md` names web addresses. These are paths inside the site, so the rule may not cover them.

Finished 2026-12-23:

- `SITE_HOME`, `SITE_DEMO` and `SITE_GET_STARTED` are in `src/web/sitePaths.ts`. `aboutLink` in `app.ts` draws the About paragraph.

## Confirmation

- Each address of the site is written once.
