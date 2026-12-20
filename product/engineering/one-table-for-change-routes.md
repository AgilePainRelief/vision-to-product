---
title: One table for every change route
type: improvement
parent: "[[hosts]]"
rank: 10
---

## Card

Keep one table that joins each change route to the change it makes. The map server and the hosts in the browser both read it.

## Conversation

### 2026-12-20

- The engineering map drag needed edits in seven places: `ChangeHistory`, `routes.ts`, the routes in `server.ts`, the routes in `serveFromMemory`, the `PageHost` interface, `editableHost`, and the read-only host in `published.ts`.
- A missed place fails only when someone uses that host.

## Confirmation

- A new kind of change needs an edit in one or two places.
- The local map, the demo, the web app and the published site answer the same routes.
