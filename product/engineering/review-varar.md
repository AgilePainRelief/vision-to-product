---
title: Review Varar and its possible uses
type: improvement
parent: "[[tests]]"
rank: 40
---

## Card

[Varar](https://varar.dev/) runs the examples in a Markdown page as tests. Such a page is called an oath. Decide where Varar helps this product, if anywhere.

## Conversation

### 2026-12-23

- A trial ran the same card moves as an approval storyboard and as an oath, with Varar 0.10.1. Both caught the same three deliberate faults.
- An oath fits a single rule with a number or a small table. Its failure points at the wrong value in the page.
- An approval storyboard fits a whole flow. In an oath, a person types every map by hand.
- Varar does not check the column names of a table when the step code returns rows as lists. The trial needed its own check.
- Possible use: the rules in `docs/story-map.md`, such as the rank a card takes when you drop it between two others.
- Possible use: the rules in `docs/card-format.md`, as a table of a fault in a card and the problem that `vision-to-product check` reports.
- Varar is young. Its first npm release was in July 2026.

## Confirmation

- The Conversation says which uses are worth it and which are not, with the reason for each.
- If a use is worth it, a new card describes it, and says which Vitest tests the oath replaces.
