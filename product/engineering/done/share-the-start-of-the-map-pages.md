---
title: Share the start of the map pages
type: improvement
parent: "[[pages]]"
rank: 40
done: 2026-12-20
---

## Card

`mapClient.ts` and `engineeringClient.ts` each set up the same things: the redraw, live updates, undo, cut goals and the card dialog. Share that setup.

## Conversation

### 2026-12-20

- The two scripts differ only in the page path, the parts they redraw, and the drop targets.
- `dragToMove.ts` already shares the drag code.
- `visionClient.ts` repeats part of the setup too.

Finished the same day:

- `startMapPage` in `src/map/client/mapPage.ts` sets up the drag, the card dialog, the redraw, live updates, undo and cut goals. Each map script passes its page path, the parts it redraws, its move path and its drop targets.
- `redrawOnChange` in `redraw.ts` gives the map pages and the vision page their live updates.

## Confirmation

- A new map page sets up its redraw, live updates and undo with one call.
