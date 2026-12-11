# The story map

`vision-to-product map` and the web app draw the cards as a story map. [The card format](card-format.md) says what a card holds. This page says what the map writes when you drag a card.

## Moving a card

- A drag writes only the card's front matter. Its Conversation and Confirmation stay.
- A drag inside one row changes the card's `rank`, and its `parent` and `slice` when it moves to another cell.
- The map takes the whole number halfway between the neighbours. When no whole number is left, every sibling gets a new `rank` in gaps of 10.

## Moving to another layer

A drag onto another row of the map changes a card's `type`, `parent` and `slice`.

- A story, or a card of an extra type, can become a step or an activity.
- A step can become an activity. A step with no stories can become a story.
- A step with no stories, dropped in its own column, becomes a story of the step before it. The first step becomes a story of the step after it. The only step of an activity becomes a story of the activity.
- An activity with no steps can become a step of another activity.
- A card of an extra type keeps its type when it moves from cell to cell. A drag never gives a card an extra type: a step that moves down becomes a story.
- The map refuses a move that would leave another card invalid: an activity with steps cannot become a step, and a card with children cannot become a story.
- When a card becomes the first step of an activity that has cards in its cells, the map creates a step titled "New step" and moves those cards into it.

## Undo

- **Undo last move**, or ⌘Z or Ctrl+Z, puts back every file the last move changed. It removes a "New step" the move created.
- The map keeps every move made since it opened. It undoes them one at a time, the latest first.
- The map refuses to undo a move when one of its files changed after the move.
