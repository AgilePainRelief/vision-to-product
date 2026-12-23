---
title: Read a request body in one place
type: improvement
parent: "[[cards]]"
rank: 20
done: 2026-12-23
---

## Card

Each function that reads a move or an edit starts with the same check that the body is an object, then the same `as Record<string, unknown>`. Share that start.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- The places are `parseMove`, `parseListMove`, `parseEngineeringMove`, `parseTextEdit` and `isSection`.
- `grep -rn "!== 'object' ||" src` lists them.
- `isPlainObject` in `cardValues.ts` already narrows a value to `Record<string, unknown>` with no `as`. It also refuses a list, which the checks here accept.

Finished the same day:

- `isRecord`, then named `isPlainObject`, checks the body in `parseMove`, `parseListMove`, `parseEngineeringMove`, `parseTextEdit` and `isSection`. No `as` is left.
- A body that is a list now gets "A move must be an object" or "An edit must be an object". Before, it got the message for a missing card or title.
- New tests cover a body that is not an object, and each refusal of `parseCardEdit`.

## Confirmation

- The check that a body is an object is written once, with no `as`.
