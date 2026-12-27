# The story map

`vision-to-product map` and the web app draw the cards as a story map. [The card format](card-format.md) says what a card holds. This page says what the map writes when you drag a card or edit it.

## Moving a card

- A drag writes only the card's front matter. Its Conversation and Confirmation stay.
- A drag inside one row changes the card's `rank`, and its `parent` and `slice` when it moves to another cell.
- An activity or a step takes the whole number halfway between its neighbours. When no whole number is left, every sibling gets a new `rank` in gaps of 10.

The `rank` of a story, or a card of an extra type, orders it across its whole slice. So a drag on the map can also move the card in the [product backlog](product-backlog.md):

- A card that stays in its slice keeps its `rank` when that `rank` fits the place where you drop it. An empty cell always fits.
- A card dropped above another card goes just above it in the slice.
- A card dropped below the last card of a cell goes just below that card, when it stays in its slice.
- A card from another slice, dropped in an empty cell or below the last card of a cell, goes to the bottom of the slice.
- When no whole number is left at that place, every card in the slice gets a new `rank` in gaps of 10. The order of the other cards stays.

## Moving to another layer

A drag onto another row of the map changes a card's `type`, `parent` and `slice`.

- A story, or a card of an extra type, can become a step or an activity.
- A step can become an activity. A step with no stories can become a story.
- A step with no stories, dropped in its own column, becomes a story of the step before it. The first step becomes a story of the step after it. The only step of an activity becomes a story of the activity.
- An activity with no steps can become a step of another activity.
- A card of an extra type keeps its type when it moves from cell to cell. A drag never gives a card an extra type: a step that moves down becomes a story.
- The map refuses a move that would leave another card invalid: an activity with steps cannot become a step, and a card with children cannot become a story.
- When a card becomes the first step of an activity that has cards in its cells, the map creates a step titled "New step" and moves those cards into it.

## Editing a card

- **Edit** in the card dialog shows the card's title and each section in a text box. **Save** writes them to the card file.
- **Edit** also shows the properties that dragging does not set: the status, the due date and the done date. An improvement also has its story. **None**, or an empty date, removes the property from the file. To change the parent, slice or rank, drag the card.
- A card with a done date leaves the map. A card with active children cannot get a done date.
- Saving writes only the title line and the sections you changed. The other front matter and sections stay as they were.
- **Save** stays off while the title breaks the [card format](card-format.md), the Card section is empty, or a section has a line that starts with `## `. The editor lists what to fix.
- An edit keeps the card's sections. It cannot add, remove or rename one.
- When the card file changes while you edit it, the dialog says "This card changed on disk". **Load the new text** puts the file's text in the editor in place of yours. **Keep mine** keeps your text, and the next **Save** writes over the file.
- The published map is read-only. It has no **Edit** button.

## Undo

- The story map, the product backlog, the engineering map and the vision page each have an Undo button. It says what it undoes, for example "Undo move of Pay by card", "Undo edit of Pay by card", "Undo edit of the vision board" or "Undo creation of the vision board". ⌘Z or Ctrl+Z does the same while no dialog is open.
- Undo puts back every file the last change wrote. It removes a file the change created: a "New step" from a move, or the vision board.
- With `vision-to-product map`, the pages share one list of changes. In the web app and the demo, each page keeps its own list, from when the page opened.
- Undo takes the changes back one at a time, the latest first.
- Undo refuses a change when one of its files changed after it.
