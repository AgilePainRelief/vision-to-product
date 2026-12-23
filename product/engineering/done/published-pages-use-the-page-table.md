---
title: Published pages use the page table
type: improvement
parent: "[[hosts]]"
rank: 50
done: 2026-12-23
---

## Card

`published.ts` joins each page name to its show function and its browser script in a chain of `if` branches. `QUERY_PAGES` in `queryPages.ts` holds the same joins for the demo and the web app. Let the published pages read that table.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- A new tool page needs both places changed. A missed place fails only on the published site.
- The published pages differ in some ways. They stop dragging. The vision page removes its buttons and loads no script.

Finished 2026-12-23:

- `published.ts` finds its page with `pageNamed` from `queryPages.ts`. The page name in each `web/*/index.html` is the same word as the query.
- The vision page still removes its buttons and loads no script.

## Confirmation

- A new tool page needs one change for the demo, the web app and the published site.
