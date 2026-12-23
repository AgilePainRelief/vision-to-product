---
title: Show Done items on the map
type: story
parent: "[[view-the-work]]"
slice: later
rank: 50
status: raw
---

## Card

You can show Done items on the story map. They look different from the work that is left.

## Conversation

### 2026-12-23

- Today the map leaves out every card with a `done` date.
- Done items are hidden by default. A "Show Done" button on the map turns them on.
- The browser remembers the choice, as it does for the sidebar. The choice is not in `product.yml`, because it affects only one person.
- Possible: Done items are grey.
- Open: grey is a stock colour, so a team can already use it for a type or a status. A check mark on the card would show Done without relying on colour.
- Open: a Done card needs only `title` and `type`. Where does the map show one that has no `parent`?
- Open: a Done card can have the same `rank` as an active card in its cell. Which comes first, and can you drag a Done card?
- Open: does the engineering map do the same?

## Confirmation
