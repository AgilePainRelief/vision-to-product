---
title: A helper that starts and stops the test server
type: improvement
parent: "[[tests]]"
rank: 10
---

## Card

Each test in `server.test.ts` repeats the code that copies the product, starts the map server, waits for it, and closes it. Move that code into a helper.

## Conversation

### 2026-12-20

- A missed `closeAllConnections` or `remove` leaves a server or a copy of the product behind.

## Confirmation

- Each server test holds only its own steps and checks.
