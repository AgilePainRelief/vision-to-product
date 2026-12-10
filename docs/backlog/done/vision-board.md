---
title: Product Vision Board
type: story
parent: "[[describe-the-product]]"
slice: next
rank: 10
status: refined
done: 2026-12-07
---

## Card

A Product Vision Board kept as a file next to the cards, and shown as a board with a prompt in each box.

## Conversation

### 2026-12-07

- The vision files have their own specification, `docs/vision-format.md`, with its own version. They are not cards, so the card format does not cover them.
- The vision files go in `docs/vision/`, next to the backlog folder. They cannot go in `docs/backlog/`, because every `.md` file there is a card.
- The board is `docs/vision/board.md`. It has one heading per box of Roman Pichler's Product Vision Board: Vision, Target Group, Needs, Product, Business Goals.
- An empty box shows its prompt in grey, as the blank template does.
- `vision-to-product check` checks that the headings are present and spelled right. It does not judge the text under them.
- The story map gets a Vision page. The online demo shows it too.
- The Product Box is a separate card: [[product-box]].
- A team chooses which vision tools to use. A board without a box is valid, and so is a backlog with neither. The point is to make people think about the choice.
- Later: link the Needs to activities on the story map, so the vision traces down to the backlog.

## Confirmation

- A board with every heading filled renders as one page with five boxes.
- A board with an empty heading shows that box's prompt.
- `vision-to-product check` reports a missing or misspelled heading.
- A backlog with no `board.md` passes `vision-to-product check`.
