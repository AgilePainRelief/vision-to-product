---
title: Name the functions that return a function
type: improvement
parent: "[[hosts]]"
horizon: later
rank: 10
---

## Card

Some functions only build another function, but their names do not say so. Give each one a name that starts with `create`, as `createMoveHandler` has.

## Conversation

### 2026-12-23

- `changeFiles` in `src/hosts/server.ts` becomes `createFileChange`. Its name says that it changes files now, but it returns a `Change` that does so later.
- `pageRedrawer` in `src/page/client/redraw.ts` becomes `createPageRedraw`. "Redrawer" is not a word that people use.
- `imageReader` in `src/web/app.ts` becomes `createImageReader`. Its name can pass for a variable.
- `create` does not always mean "returns a function": `createBoard` and `createProductFolder` create files and folders. So the noun must name something that runs, such as a handler, a reader or a redraw.
- `dragToMove`, `serveFromMemory` and `showPageInQuery` keep their names. They do their work when called, and also return a function.
- `leftOfMiddle`, `aboveMiddle`, `located` and `cannotOpen` keep their names. They are small helpers that read well where they are passed to another function.

## Confirmation

- `changeFiles`, `pageRedrawer` and `imageReader` have names that start with `create`.
- `npm run verify` passes.
