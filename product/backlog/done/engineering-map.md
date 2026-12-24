---
title: Engineering map
type: story
parent: "[[view-the-work]]"
slice: next
rank: 10
status: raw
done: 2026-12-23
---

## Card

The team sees its engineering improvements on their own map, the engineering map. Each improvement is a card, placed under the component it improves.

## Conversation

### 2026-12-08

- The Product Owner understands and orders everything in the product backlog. Technical debt is the team's to order, so it stays out of the backlog and off the story map.

### 2026-12-09

- The engineering list is visual too. For now, it stays outside the story map.

### 2026-12-18

- The engineering map is a Product Hurricane Map, after Steve Freeman. Components are the columns. Horizons are the rows. Each cell holds the improvement cards for one component and one horizon.
- Each improvement is a card file, like a story.
- Component and improvement cards live in `engineering/`, a folder of their own in the product folder, beside `backlog/`. So technical debt stays out of the product backlog, as decided on 2026-12-08.
- Two new card types: `component` and `improvement`. A component card is a column, as an activity card is a column of the story map. An improvement's `parent` is its component.
- The rows are horizons, not slices. A slice has a user goal, and an improvement does not serve it. `product.yml` lists the horizons in an `engineering map` section, beside `story map`. A horizon can have a goal, as a slice can.
- An improvement names its row with `horizon`. An improvement with no horizon is in the "No horizon" row.
- An improvement can link to one story with `story`. The link shows a dependency. It does not set the row. Most debt is in code built months ago, so most improvements have no story.
- The web app calls this view "Engineering map".
- Not chosen: a 2×2 grid of value and cost, which is no better than the Hurricane map. A Mikado graph, which is too low level.

## Confirmation

- `vision-to-product check` reads `component` and `improvement` cards from `engineering/`, and accepts the `horizon` and `story` properties.
- The story map does not show component or improvement cards.
- `product.yml` can list horizons under `engineering map`, each with an optional goal.
- The web app shows the engineering map: components as columns, horizons as rows, and a "No horizon" row.
- Each column header shows how many open improvements the component has.
- An improvement with a `story` link shows the link. The story shows a marker on the story map.
- The card format and the settings format describe the new types, properties and section.
