---
title: One table for the browser script routes
type: improvement
parent: "[[hosts]]"
rank: 30
done: 2026-12-23
---

## Card

`server.ts` has one branch for each browser script, and the branches differ only in the path and the file. Keep one table that joins each script path to its file.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- Each script is named in four places: a file constant at the top of `server.ts`, a branch in `handleRequest`, a path constant beside its render function, and a row in `scripts/build-browser-scripts.ts`.
- `grep -n "'text/javascript'" src/map/server.ts` lists the branches.
- The diagrams script is a folder, because Mermaid is in files of its own. It stays a special case.

Finished the same day:

- `SCRIPT_FILES` in `server.ts` joins each script path to its file. `handleRequest` looks the path up in it.
- A new test in `screenshots.spec.ts` asks the built server for each script.
- A script still has a path constant beside its render function and a row in `scripts/build-browser-scripts.ts`.

## Confirmation

- A new browser script needs one row for the server to send it.
