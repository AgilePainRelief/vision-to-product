---
title: Add or delete a card
type: story
parent: "[[change-a-card]]"
slice: next
rank: 20
status: raw
---

## Card

You add a card to the map or delete one, and the card file is created or removed.

## Conversation

### 2026-12-11

Mark, with Claude, while setting the scope of [[edit-a-card]]. Adding and deleting cards were left out of that story.

- [[workshop-rooms]] needs both. Participants add cards in the browser, with no editor or agent.
- A new card opens in the editor from [[edit-a-card]].
- Adding and deleting go on the undo history. The history already removes a file that a change created, as when a move creates "New step". It cannot yet write back a file that a change removed.

Questions to settle:

- Where a new card goes: a cell of the map, the step row or the activity row. The place gives the card its `type`, `parent`, `slice` and `rank`, as a drag does.
- Its file name: a slug of the title, used once in the whole backlog, as the card format asks. A later change of title does not rename the file.
- What a new card holds: front matter, and empty Card, Conversation and Confirmation sections.
- What delete means. The card format already has rejection: the card moves to `rejected/`, its Conversation says why, and its `rejected` property gives the date. That keeps the decisions. Claude suggests rejection by default, and a true delete only for a card that holds nothing but its title.
- What happens to children. A move refuses to leave another card invalid. A delete should refuse the same way: an activity with steps, or a step with stories, stays until its children move.

## Confirmation

- You can add a card to a cell, the step row or the activity row of the map. Its file follows the card format.
- A new card's file name comes from its title and is used nowhere else in the backlog.
- You can delete a card from the map. The map refuses to delete a card that has children.
- Adding and deleting a card can be undone.
- Both work on the local map, in the web app and in the demo. The published pages stay read-only.
