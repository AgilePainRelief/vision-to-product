---
title: Filter by any property
type: story
parent: "[[view-the-work]]"
slice: later
rank: 80
status: raw
---

## Card

On the story map, the product backlog and the engineering map, you filter the cards by any property the card format defines. The page then shows only the cards that match.

## Conversation

### 2026-12-24

Mark, with Claude.

- The filter works the same way on every page that shows cards. A page added later gets it too.
- The properties are the ones in [the card format](../../docs/card-format.md): `type`, `status`, `slice`, `parent`, `due_date` and the others. The engineering map adds `horizon` and `story`.
- The filter lets a team work in ways we do not recommend. Mark's example: a team keeps technical debt as an extra type in the story map and the product backlog, and filters by `type` to see it or hide it. The tools do not stop them.

Claude suggests:

- The choices for a property come from the settings and the cards: the types, statuses, slices and horizons in `product.yml`, and the activities, steps and components among the cards.
- The filter changes only what one person sees. It writes no file, and it is not in `product.yml`, as [[show-done-items-on-the-map]] decided for its button.
- One list in the code names the properties a filter offers. The card dialog's property list is the model.

Questions to settle:

- What the story map shows for an activity or a step when none of its stories match: the empty column, or nothing.
- Whether you can drag a card while a filter is on. A drag sets `rank` between two cards, and a hidden card can sit between them.
- How a filter on `due_date` works: one day, a range, or "Past due".
- Whether one filter holds more than one property, such as `type` and `status` together.
- Whether the page remembers the filter after a reload, and whether the filter is in the page address so a link can share it.
- Whether a filter on `done` is how [[show-done-items-on-the-map]] works. Finished cards are not on the pages today.
- Whether the filter can find cards by their text, such as a word in the title.

## Confirmation

- The story map, the product backlog and the engineering map each have the filter.
- You can filter by each property that the page's cards can have.
- With a filter on, the page shows only the cards that match, and says that a filter is on.
- One action clears the filter and shows every card again.
- The filter changes no file.
- It works on the local map, in the web app, in the demo and on the published pages.
