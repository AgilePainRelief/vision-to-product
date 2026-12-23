---
title: Name the shared class names once
type: improvement
parent: "[[pages]]"
rank: 40
done: 2026-12-23
---

## Card

The drawing code writes a class name such as `legend` or `cell` into the page, and the browser script finds the same name as bare text. Name each shared class once, and let both sides import it.

## Conversation

### 2026-12-23

- Mark asked why `engineeringClient.ts` wrote `'.legend'` and `'.map'` as bare text.
- The `parts` list of each browser script names the parts to redraw after a change. If a name changes on one side only, that part stops redrawing, and the type check cannot see it.
- `src/map/pageClasses.ts` holds the names, and `byClass` makes the selector. The drawing code and the scripts of the story map, the product backlog and the engineering map import them.
- The style text keeps the bare names. A constant in every rule makes the style hard to read, and the screenshot tests fail when a style no longer matches.
- The tests keep the bare names too. A test that looks for a class fails when the class is renamed.
- Not covered: the `data-` attributes that both sides share, which [[name-the-shared-data-attributes-once]] holds, and the class names of the sidebar, the vision page and the diagrams page.

## Confirmation

- `grep -rnE "'\.(legend|map|cell|note|row|goal)\b" src` finds no bare selector.
- Each class that a map or list script looks for is written once, in `pageClasses.ts`.
