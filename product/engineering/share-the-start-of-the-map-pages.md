---
title: Share the start of the map pages
type: improvement
parent: "[[pages]]"
rank: 40
---

## Card

`mapClient.ts` and `engineeringClient.ts` each set up the same things: the redraw, live updates, undo, cut goals and the card dialog. Share that setup.

## Conversation

### 2026-12-20

- The two scripts differ only in the page path, the parts they redraw, and the drop targets.
- `dragToMove.ts` already shares the drag code.
- `visionClient.ts` repeats part of the setup too.

## Confirmation

- A new map page sets up its redraw, live updates and undo with one call.
