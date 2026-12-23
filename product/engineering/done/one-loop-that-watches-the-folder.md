---
title: One loop that watches the folder
type: improvement
parent: "[[hosts]]"
rank: 60
done: 2026-12-23
---

## Card

`watchForProduct` and `showFileChanges` in `app.ts` each hold the same loop: check, show a notice if the read fails, then wait and check again. Share the loop.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- `grep -n 'CHANGE_CHECK_MS' src/web/app.ts` shows both loops.
- The loops check different things. One stops when a product folder appears. The other never stops.

Finished 2026-12-23:

- `checkUntil` in `app.ts` holds the wait and the notice. Each watcher passes the check it makes, and says whether it is finished.

## Confirmation

- The wait and the notice for a failed read are written once.
