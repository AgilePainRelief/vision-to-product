---
title: Check the status of a card in one place
type: improvement
parent: "[[cards]]"
rank: 30
---

## Card

`check.ts` and `checkEngineering.ts` each check `status` against `product.yml`, with the same message. Check it once, in `cardRules.ts`.

## Conversation

### 2026-12-20

- Both folders use the same statuses from `product.yml`.

## Confirmation

- One function checks `status` for both folders.
