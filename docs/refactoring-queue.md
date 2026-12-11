# Refactoring queue

Refactorings that wait for a slot. They stay off the story map. This list holds them until the engineering backlog exists.

## Rename `planMove`

Added 2026-12-10.

- The name is a word from the code. The user's words are drag, drop and move.
- `planMove` works out which files a move changes, or refuses the move. It writes nothing. `applyMove` writes the files.
- Rename it in the user's words, such as `changesForMove`. Rename the `Plan` type to match.

## Remove the boolean parameters for undo

Added 2026-12-10.

- `showPage(storyMapPage(site, false), site)` in `src/demo/browserPages.ts` passes a bare `false`. A reader must open `storyMapPage` to learn that it means "no move to undo".
- `mapContent(storyMap, items, columns, canUndo)` in `src/map/render.ts` has the same problem.
- Pass an object, as `renderPage` already does with `{ vision, canUndo }`. Or give `canUndo` a default of `false`, so the first call becomes `storyMapPage(site)`.
