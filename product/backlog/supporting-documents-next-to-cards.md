---
title: Supporting documents next to cards
type: story
parent: "[[map-the-work]]"
slice: next
rank: 30
status: refined
---

## Card

People keep notes, research and ADRs in Markdown next to a card, and the tools skip them.

## Conversation

### 2026-12-07

- Today every `.md` file in the backlog folder is a card. A Markdown note next to a card makes `vision-to-product check` fail with "front matter is missing". Files that are not `.md`, such as images, are already skipped.
- A card is a file with front matter whose `type` is `activity`, `step` or `story`.
- A file with no front matter is a supporting document. So is a file with front matter but no `type`, such as an ADR.
- A card with no `type` is no longer a story. Every story says `type: story`. The existing story cards in `docs/backlog` and `examples/backlog` get the line, and a drag onto a story row writes it.
- A `type` with any other value is still reported, so a typo such as `type: stroy` does not hide a card.
- Front matter that does not parse is still reported.
- A file with no `type` but with a `parent`, `slice` or `rank` is reported as a card with no type. `status` is left out, because ADRs often have one.
- The card format version stays 1.1.
- Not in scope: Mario Melo's layout of one folder per card with three files.

## Confirmation

- A Markdown file with no front matter next to a card passes `vision-to-product check` and does not show on the map.
- A file with front matter and no `type` passes `vision-to-product check` and does not show on the map.
- A file with `type: story` shows on the map as a story.
- A file with an unknown `type` fails `vision-to-product check`.
- A file with no `type` but with a `parent`, `slice` or `rank` fails `vision-to-product check`.
- A drag onto a story row writes `type: story`.
- Every story card in this repository says `type: story`, and `vision-to-product check` passes.
