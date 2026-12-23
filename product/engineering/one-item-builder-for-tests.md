---
title: One item builder for the tests
type: improvement
parent: "[[tests]]"
rank: 20
---

## Card

`moveChanges.test.ts` and `render.test.ts` each build items with their own `item()` helper, and `engineeringMap.test.ts` builds an `EngineeringItem` by hand. Share one builder in `test/support/`.

## Conversation

### 2026-12-20

- A new property on `Item` needs every builder changed.

## Confirmation

- One builder in `test/support/` makes the items for every test.
