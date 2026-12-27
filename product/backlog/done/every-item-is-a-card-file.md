---
title: Every item is a card file
type: story
parent: "[[map-the-work]]"
slice: next
rank: 20
status: refined
done: 2026-12-24
---

## Card

Activities and user steps are card files, like stories, so each one can have a Conversation and a Confirmation. This is version 1.3 of the card format.

## Conversation

### 2026-12-04

- A `type` property says what the item is: `activity`, `step` or `story`. A file with no `type` is a story. Later types, such as `persona`, need not be on the map.
- A `parent` property names the filename, without `.md`, of the item one layer up. It replaces `activity` and `step`. An activity has no parent. A step's parent is an activity. A story's parent is a step, or an activity with no steps. [Open Backlog](https://github.com/open-backlog/backlog-spec) uses the same property name.
- `story-map.yml` keeps the slices and statuses. It no longer lists activities and steps.
- Every type has `title`, and can have `status` and `done`. `rank` orders activities among activities, steps among the steps of their activity, and stories in their cell.
- A finished activity or step leaves the map, like a finished story. `vision-to-product check` refuses a finished item that still has active children.
- The new format replaces the old one with no migration path. The example, test and project backlogs change with the code.
- No shared card format standard exists. Open Backlog, Backlog.md and storymaps-cli each define their own.

## Confirmation

- `docs/card-format.md` describes version 1.3, and `vision-to-product check` holds cards to it.
- `vision-to-product check` refuses a `parent` that names no file, or a file of the wrong type.
- The map draws activities and steps from their files, in `rank` order.
- A drag that reorders activities or steps writes their `rank`.
- The recipe example, the test backlog and this repo's backlog use the new format.
