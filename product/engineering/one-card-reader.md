---
title: One card reader for both folders
type: improvement
parent: "[[cards]]"
rank: 10
---

## Card

`toItem` in `cards.ts` and `toEngineeringItem` in `engineeringCards.ts` read the same fields, and `Item` and `EngineeringItem` repeat the same properties. Share the common part.

## Conversation

### 2026-12-20

- The two differ only in `slice` for the backlog, and in `horizon` and `story` for the engineering folder.
- A new property that both folders use needs both readers changed.

## Confirmation

- The properties both folders share are read in one place.
