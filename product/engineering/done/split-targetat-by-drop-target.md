---
title: Split targetAt by drop target
type: improvement
parent: "[[map]]"
rank: 10
done: 2026-12-23
---

## Card

`targetAt` in `mapClient.ts` is one long function that works out three different drop targets: an activity lane, a step lane and a cell. Give each drop target its own function.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- Each of the three parts returns, so they separate cleanly.
- `targetAt` in `engineeringClient.ts` has the same shape, with two parts.
- "The pointer is before the middle of this box" is written in `mapClient.ts`, `listClient.ts` and `engineeringClient.ts`. `grep -rnE 'box\.(top|left) \+' src` lists the places. One named function fits here.
- It may be fine as it is. Read together, the parts show every place a card can land.

Finished 2026-12-23:

- The story map has `activityLaneTarget`, `stepLaneTarget` and `cellTarget`. The engineering map has `componentLaneTarget` and `cellTarget`. `targetAt` only chooses between them.
- `leftOfMiddle` and `aboveMiddle` in `dragToMove.ts` hold the check for the middle of a box.
- The browser tests in `mapServer.spec.ts` drop a card in each drop target: a cell, a step lane and an activity lane of the story map, and a cell and the top row of the engineering map.

## Confirmation

- Each drop target of the story map has its own function.
- The check for the middle of a box is written once.
