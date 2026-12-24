---
title: Move the shared code out of the story map folder
type: improvement
parent: "[[map]]"
horizon: later
rank: 10
---

## Card

`src/map/` holds the story map and also code that every tool uses: the server, the routes, the change history, the card drawing and the drag code. Decide whether the shared code gets folders of its own.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- The list and the engineering map import their card drawing from `map/render.ts`, their rank logic from `map/moveChanges.ts`, and their drag code from `map/client/`.
- `page/client/`, which every page shares, imports `map/routes.ts` and `map/httpStatus.ts`.
- `MAP_STYLE` in `map/render.ts` holds the styles of the engineering map and the card dialog.
- Imports run both ways between `map` and `engineering`, `map` and `list`, and `map` and `page`. No two files import each other in a circle.
- `grep -rn "/map/" src --include='*.ts' --include='*.svelte' | grep -v '^src/map/'` lists what the other folders take from `src/map/`.
- It may be fine as it is. `AGENTS.md` documents the layout, and a move rewrites many imports with no change in what the product does.

## Confirmation

- The Conversation records the decision.
- If the code moves, `src/map/` holds only the story map, and `AGENTS.md` describes the new layout.
