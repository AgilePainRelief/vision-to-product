# The engineering map

`vision-to-product map` and the web app draw the cards of the engineering folder as an engineering map. [The card format](card-format.md#the-engineering-folder) says what those cards hold. This page says what the map writes when you drag a card.

## Moving a card

- A drag writes only the card's front matter. Its Conversation and Confirmation stay.
- A component moves only along the top row. The drag changes its `rank`.
- An improvement moves to any cell. The drag changes its `rank`, and its `parent` and `horizon` when it moves to another cell.
- An improvement dropped in the No horizon row loses its `horizon` line.
- A drag never changes a card's `type`. The map refuses a component dropped in a cell and an improvement dropped in the top row.
- The ranks work as on [the story map](story-map.md#moving-a-card): the map takes the whole number halfway between the neighbours. When no whole number is left, every card in the cell gets a new `rank` in gaps of 10.

## Editing and undo

Editing a card and Undo work as on [the story map](story-map.md#editing-a-card). The Undo button says what it undoes, for example "Undo move of Split the card gateway".
