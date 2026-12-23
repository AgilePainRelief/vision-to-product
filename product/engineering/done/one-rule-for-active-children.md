---
title: One rule for the active children of a card
type: improvement
parent: "[[cards]]"
rank: 50
done: 2026-12-23
---

## Card

Two places work out the active children of a card. `vision-to-product check` uses one to report a done card with active children. The card dialog uses the other to refuse a Done date. Use one function for both.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- `activeChildren` in `cardRules.ts` works on an `Entry`. `activeChildrenProblem` in `editableProperties.ts` works on a `Card`.
- If the rule changes in one place, the dialog accepts an edit that the check then reports, or the reverse.
- The two callers hold different shapes and give different messages. Only the search for the children is the same.

Finished the same day:

- `activeChildCards` in `cards.ts` finds the active children of a card.
- `activeChildren` in `cardRules.ts` and `activeChildrenProblem` in `editableProperties.ts` both call it. Each keeps its own message.

## Confirmation

- One function finds the active children of a card for the check and for the dialog.
