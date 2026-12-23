---
title: Move a card without a drag
type: story
parent: "[[map-the-work]]"
slice: later
rank: 50
status: raw
---

## Card

Someone who cannot drag with a mouse moves a card on the story map, the product backlog or the engineering map, with the keyboard or with single clicks.

## Conversation

### 2026-12-23

Mark, with Claude, after a check of the tool pages against WCAG 2.2 level AA and Nielsen's usability heuristics.

- Today a card moves only by a drag. The drag uses the browser's drag events, which the keyboard cannot start. On a touch screen it needs a long press, and some browsers do not support it.
- The Edit form changes the title, the status, the dates and the text. It has no field for the parent, the slice or the order.
- Two WCAG criteria fail because of this: 2.1.1 Keyboard (level A) and 2.5.7 Dragging Movements (level AA).
- A move without a drag writes the same file changes as a drag, and refuses the same moves with the same messages. [story-map.md](../../docs/story-map.md) lists them.
- A move without a drag goes on the undo history, as a drag does.

Questions to settle:

- How the move starts. Claude sees three ways.
  - A **Move** button on the opened card, which opens a form with the step, the slice and the place in the cell. It is the least work, and it serves the keyboard and single clicks together. It is slow for many moves.
  - Keys on a focused card: a key picks the card up, the arrow keys move it, Enter drops it and Escape puts it back. It is fast, and it needs a spoken message for each step.
  - Both. The WAI-ARIA Authoring Practices Guide has no pattern for a grid of cards, so the keys are our own design.
- What a screen reader says during a move and after it. A hint follows the pointer in a drag today. The same text can go in a live region.
- A related gap, which this story could take or leave: a screen reader gets the story map as a flat list of links. A story's step and slice show only by its position. This fails 1.3.1 Info and Relationships (level A). The product backlog already prints each story's place as text.
- Whether a move changes a card's layer, as a drag to the step row does in [[move-an-item-to-another-layer]].

## Confirmation

- With the keyboard alone, you can move a story to another step, to another slice, and to another place in its cell.
- With single clicks and no drag, you can make the same moves.
- You can move an activity and a step the same way, and a row of the product backlog, and an improvement on the engineering map.
- A move that a drag refuses is refused here too, with the same message.
- A screen reader says where the card is now.
- The move can be undone.
- It works on the local map, in the web app and in the demo. The published pages stay read-only.
