---
title: Undo everywhere
type: story
parent: "[[change-a-card]]"
slice: next
rank: 19
status: raw
done: 2026-12-24
---

## Card

Every page where you can change a file has **Undo**, and one undo history covers every change, whatever page it was made on.

## Conversation

### 2026-12-10

Mark, with Claude, after building undo for moves on the story map in [[drag-to-step-row-cannot-be-undone]].

- Undo should be on every page where it makes sense, not only on the story map. Editing is coming soon, in [[edit-a-card]].
- Today the undo history stores file changes: each file's text before and after a change. It knows nothing about moves, so an edit can go on the same history.
- Today these parts are tied to the story map: the names `moveHistory` and `move()` in `src/map/`, the Undo button in the map's legend line, ⌘Z in the map's browser script, the redraw after an undo, and the Undo section in `docs/story-map.md`.
- Today the only other change a page makes is "Create board" on the vision page.

Claude suggested this shape. Mark has not decided it yet:

- One undo history for the product folder, shared by every page and every kind of change. After an edit and then a move, the first undo puts back the move.
- The Undo button and ⌘Z live in the page frame, with the sidebar and breadcrumb, so every tool page has them.
- The button names what it undoes, for example "Undo move of Search by ingredient". On the vision page an undo can put back a map move you cannot see, and the label makes that clear.
- Each page redraws itself after an undo, as [[update-the-map-in-place]] asks.
- The docs get a page about changing files, with undo in it. The story map page links to it.
- Build it together with [[edit-a-card]], when a second kind of change arrives.

### 2026-12-11

Mark decided the scope of [[edit-a-card]]. It takes part of this story:

- Undo for edits, on the map and on the vision page.
- An Undo button that says what it will undo.

Those two Confirmation items moved to [[edit-a-card]]. This story keeps one history across every page in the web app and the demo, Undo for "Create board", and Undo on later tool pages.

## Confirmation

- An undo on any tool page puts back the latest change, whatever page it was made on.
- "Create board" on the vision page can be undone.
