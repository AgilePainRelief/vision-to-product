---
title: One function for the text of an error
type: improvement
parent: "[[hosts]]"
rank: 20
done: 2026-12-23
---

## Card

The expression `error instanceof Error ? error.message : String(error)` is written in many files. Write it once as a function, and call that.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- `grep -rn 'instanceof Error ?' src` lists the places: `server.ts`, `browserPages.ts`, `checkSettings.ts`, `diagramsClient.ts` and `app.ts`.
- `app.ts` already names it `errorText`, for its own use.
- The browser scripts use it, so its file must import nothing from Node.

Finished 2026-12-23:

- `errorText` is in `src/errorText.ts`, which imports nothing.

## Confirmation

- The `grep` above finds the expression in one file.
