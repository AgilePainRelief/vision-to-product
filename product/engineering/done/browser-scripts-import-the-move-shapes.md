---
title: Browser scripts import the move shapes
type: improvement
parent: "[[pages]]"
rank: 10
done: 2026-12-20
---

## Card

`mapClient.ts` and `engineeringClient.ts` each write their own copy of the move the server expects. Import the types from `planMove.ts` and `planEngineeringMove.ts` instead.

## Conversation

### 2026-12-20

- `Move` in `mapClient.ts` repeats `Move` in `planMove.ts`. `Move` in `engineeringClient.ts` repeats `EngineeringMove`.
- When a field changes on one side, both sides still pass the type check. The drag fails only when someone uses it.
- A type-only import adds nothing to the browser bundle.

Finished the same day:

- `mapClient.ts` imports `Move`, and `engineeringClient.ts` imports `EngineeringMove`, as types only.
- A trial rename of `horizon` in `EngineeringMove` failed `tsc -p tsconfig.client.json` in `engineeringClient.ts`.

## Confirmation

- Each move shape is written once.
- A field renamed on the server fails the type check of the browser script.
