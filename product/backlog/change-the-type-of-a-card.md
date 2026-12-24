---
title: Change the type of a card in the editor
type: story
parent: "[[change-a-card]]"
slice: later
rank: 80
status: raw
---

## Card

You open a card, choose Edit, and change its type, for example from story to defect or to usability.

## Conversation

### 2026-12-23

Mark, with Claude, after Mark added the `usability` type and found no way to give it to a card on screen.

- Today the Edit form changes the title, the text, the status and the dates. An improvement also gets a Story field. No field changes the type.
- The only way to change a type is to edit `type:` in the file.
- The choices are the types in the settings. `types:` in `product.yml` replaces the stock types when it is present.
- A type that is not in the settings stays as a choice while the card has it, as a status does today.
- The change goes on the undo history, as the other edits do.

Questions to settle:

- Which types the field offers. Claude suggests the types on the same layer as the card: a story can become a defect or a usability card. A drag already changes a card's layer, as [[move-an-item-to-another-layer]] describes.
- Whether a story can become an improvement, or the reverse. They live in different folders and have different properties, so this is a move as well as a change of type. Claude suggests leaving it out.
- Whether a new card gets the same field, so a defect does not start as a story.

## Confirmation

- The Edit form shows the card's type and lets you choose another.
- The choices come from the settings, and an extra type shows with its name.
- After Save, the card shows the new type's colour and name on the story map and the product backlog.
- The file's `type:` changes and nothing else in the file does.
- The change can be undone.
- It works on the local map, in the web app and in the demo.
