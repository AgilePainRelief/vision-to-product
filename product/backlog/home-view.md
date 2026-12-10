---
title: Home view
type: story
parent: "[[view-the-work]]"
slice: later
rank: 10
status: raw
---

## Card

The home view is the page people see first when they open the tools. It lists every tool with its explanation, so someone new sees what the suite holds and where to start.

## Conversation

### 2026-12-10

- Today the story map is at `/`, because it was the first page. The Product vision page is at `/vision`.
- No tool sits at `/`. The home view is at `/`, and each tool has its own path, named after the tool, for example `/story-map`.
- The home view lists every tool under its group, with the explanation from its tooltip. It reads the same list as the sidebar, in `src/page/tools.ts`, so a new tool shows on the home view with no other change.
- `vision-to-product map` opens on the home view.
- The home view has the sidebar and a breadcrumb, like every tool page.
- The published pages move to the new paths too, for example `/map/` to `/story-map/`. The old paths send people on to the new ones, so saved links still work.
- The demo and the web app pick a page with a query, for example `?vision`. The queries use the same tool names as the paths.
- Until this card is done, `/` shows the story map.
- Open: whether the sidebar lists the home view as its first entry.

## Confirmation

- `/` shows the home view. It lists every tool under its group, with its explanation and a link to the tool.
- Each tool has its own path, named after the tool. No tool is at `/`.
- `vision-to-product map` opens on the home view.
- The home view has the sidebar and a breadcrumb.
- The old published paths, `/map/` and `/vision/`, still reach the right tool.
- The local map, the web app, the demo and the published pages all have the home view.
