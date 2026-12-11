---
title: A drag to the step row cannot be undone
type: defect
parent: "[[map-the-work]]"
slice: next
rank: 40
status: raw
done: 2026-12-10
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

Later the same day, Mark decided:

- The map has a real undo: **Undo last move**, or ⌘Z or Ctrl+Z. It puts back every file the last move changed, and removes a "New step" the move created. It undoes the moves made since the map opened, the latest first.
- Undo refuses a move when one of its files changed after the move, so it never overwrites an edit made in another tool.
- A step with no stories can be dropped in its own column. It becomes a story of the step before it. The first step becomes a story of the step after it. The only step of an activity becomes a story of the activity.
- A defect can move up to the step row or the activity row: a defect can turn out to be a missing part of the user's journey. The drag hint warns that it is no longer a defect. Undo makes it a defect again.
- The online demo and the web app did not redraw the map after a move to another row. They now redraw after each move and each undo.

## Confirmation

- A step with no stories, dropped in its own column, becomes a story of the step before it, of the step after it when it is the first step, or of its activity when it is the only step.
- Undo puts back every file the last move changed, and removes a "New step" the move created.
- Undo refuses when a file changed after the move, and names the file.
- A defect dragged to the step row or the activity row changes its type, and the hint says it is no longer a defect.
- The online demo redraws the map after each move and each undo.
