---
title: Split targetAt by drop target
type: improvement
parent: "[[map]]"
rank: 10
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

## Confirmation

- Each drop target of the story map has its own function.
- The check for the middle of a box is written once.
