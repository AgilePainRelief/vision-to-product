---
title: Backlog tests use the example cards
type: improvement
parent: "[[tests]]"
rejected: 2026-12-23
---

## Card

`test/fixtures/backlog` is a second sample product beside `examples/backlog`. Decide whether the backlog tests can use the example cards, as the engineering tests do.

## Conversation

### 2026-12-20

- The engineering tests moved to `examples/` on 2026-12-20, with `copyExampleProduct`.
- Many check tests edit named fixture cards, such as `pay-by-card.md`, so this move is larger.
- The fixture may hold cases that the examples lack.

### 2026-12-23

- Rejected. The fixture stays.
- The tests that edit named cards and expect exact ranks are easier to read against a small product.
- The example product changes when the demo needs it. Such a change would break those tests.
- The fixture has its own statuses and slice names, which those tests use.

## Confirmation

- Each sample case lives in one sample product, or the Conversation records why the fixture stays.
