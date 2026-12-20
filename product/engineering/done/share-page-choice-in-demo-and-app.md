---
title: Pick the page the same way in the demo and the web app
type: improvement
parent: "[[hosts]]"
rank: 20
done: 2026-12-20
---

## Card

`demo.ts` and `app.ts` each join the page paths to query names, and each pick the page from the query. Share that code.

## Conversation

### 2026-12-20

- Both files hold the same `pageHrefs` map and the same branches on `VISION_QUERY` and `ENGINEERING_QUERY`.
- A new tool page needs both files changed.

Finished the same day:

- `queryPages.ts` lists each page with its query, how to show it, and its browser script. `showPageInQuery` picks the page for both the demo and the web app.
- The web app now looks for new photos on every page, not only on the vision page.

## Confirmation

- A new tool page needs one change for both the demo and the web app.
