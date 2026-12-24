---
title: Split startMapServer into smaller parts
type: improvement
parent: "[[hosts]]"
rank: 40
done: 2026-12-23
---

## Card

`startMapServer` in `server.ts` is one long function that holds every handler inside it. Move the handlers out, so each part is short enough to read at once.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- The function is most of the file. Its inner functions share `product`, which changes when the user opens another product.
- `handleChange` and `handleProductChange` differ only in the shape of the answer.
- `if (!isSameOriginJson(request))` is written in three handlers. A missed copy lets another origin change files.
- Do [[draw-each-page-in-one-place]] and [[one-table-for-script-routes]] first. They remove much of the function.
- It may be fine as it is. Inner functions are the simplest way to share the open product.
- Done. `handleChange` is the one place that checks the origin. `changeAt` joins each address that changes something to its change, and each change returns the answer to send.
- `src/map/openProduct.ts` holds the open product, its folder watch and the switch to another product. The handlers are functions of their own in `server.ts` and take the open product.

## Confirmation

- One place checks the origin of every request that changes something.
- No function in `server.ts` is longer than one screen.
