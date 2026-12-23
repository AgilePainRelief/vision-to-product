---
title: Rename src/backlog to src/cards
type: improvement
parent: "[[cards]]"
rank: 80
done: 2026-12-23
---

## Card

The folder `src/backlog/` holds the code for every card, not only the cards of the backlog folder. Rename it to `src/cards/`, and move the files that read and write any file to a new folder, `src/files/`.

## Conversation

### 2026-12-23

- This came from the card "Rename Item to ActiveCard". The question was whether `ActiveBacklogCard` was in the right folder.
- The engineering map, the vision board and the diagrams all import from `src/backlog/`. So the name says less than the folder does.
- "Card" is the glossary's word. The files about cards go to `src/cards/`: `cards.ts`, `backlogCards.ts`, `cardFormat.ts`, `cardRules.ts`, `cardTypes.ts`, `cardValues.ts` and `check.ts`.
- `fileStore.ts`, `diskFileStore.ts` and `folderFileStore.ts` read and write any file. The settings and the vision files use them too. They go to `src/files/`.
- `folderNames.ts` names the folders of the product folder. It goes to `src/files/` too.
- `src/engineering/engineeringCards.ts` stays. It is part of the engineering map.
- `grep -rn "backlog/" src test scripts` lists the import lines. `AGENTS.md` names the folder in its Layout and Rules sections. The `tsconfig` files and the Vite configs do not name it.
- The change moves files and changes import lines. It changes no behaviour, and no approved file changes.
- Done. `src/cards/` holds the files about cards, and `src/files/` the file stores and `folderNames.ts`. No file in `src/files/` imports from `src/cards/`.

## Confirmation

- There is no `src/backlog/` folder.
- No file in `src/cards/` is about files in general, and no file in `src/files/` is about cards.
- `AGENTS.md` names the new folders.
- `npm run verify` passes.
