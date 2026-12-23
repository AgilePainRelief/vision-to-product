---
title: Edit card properties
type: story
parent: "[[change-a-card]]"
slice: next
rank: 17
status: refined
done: 2026-12-23
---

## Card

You change a card's due date and other properties in the card dialog, so you do not edit the YAML by hand.

## Conversation

### 2026-12-23

Mark, with Claude, while building [[due-date]].

- [[edit-a-card]] edits the title and the sections. It keeps the other properties as they are.
- The dialog edits the properties that dragging does not set: `status`, `due_date`, `done`, and an improvement's `story`.
- Dragging still sets `type`, `parent`, `slice`, `horizon` and `rank`. These depend on the card's neighbours, and a drag keeps them correct.
- A card with a `done` date leaves the map. Undo brings it back.

## Confirmation

- In the card dialog, **Edit** shows a list for the status and a date box for the due date and the done date. An improvement also has a list of stories.
- **Save** writes only the properties that changed. An empty value removes the property from the file.
- Undo puts the properties back.
- A card with active children cannot get a `done` date. The dialog names the children.
- Properties can be edited on both maps, in the web app and in the demo.
