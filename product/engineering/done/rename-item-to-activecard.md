---
title: Rename Item to ActiveCard
type: improvement
parent: "[[cards]]"
rank: 10
done: 2026-12-23
---

## Card

The code has two words for a card: `Card` for the file, and `Item` for an active card that a page shows. The product has one word, "card". Rename `Item` to `ActiveCard`, and `MapItem` and `EngineeringItem` to match.

## Conversation

### 2026-12-23

- This came from the draft of `GLOSSARY.md`. Mark's definition of a card: a single Markdown file that is displayed as an index card on a page.
- `Card` is the file as read: the path, the raw front matter and the sections. It includes finished cards and cards the tool cannot read.
- `Item` is an active card with checked values: id, type, title, parent, rank and status. The pages draw it, and a move changes it. The glossary calls this an "active card".
- The two things differ, so the code keeps two types. Only the name changes.
- `grep -rnE '\b(Map|Engineering)?Item\b' src test` lists the places. Functions with "Item" in their name change too, such as `activeItemsByRank`.
- In the docs, "item" is plain English, as in "an item of work". Those uses stay.
- Done. `ActiveCard` holds the values every active card has. `ActiveBacklogCard` adds the slice, for a card in the backlog folder. It is in `src/backlog/backlogCards.ts`. `ActiveEngineeringCard` adds the horizon and the story, for a card in the engineering folder. `itemTypes.ts` is now `cardTypes.ts`, and the test builder is `test/support/activeCards.ts`.
- The messages on screen say "card" too, such as "Drag any card to move it". Every thing a user drags is a card.

## Confirmation

- No type or function in the code calls an active card an item.
- `GLOSSARY.md` has no entry for "item".
