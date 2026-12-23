---
title: Read a request body in one place
type: improvement
parent: "[[cards]]"
rank: 20
---

## Card

Each function that reads a move or an edit starts with the same check that the body is an object, then the same `as Record<string, unknown>`. Share that start.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- The places are `parseMove`, `parseListMove`, `parseEngineeringMove`, `parseTextEdit` and `isSection`.
- `grep -rn "!== 'object' ||" src` lists them.
- `isPlainObject` in `cardValues.ts` already narrows a value to `Record<string, unknown>` with no `as`. It also refuses a list, which the checks here accept.

## Confirmation

- The check that a body is an object is written once, with no `as`.
