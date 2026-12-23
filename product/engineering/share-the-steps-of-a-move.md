---
title: Share the steps of a move
type: improvement
parent: "[[cards]]"
horizon: later
rank: 10
---

## Card

`applyMove`, `applyListMove` and `applyEngineeringMove` run the same steps in the same order. `changesFor` is written twice. Share what is the same, and keep only what differs in each move.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- The steps are: read the body, read the settings, read the items, work out the changes, find the title, then save and record.
- The line that finds the title is identical in all three.
- Each function writes its return type by hand. `Edited` in `applyEdit.ts` is the same shape.
- `changesFor` in `moveChanges.ts` and in `engineeringMoveChanges.ts` do the same job with different code. The second one uses `as keyof EngineeringItem`.
- `saveAndRecord` already shares the save step. See the done card `one-save-step-for-moves`.
- The moves differ in the items they read and in the function that works out the changes.

## Confirmation

- A new kind of move writes only how to read its body and how to work out its changes.
- One `changesFor` serves both maps and the list.
