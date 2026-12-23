---
title: Split the web app file by job
type: improvement
parent: "[[hosts]]"
rank: 80
---

## Card

`src/web/app.ts` does many jobs in one file, and `openFolder` does several of them in one function. Give each job its own file, and split `openFolder` into its steps.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- The jobs are: small DOM helpers, the start screens, opening a folder, the images, the check notice, the recent folders dialog, the product source, and the loops that watch the folder.
- `openFolder` finds the product, reads it, builds the store, saves the recent folder twice, reads the images, draws the page and starts the watch.
- `recentFolders` and `productDialog` are `let` at the top of the file. Any function can change them.
- It may be fine as it is. The file is the entry point of one page, and its functions are short.

## Confirmation

- `openFolder` reads as a short list of named steps.
- Each file in `src/web/` does one job.
