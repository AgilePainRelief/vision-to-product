# Refactoring queue

Refactorings that wait for a slot. They stay off the story map. This list holds them until the engineering backlog exists.

## Rename `planMove`

Added 2026-12-10.

- The name is a word from the code. The user's words are drag, drop and move.
- `planMove` works out which files a move changes, or refuses the move. It writes nothing. `applyMove` writes the files.
- Rename it in the user's words, such as `changesForMove`. Rename the `Plan` type to match.
