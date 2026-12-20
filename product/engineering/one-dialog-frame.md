---
title: One dialog frame for every dialog
type: improvement
parent: "[[pages]]"
rank: 50
---

## Card

`CardDialog.svelte` and `BoardDialog.svelte` each repeat the dialog frame: Cancel, closing on a click outside the dialog, and the close button. Make the frame one component.

## Conversation

### 2026-12-20

- The frame decides how every dialog closes and when it asks about unsaved changes. Two copies can drift apart.

## Confirmation

- Both dialogs use one frame component.
- A change to how a dialog closes is one edit.
