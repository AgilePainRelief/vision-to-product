---
title: Let the type check find a wrong type name
type: improvement
parent: "[[cards]]"
rank: 60
---

## Card

The code compares a card's type with bare strings such as `'activity'` and `'improvement'`. The type of `type` is `string`, so a misspelled name passes the type check. Decide how the type check can find one.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- `grep -rnE "'(activity|step|story|component|improvement)'" src | grep -v cardFormat.ts` lists the comparisons. `moveChanges.ts` has the most.
- `AGENTS.md` says the card format's names are constants in `cardFormat.ts`. `BUILT_IN_TYPES` and `ENGINEERING_TYPES` are there, but the comparisons do not use them.
- `cardEdit.ts` compares a section name with `'Card'`, and `board.ts` a section name with `'Vision'`, in the same way.
- Extra types come from `product.yml`, so `type` cannot be a closed list. `Layer` is already a union, and `layerOf` returns it.
- One choice: named constants for the built-in types. Another: a type that is the built-in names or any other text, so the editor offers the names.

## Confirmation

- A misspelled built-in type name in a comparison fails `npm run typecheck`.
- The Conversation records the choice.
