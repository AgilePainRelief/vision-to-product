---
title: One item builder for the tests
type: improvement
parent: "[[tests]]"
rank: 20
done: 2026-12-23
---

## Card

`moveChanges.test.ts` and `render.test.ts` each build items with their own `item()` helper, and `engineeringMap.test.ts` builds an `EngineeringItem` by hand. Share one builder in `test/support/`.

## Conversation

### 2026-12-20

- A new property on `Item` needs every builder changed.

### 2026-12-23

- `item` and `engineeringItem` in `test/support/items.ts` build every item.
- `moveChanges.test.ts` and `render.test.ts` keep a short `item` function. Each one only sets the values its tests share, then calls the builder.

## Confirmation

- One builder in `test/support/` makes the items for every test.
