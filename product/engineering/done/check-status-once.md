---
title: Check the status of a card in one place
type: improvement
parent: "[[cards]]"
rank: 30
done: 2026-12-20
---

## Card

`check.ts` and `checkEngineering.ts` each check `status` against `product.yml`, with the same message. Check it once, in `cardRules.ts`.

## Conversation

### 2026-12-20

- Both folders use the same statuses from `product.yml`.

Finished the same day:

- `checkAllowedPropertyValues` in `cardRules.ts` checks `type`, and each property that `product.yml` lists, for both folders. Each folder says which lists apply in `allowedBySettings`: `slice` and `status` for the backlog, `horizon` and `status` for the engineering folder.
- The `type` check moved there too. It was written twice in the same way.

## Confirmation

- One function checks `status` for both folders.
