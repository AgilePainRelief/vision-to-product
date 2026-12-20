---
title: Save and record both moves in one step
type: improvement
parent: "[[cards]]"
rank: 20
done: 2026-12-20
---

## Card

`applyMove` and `applyEngineeringMove` each read the files first, write the changes, and build the list that Undo uses. Share that step.

## Conversation

### 2026-12-20

- Undo depends on that list. Two copies can record a change in different ways.

Finished the same day:

- `saveAndRecord` in `applyMove.ts` reads each file before the change, writes it, and returns the list that Undo uses. Both moves call it.
- The two property orders were one order: `horizon` takes the place of `slice`, and only the engineering folder has `story`. `PROPERTY_ORDER` now holds one order for both folders. `BACKLOG_PROPERTIES` and `ENGINEERING_PROPERTIES` take from it the properties each folder allows.

## Confirmation

- Both moves save and record their changes through one function.
