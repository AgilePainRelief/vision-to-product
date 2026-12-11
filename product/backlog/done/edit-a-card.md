---
title: Edit a card
type: story
parent: "[[change-a-card]]"
slice: next
rank: 15
status: refined
done: 2026-12-11
---

## Card

You edit a card's title and sections on the map, or the vision board's title and boxes on the vision page, and the change goes to the file.

## Conversation

### 2026-12-11

Mark, with Claude, after the map started to update in place, as [[update-the-map-in-place]] asks.

- Today each change redraws the map from one HTML string and swaps the new map in. The page keeps no state of its own, so that is enough.
- Editing adds state the files do not have: the text someone is typing. A change from outside must not overwrite it.
- The smallest way to keep it: a morph library, such as idiomorph from the HTMX team. It changes only the elements that differ, so focus and typed text stay. Each card needs a stable `id` for it.
- When the card being edited changes on disk, the map says "This card changed. Load the new text, or keep yours." That needs the file text as it was when the form opened. The undo history already compares file text this way.

Claude's view on a framework. Mark has not decided it yet:

- This story is the moment to decide. If a morph library and a small form script handle editing, stay with plain HTML. If code starts to carry state across redraws, move to Svelte.
- Svelte, not SvelteKit. SvelteKit brings its own server and routing. Vision to Product has three hosts that share one renderer: the local map, the web app and the demo. SvelteKit's server fits only one of them.
- Svelte compiles in the Vite build the repo already has. It runs in all three hosts, and npm users install no new dependency.
- A switch rewrites the drawing code and its tests: `render.ts`, `renderCard.ts`, `renderVisionPage.ts`, `layout.ts` and `mapClient.ts`. Cards, move planning, settings and `check` stay as they are.
- [[workshop-rooms]] almost certainly needs a framework: several people on one map, conflicts, and who changed what.

Scope, decided by Mark later the same day:

- The vision board is in. Like a card, it is a title and sections, and the code reads both with `splitSections`.
- One Svelte editor for a title and sections. Saving a card keeps its front matter and any extra sections. Saving the board keeps its five boxes, with their headings and order.
- The editor is the only Svelte part. The map, the vision page and the sidebar stay as HTML strings. They move to Svelte one page at a time, later.
- The vision page redraws in place when a file changes, as the map does. Without that, a change from outside reloads the page and loses the text being typed.
- Each page has Undo for edits. On the local map, both pages share the server's history. In the web app and the demo, each page keeps its own history, because going to another page loads a new page.
- Build order: the card dialog as a Svelte component that shows what it shows today; then editing a card, with Undo; then the vision page redraw; then editing the board, with Undo on the vision page.
- Out: the product box, `product.yml`, adding and deleting cards, and one history across pages in the web app and the demo. One shared history stays in [[undo-everywhere]].

Finished the same day:

- Mark tried a card edit in the web app in Edge. Claude tried card and board edits on the local map and in the demo.
- The demo keeps edits in the browser tab, as it keeps moves.
- [[personas]] holds a note: replace the separate edit routes with one route when persona editing is built.

## Confirmation

- In the card dialog on the map, you can change a card's title and sections, and save them to the card file.
- Saving a card keeps its front matter and any other sections as they were.
- The editor refuses a title that `vision-to-product check` refuses.
- When a card changes on disk while you edit it, the map says so and lets you load the new text or keep yours. Your text is not lost.
- On the vision page, you can change the board's title and each box, and save them to `board.md`. The five boxes keep their headings and order.
- The vision page updates in place when a file changes.
- An edit can be undone on the page where it was made. The Undo button says what it will undo.
- Editing works on the local map, in the web app and in the demo. The published pages stay read-only.
