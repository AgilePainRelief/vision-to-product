---
title: One HTML frame for every tool page
type: improvement
parent: "[[pages]]"
rank: 30
done: 2026-12-20
---

## Card

`render.ts`, `renderEngineeringPage.ts` and `renderVisionPage.ts` each write the same page frame: the doctype, the head, the style and the script tag. Write it once.

## Conversation

### 2026-12-20

- The three frames differ only in the title, the style and the script.

Finished the same day:

- `toolPageHtml` in `layout.ts` writes the frame. Each page passes its path, title, style, content, credit and script.

## Confirmation

- A change to the frame, such as a new meta tag, is one edit.
