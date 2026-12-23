---
title: Pass the product folder to the code
type: improvement
parent: "[[cards]]"
horizon: now
rank: 10
---

## Card

Most functions take the backlog folder and work out the other folders from it. The product folder is what the user chooses. Pass one value for the product folder, and let it name the backlog, engineering, vision and diagrams folders and the settings file.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- `visionDirOf`, `engineeringDirOf` and `diagramsDirOf` each call `folderBeside(backlogDir, …)`. `settingsPathOf` repeats the body of `folderBeside`.
- `openProductFolders` in `server.ts` takes the backlog folder and works out the product folder from it. `openProduct` joins the product folder and `backlog` to go back.
- `cli.ts` joins all four folders itself.
- `readEngineeringMap(backlogDir, …)` and `applyEngineeringMove(backlogDir, …)` read a folder that the argument does not name.
- `grep -rn 'backlogDir' src` lists the uses.
- `startMapServer({ backlogDir })` is a public option. The desktop dashboard and the tests use it, so a change needs care.

## Confirmation

- One place works out each folder of the product from the product folder.
- No function takes the backlog folder to reach another folder.
