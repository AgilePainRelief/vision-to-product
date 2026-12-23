---
title: Rename refuseBadDropPlace
type: improvement
parent: "[[map]]"
rank: 30
done: 2026-12-23
---

## Card

`refuseBadDropPlace` uses a word that is not ours. `GLOSSARY.md` and the web standard say "drop target". Rename the function to match, such as `refuseBadDropTarget`.

## Conversation

### 2026-12-23

- The function got its name the same day, when the rules of a move came out of `siblingsAt`. See the done card `rename-planmove`.
- Mark does not say "drop place". MDN names the place where a person can drop a dragged item a "drop target".
- The browser scripts already use the type `DropTarget`.
- `grep -rn 'DropPlace' src` lists the places: `moveChanges.ts` and `engineeringMoveChanges.ts`.

Finished 2026-12-23:

- The function is `refuseBadDropTarget`, in `moveChanges.ts` and in `engineeringMoveChanges.ts`.

## Confirmation

- No name in the code says "drop place".
