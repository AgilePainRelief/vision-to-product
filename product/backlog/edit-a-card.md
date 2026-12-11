---
title: Edit a card
type: story
parent: "[[change-a-card]]"
slice: next
rank: 15
status: refined
---

## Card

You edit a card's title and sections on the map, and the change goes to the card file.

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

## Confirmation
