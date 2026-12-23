---
title: Check stored data before the code uses it
type: improvement
parent: "[[hosts]]"
rank: 100
---

## Card

The browser code reads data from `sessionStorage`, IndexedDB and the server, and tells TypeScript its shape with `as`. Nothing checks the shape. Check the stored data, and decide whether the server answers need a check.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- `demo.ts` reads the saved demo files with `JSON.parse(saved) as [string, string][]`. If the saved text has another shape, the demo shows nothing until the tab closes, and Reset never appears.
- `savedFolder.ts` reads the recent folders with `as SavedFolder[]`. It already handles the one old shape it knows.
- `mapServerProductSwitch.ts`, `BoardDialog.svelte` and `CardDialog.svelte` use `(await response.json()) as …`. The answers come from this product's own server, built from the same types, so the risk is low.
- `browserPages.ts` uses `as unknown as typeof EventSource` for the stand-in that the browser hosts give the pages.
- `grep -rnE '\) as |as unknown as' src` lists the places.

## Confirmation

- Stored data with the wrong shape does not stop a page. The page starts as if nothing was stored.
- The Conversation says which of the other `as` uses stay, and why.
