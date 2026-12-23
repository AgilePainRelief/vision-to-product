---
title: Show a problem when a button fails in the web app
type: improvement
parent: "[[hosts]]"
rank: 70
done: 2026-12-23
---

## Card

Some buttons in the web app start work that can fail, and nothing shows the failure. Show the problem on the page, as the folder picker does.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- These calls in `app.ts` have no error path: `void reopen(saved)`, `void openOne(name)`, `void reopenRecent(…)`, `void showRecentFolders(selected)` and `void start()`.
- When a saved folder was moved or deleted, the call can throw. The button then does nothing and the page says nothing.
- `pickFolder` and `createProductFolder` already catch the error and call `showProblemNotice`.
- [[lint-with-type-information]] does not find these. The lint rule accepts a call marked `void`.

Finished 2026-12-23:

- `showIfFails` in `app.ts` shows the problem when the work of a button fails. The other `void` calls start work that catches its own errors: `pickFolder`, `createProductFolder` and the loop in `checkUntil`.
- When the folder opened last time cannot be opened, the start screen shows the problem and the open buttons. A browser test in `site.spec.ts` checks this.

## Confirmation

- Each `void` call in `app.ts` shows a notice when its work fails.
