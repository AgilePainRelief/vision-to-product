---
title: Update the map in place
type: story
parent: "[[change-a-card]]"
slice: next
rank: 12
status: raw
done: 2026-12-11
---

## Card

When a card changes, the map updates without a full page reload. A drag or half-typed text is not lost.

## Conversation

- Today every change reloads the whole page. That is fine for one person.
- It matters most once several people edit one map, as in [[workshop-rooms]].
- An option: wait to reload until the user is idle.

### 2026-12-11

Built together with [[edit-a-card]].

- The map replaces only the parts that change: the vision statement, the legend and the map. The vision page does the same with its title and content.
- A change that arrives during a drag waits. Every drag ends with a redraw, so the change still shows.
- The card dialog keeps the text being typed. When the card changes on disk, the dialog says so, and you load the new text or keep yours.

## Confirmation

- When a file changes, the map updates without a page reload. Scrolling and focus stay.
- A change that arrives during a drag does not stop the drag. The map shows the change when the drag ends.
- A change on disk does not replace the text you are typing in a card.
- The vision page updates in place in the same way.
