---
title: Rename boxes to sections
type: improvement
parent: "[[pages]]"
horizon: later
rank: 10
---

## Card

The docs, the messages and the code call the parts of the vision board "boxes". Roman Pichler calls them "sections". "Box" also collides with "product box". Call the parts of the board "sections" everywhere.

## Conversation

### 2026-12-23

- This came from the draft of `GLOSSARY.md`.
- Roman Pichler's page on the Product Vision Board says "It uses five sections".
- "Section" is already the word for a part of a card under a `## ` heading. A part of the board is the same thing in the file, and the code reads both with the same `Section` type.
- "Product box" keeps its name. It is Luke Hohmann's name for the game.
- `grep -rni 'box' src/vision docs/vision-format.md` lists the places. Each match is either a part of the board, which changes, or a product box, which stays.
- The check messages change, such as `is not a box; the boxes are`. So the approved text files that hold them change, and a person approves them.
- `GLOSSARY.md` has an entry for "Box". It becomes part of the entry for "Section".

## Confirmation

- No doc, message or name in the code calls a part of the vision board a box.
- "Box" means only a product box.
