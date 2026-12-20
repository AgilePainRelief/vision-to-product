---
title: One table for every change route
type: improvement
parent: "[[hosts]]"
rank: 10
done: 2026-12-20
---

## Card

Keep one table that joins each change route to the change it makes. The map server and the hosts in the browser both read it.

## Conversation

### 2026-12-20

- The engineering map drag needed edits in seven places: `ChangeHistory`, `routes.ts`, the routes in `server.ts`, the routes in `serveFromMemory`, the `PageHost` interface, `editableHost`, and the read-only host in `published.ts`.
- A missed place fails only when someone uses that host.

Finished the same day:

- `CHANGE_ROUTES` in `changeHistory.ts` joins each change route to its change. The map server and the browser hosts check `isChangeRoute`, then call `history.change(route, body)`.
- A new kind of change needs its path in `routes.ts` and one row in `CHANGE_ROUTES`.

## Confirmation

- A new kind of change needs an edit in one or two places.
- The local map, the demo, the web app and the published site answer the same routes.
