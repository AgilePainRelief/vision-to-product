---
title: One place for the id and the title of a card
type: improvement
parent: "[[cards]]"
rank: 40
done: 2026-12-23
---

## Card

A `Card` holds only its path, so many files work out its id and its title again. Each also repeats the rule that a card with no title shows its id. Put the id, the title and "find the card with this id" in `cards.ts`.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- `grep -rn 'title ?? id' src` lists where the title rule is written: `cards.ts`, `cardView.ts`, `engineeringMap.ts` and `editableProperties.ts`, which names it `titleOf`.
- `grep -rn 'idOf(candidate.path) ===' src` lists where a card is found by its id: `server.ts`, `applyEdit.ts`, `cardView.ts` and `browserPages.ts`.
- `Card` is a plain record of what the file holds. Two functions beside it keep it plain.

Partly done the same day:

- `titleOf` and `findCard` are in `cards.ts`. `cards.ts`, `cardView.ts`, `engineeringMap.ts`, `editableProperties.ts`, `server.ts` and `applyEdit.ts` use them.
- `browserPages.ts` still finds a card by its id with its own code. No test runs that file, so it waits for one.

Finished 2026-12-23:

- `browserPages.ts` finds a card with `findCard`. The browser tests in `test/browser/site.spec.ts` now run that file.

## Confirmation

- The rule for a card with no title is written once.
- One function finds a card by its id.
