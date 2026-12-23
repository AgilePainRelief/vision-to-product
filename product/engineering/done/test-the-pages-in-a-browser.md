---
title: Test the pages in a browser
type: improvement
parent: "[[tests]]"
rank: 60
done: 2026-12-23
---

## Card

The code that runs only in a browser has no test: the drag code, the dialogs, the web app, the demo and the published pages. The tests cover the rules that this code calls, and not the joins between a page and those rules. Add browser tests that make a real drag and a real edit and then check the files.

## Conversation

### 2026-12-23

- A code smell pass left clean-ups undone because no test runs their code. The cards are `one-text-for-an-error`, `one-function-that-posts-json`, `one-loop-that-watches-the-folder`, `name-the-site-addresses-once` and `draw-each-page-in-one-place`.
- The code is in use. The pages in `web/` load `app.ts`, `demo.ts` and `published.ts`. `scripts/build-browser-scripts.ts` builds the scripts that the map server sends.
- `npm test` runs Vitest in Node, which has no page and no pointer. So a file in `src/web/` or in a `client/` folder that no test imports has no test.
- The screenshot tests start the built server in Chrome. They open pages and dialogs. They make no drag, save no edit and open no product in the web app.
- Playwright is already installed and runs in CI. It sends real drag events. These tests check a file or the text on a page, not a screenshot, so fonts do not matter and they can run on Linux.
- One test per join, not per function:
  - Drag a card on the story map, the product backlog and the engineering map, on the map server.
  - Edit a card and edit the vision board, on the map server.
  - Drag a card and undo the move in the demo.
  - Open a product in the web app and drag a card.
  - Open each published page and confirm that a drag changes nothing.
- The web app opens a folder with the system's folder dialog, which a test cannot click. Replace `showDirectoryPicker` in the test with a folder in the browser's private storage.
- A test cannot answer the browser's permission prompt, so "Open this folder again" stays untested.
- A drag test can fail at random when it does not wait for the page. Run each new test many times before it joins CI. See `docs/approval-tests.md`.
- The requests the map server reads need no browser. `server.test.ts` already starts the server. Add tests there that post a move and an edit, a body over the size limit, and a change to a path with no change.
- Decide where these tests run: with `npm run verify`, or with `npm run test:screenshots`.
- Not part of this card: a tool that measures what the tests cover.

Finished the same day:

- `npm run test:browser` runs the tests in `test/browser/`, and `npm run verify` runs it after the builds. So CI runs them.
- `mapServer.spec.ts` drags a card on the story map, the product backlog and the engineering map, undoes a move, checks a refused drag, and saves an edit to a card and to the vision board. Each test checks the file on disk.
- `site.spec.ts` drags and undoes in the demo, checks that a published page allows no drag, and opens a project folder in the web app, where it drags a card and saves an edit.
- `server.test.ts` posts a move and an edit to the running server, and checks a refused move, a change from another origin, a body that is too large and a body that is not JSON.
- A POST to an address that takes no change gets "Method not allowed". The message "No change at" cannot come from a request.
- Playwright's own `dragTo` failed at random, because Chrome sends the drop only after a dragover at the drop target. `test/support/drag.ts` moves the pointer there in steps.
- The map server reports the fresh copy of the test product as a change, and the page redraws. A redraw between the press and the first pointer move stopped the drag. `builtMapServer.ts` now waits until the server reports no more changes.
- After those two fixes, the whole suite passed sixty times in a row.
- Four joins were broken on purpose: the slice of a drop on the story map and in the list, Undo in the demo, and the stop on dragging in the published map. The tests for each failed.
- Still untested: "Open this folder again" in the web app, which needs the browser's permission prompt, and the diagrams page.

## Confirmation

- A browser test drags a card on each page that allows a drag, and checks the card file.
- A browser test saves an edit to a card and to the vision board.
- A browser test opens a product in the web app.
- A test posts a move and an edit to the running map server.
- CI runs these tests.
