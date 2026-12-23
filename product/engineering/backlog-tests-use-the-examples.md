---
title: Backlog tests use the example cards
type: improvement
parent: "[[tests]]"
horizon: later
rank: 10
---

## Card

`test/fixtures/backlog` is a second sample product beside `examples/backlog`. Decide whether the backlog tests can use the example cards, as the engineering tests do.

## Conversation

### 2026-12-20

- The engineering tests moved to `examples/` on 2026-12-20, with `copyExampleProduct`.
- Many check tests edit named fixture cards, such as `pay-by-card.md`, so this move is larger.
- The fixture may hold cases that the examples lack.

## Confirmation

- Each sample case lives in one sample product, or the Conversation records why the fixture stays.
