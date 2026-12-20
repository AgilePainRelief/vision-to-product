---
title: One dialog frame for every dialog
type: improvement
parent: "[[pages]]"
rank: 50
done: 2026-12-20
---

## Card

`CardDialog.svelte` and `BoardDialog.svelte` each repeat the dialog frame: Cancel, closing on a click outside the dialog, and the close button. Make the frame one component.

## Conversation

### 2026-12-20

- The frame decides how every dialog closes and when it asks about unsaved changes. Two copies can drift apart.

Finished the same day:

- `ModalDialog.svelte` holds the frame: the close button, closing on a click outside the dialog, and the question about unsaved changes. The card dialog adds its Edit button in the `buttons` snippet.
- `dialogs.ts` is gone. Its click check is part of the frame.

## Confirmation

- Both dialogs use one frame component.
- A change to how a dialog closes is one edit.
