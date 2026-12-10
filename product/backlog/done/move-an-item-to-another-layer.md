---
title: Move an item to another layer
type: story
parent: "[[map-the-work]]"
slice: next
rank: 40
status: refined
done: 2026-12-04
---

## Card

On the map, you can drag an activity, a user step or a story to another layer when you learn that it is larger or smaller than you thought.

## Conversation

### 2026-12-04

The map has two backbone layers: activities, and the user steps below them. Stories are the layer below the backbone. A move changes the item's `type` and `parent`, so its Conversation and Confirmation stay.

- A story can move up and become a user step or an activity.
- A user step can move up and become an activity, or move down and become a story when it has no stories.
- An activity can move down and become a user step of another activity when it has no steps.
- A move changes only the item that moves. The map refuses a move that would leave another file invalid, and says why: an activity with steps cannot become a step, and a step with stories cannot become a story.
- One exception: when a story becomes the first step of an activity that has only stories, the map creates a step titled "New step" and moves the activity's other stories into it. Its filename is the activity's filename plus `-step`.
- You drag the item onto another row with the browser's built-in drag and drop. No framework is needed. While you drag, the target shows what the item will become, or why the drop is refused.

## Confirmation

- Each allowed move in the list above writes the right `type`, `parent`, `slice` and `rank`, and no other line.
- Each refused move changes no file, and the map says why.
- The "New step" exception creates the step and moves the other stories into it.
