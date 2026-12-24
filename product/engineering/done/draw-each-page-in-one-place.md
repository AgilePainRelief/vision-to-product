---
title: Draw each page in one place
type: improvement
parent: "[[hosts]]"
rank: 10
done: 2026-12-23
---

## Card

The map server and the browser hosts each write the steps that draw a page: read the files, then call the render function. Write those steps once, and let both hosts call them.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- `handlePage`, `handleList`, `handleEngineering`, `handleVision`, `handleDiagrams`, `handleCard` and `handleBoard` in `server.ts` match `storyMapPage`, `listPage`, `engineeringPage`, `visionPage`, `diagramsPage`, `cardResponse` and `boardResponse` in `browserPages.ts`.
- The page routes are matched twice too: in `handleRequest` in `server.ts` and in the `fetch` replacement in `serveFromMemory`.
- `CHANGE_ROUTES` already joins each change route to its change for both hosts. The page routes can follow it.
- Each render function takes `version`, `undoLabel` and `source` apart. The options type is written three ways: `PageState`, `Omit<PageState, 'vision'>` and an inline type. One page state type fits here.
- The hosts differ in some ways. The server watches folders, sends images from the disk and names the page source. Those parts stay with each host.
- Done. `src/map/readRoutes.ts` joins each page route to its read and render steps. It also answers the card and vision board requests. The server, the browser hosts and the tests all call it.
- `PageState` in `src/page/layout.ts` is the one page state type. The vision statement is now a value of its own for the story map page.
- The vision page now starts the folder watch like the other pages.

## Confirmation

- A new tool page needs its read and render steps written once.
- The local map, the demo, the web app and the published site still show the same pages.
