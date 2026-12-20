---
title: One card reader for both folders
type: improvement
parent: "[[cards]]"
rank: 10
done: 2026-12-20
---

## Card

`toItem` in `cards.ts` and `toEngineeringItem` in `engineeringCards.ts` read the same fields, and `Item` and `EngineeringItem` repeat the same properties. Share the common part.

## Conversation

### 2026-12-20

- The two differ only in `slice` for the backlog, and in `horizon` and `story` for the engineering folder.
- A new property that both folders use needs both readers changed.

Finished the same day:

- `MapItem` in `cards.ts` holds the properties both folders share. `Item` adds `slice`, and `EngineeringItem` adds `horizon` and `story`.
- `activeMapItemsByRank` reads the shared properties and sorts by rank. Each folder passes a function that reads its own properties.

## Confirmation

- The properties both folders share are read in one place.
