---
title: See the backlog as an ordered list
type: story
parent: "[[view-the-work]]"
slice: later
rank: 70
status: refined
done: 2026-12-23
---

## Card

You see the stories as a traditional product backlog: one list, in the order the team plans to build them. The list and the story map show the same cards.

## Conversation

### 2026-12-23

Mark, with Claude.

Decided:

- `rank` orders cards across a whole slice, not only inside one cell of the map. One number sets the order in the list and on the map, so the two cannot disagree.
- A second number, such as `ordinal` in Backlog.md, is out. Two orders can disagree.
- Activities and steps with no stories do not appear in the list.
- A card dragged on the map into an empty cell of another slice goes to the bottom of that slice in the list.

Claude suggests:

- The list shows the slices in map order, each with its goal. Stories with no slice come last.
- When two cards in a slice have the same `rank`, the one further left on the map comes first. Existing cards stay valid.
- Each row shows the story's activity and step in quiet text, for example "Cook › Adjust the recipe". They come from `parent`. A click on them opens the story map at that card.
- Each row also shows the due date and the status. The due date does not change the order, as [[due-date]] says.
- A drag inside a slice changes `rank`. A drag into another slice also changes `slice`. A drag in the list never changes `parent`.
- A card dragged on the map into an empty cell of the same slice keeps its `rank`, so it keeps its place in the list. Today it gets a new one.

Out:

- Estimates and forecasts. The card format has no property for size. Wait until users ask.
- Dependencies. [[visualizing-dependencies]] covers them.
- Engineering improvements. They stay on the engineering map.

## Confirmation

- The list shows every active story and card of an extra type once, in slice order and then in `rank` order.
- Activities, steps and finished cards are not rows in the list.
- Each row shows the story's activity, and its step when it has one.
- You can drag a story above a story from another column. The new order stays after a reload, and `vision-to-product check` passes.
- A drag in the list can be undone.
- After a drag in the list, the cards in each cell of the map are in the same order as in the list.
- After you drag a card on the map into an empty cell of another slice, it is last in that slice in the list.
- `docs/card-format.md` and `docs/story-map.md` describe the wider `rank`.
