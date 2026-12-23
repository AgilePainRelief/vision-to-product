---
title: Rename planMove
type: improvement
parent: "[[map]]"
rank: 10
done: 2026-12-23
---

## Card

Rename `planMove` and its `Plan` type in the user's words, such as `changesForMove`.

## Conversation

### 2026-12-10

- The name is a word from the code. The user's words are drag, drop and move.
- `planMove` works out which files a move changes, or refuses the move. It writes nothing. `applyMove` writes the files.

### 2026-12-23

- A code smell pass found a second name to consider. `siblingsAt`, in `planMove.ts` and in `planEngineeringMove.ts`, returns the siblings at the drop place and also refuses a move that breaks a rule. Its name says only the first.

Finished the same day:

- `planMove` is `changesForMove`. Its `Plan` type is `MoveChanges`. `planListMove` is `changesForListMove`. `planEngineeringMove` is `changesForEngineeringMove`.
- The files are `moveChanges.ts`, `listMoveChanges.ts`, `engineeringMoveChanges.ts` and `moveChanges.test.ts`.
- `refuseBadDropPlace` refuses a move that breaks a rule. `siblingsAt` only returns the siblings. This holds in `moveChanges.ts` and in `engineeringMoveChanges.ts`.
- `planPropertyEdit` keeps its name. It is not part of a move.

## Confirmation

- `planMove` and the `Plan` type have names in the user's words.
