---
title: Name the shared data attributes once
type: improvement
parent: "[[pages]]"
horizon: later
rank: 5
---

## Card

The drawing code writes attributes such as `data-card` and `data-parent` into the page, and the browser scripts read them as bare text. Decide whether each shared attribute gets one name that both sides import.

## Conversation

### 2026-12-23

- This follows the done card [[name-the-shared-class-names-once]], which left the attributes out.
- `data-card` is in many places: the drawing code of the story map, the product backlog and the engineering map writes it, and `dragToMove.ts`, `mapClient.ts`, `listClient.ts` and `engineeringClient.ts` read it.
- `data-slice`, `data-parent` and `data-type` are each written in two files and read in two. The rest are written once and read in one file, such as `data-horizon`, `data-activity` and `data-own-column-parent`.
- `grep -rnE 'data-[a-z-]+|dataset\.[A-Za-z]+' src` lists the places.
- The two sides spell a name differently. The page has `data-own-column-parent`, and the script reads `dataset.ownColumnParent`. One constant needs a helper to serve both.
- `render.ts` builds the three refusal attributes from one template, `data-refuse-${…}`, so a search for `data-refuse-cell` finds only the reader.
- It may be fine as it is. The browser tests in `mapServer.spec.ts` drop a card in each drop target, and a wrong `data-card`, `data-parent` or `data-slice` fails them at once.

## Confirmation

- The Conversation records the decision.
- If the attributes get names, each shared attribute is written once, and a script reads it through that name.
