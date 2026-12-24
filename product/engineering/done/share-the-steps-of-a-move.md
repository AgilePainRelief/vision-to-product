---
title: Share the steps of a move
type: improvement
parent: "[[cards]]"
rank: 10
done: 2026-12-23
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
- Done. `createMoveHandler` in `src/map/applyMove.ts` holds the shared steps. A move gives it the cards it reads, the function that reads its body and the function that works out its changes.
- `BACKLOG_CARDS` and `ENGINEERING_CARDS` name the two sets of cards a move can read.
- `changeHistory.ts` builds the three moves. `applyListMove.ts` and `applyEngineeringMove.ts` are gone.
- One `changesFor`, in `src/cards/cards.ts`, serves both maps and the list. It accepts only the names of the card's own values.

## Confirmation

- A new kind of move writes only how to read its body and how to work out its changes.
- One `changesFor` serves both maps and the list.
