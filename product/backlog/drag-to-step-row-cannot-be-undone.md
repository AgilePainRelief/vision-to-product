---
title: A drag to the step row cannot be undone
type: defect
parent: "[[map-the-work]]"
slice: next
rank: 40
status: raw
---

## Card

A card dragged up to the step row cannot be dragged back down to where it was. Undo has to be possible.

## Conversation

### 2026-12-10

Mark, with Claude, while testing the map in Safari.

- A story dragged up to the step row becomes a step and heads a new column. Dropping it straight back into that column is refused: "A step cannot hold itself". Dropping it under a neighbouring step works.
- When the story came from an activity with no steps, the map also creates a "New step" for the activity's other cards. Dragging the step back down does not remove it.
- A move rewrites the card's `parent`, `slice` and `rank`, so the map does not know where the card was before.
- A step that holds cards cannot become a story. That stays.
- Open question for Mark: does undo also remove the "New step" and move its cards back?
- Decision later: today the map refuses to drop a defect on the step row, with "A defect moves only from cell to cell". Mark is not convinced the refusal is needed. A defect can show that a part of the product is missing. The map could warn that the card changes from a defect to a step, and then make the move.

## Confirmation

- A card dragged to the step row, then dropped back into its own column, returns to its old parent, slice and rank.
