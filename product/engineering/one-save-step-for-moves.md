---
title: Save and record both moves in one step
type: improvement
parent: "[[cards]]"
rank: 20
---

## Card

`applyMove` and `applyEngineeringMove` each read the files first, write the changes, and build the list that Undo uses. Share that step.

## Conversation

### 2026-12-20

- Undo depends on that list. Two copies can record a change in different ways.

## Confirmation

- Both moves save and record their changes through one function.
