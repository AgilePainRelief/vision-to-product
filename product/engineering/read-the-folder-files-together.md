---
title: Read the files of the folder together
type: improvement
parent: "[[hosts]]"
rank: 90
---

## Card

The web app reads the product folder one file at a time, and it reads the whole folder again every few seconds. Measure how long that takes for a large product. If it is slow, read the files together.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- `readEntry` in `folderFileStore.ts` waits for each file before it starts the next. No file needs the one before it.
- `showFileChanges` in `app.ts` calls it for the whole folder on a timer of `CHANGE_CHECK_MS`.
- The time grows with the number of cards. Nobody has measured it.
- It may be fine as it is. The files are on the local disk, and many reads at once may be no faster in the browser.

## Confirmation

- The Conversation records the time to read a product of 200 cards.
- If the read was slow, it is faster now. If not, the Conversation says the code stays.
