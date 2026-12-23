# The product backlog

The Product backlog page shows the stories of the [story map](story-map.md) as one ordered list. Both show the same cards. [The card format](card-format.md) says what a card holds.

## The list

- The slices are in map order, each with its goal. Stories with no slice come last.
- Inside a slice, `rank` sets the order. When two cards have the same `rank`, the one further left on the map comes first.
- The list holds every active story and card of an extra type. Activities, steps and finished cards are not rows in the list.
- Each row shows the story's title, its activity and step, its due date and its status. The band at the left has the card's colour on the map, and the row has a pale tint of it.
- The due date does not change the order.
- Click the title to open the card. Click the activity and step to open the story map at that card.

## Moving a story

- A drag inside a slice changes the card's `rank`.
- A drag into another slice also changes its `slice`. A drag into "No slice" removes it.
- A drag in the list never changes the `parent`. To move a story to another activity or step, drag it on the story map.
- The card takes the whole number halfway between its neighbours. When no whole number is left, every card in the slice gets a new `rank` in gaps of 10. This is common for the first drag in a slice whose cards were ordered cell by cell.
- **Undo** works as it does on the [story map](story-map.md#undo). The published list is read-only.
