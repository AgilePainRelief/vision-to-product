---
title: One function that posts JSON
type: improvement
parent: "[[pages]]"
rank: 10
done: 2026-12-23
---

## Card

Three browser files write the same `fetch` call to post JSON. Write it once.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- `grep -rn "'content-type': 'application/json'" src` lists them: `changes.ts`, `editSession.svelte.ts` and `mapServerProductSwitch.ts`.
- The map server refuses a change with another content type. The header is a rule, kept in three places.
- Each caller handles the answer in its own way. Only the call is the same.

Finished 2026-12-23:

- `postJson` in `src/page/client/postJson.ts` holds the call. Each caller still handles the answer in its own way.

## Confirmation

- The `grep` above finds the header in one browser file.
