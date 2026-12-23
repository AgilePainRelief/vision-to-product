---
title: A helper that starts and stops the test server
type: improvement
parent: "[[tests]]"
rank: 10
done: 2026-12-23
---

## Card

Each test in `server.test.ts` repeats the code that copies the product, starts the map server, waits for it, and closes it. Move that code into a helper.

## Conversation

### 2026-12-20

- A missed `closeAllConnections` or `remove` leaves a server or a copy of the product behind.

### 2026-12-23

- `withMapServer` in `test/support/mapServer.ts` starts the server on a copy of a product, runs the test, then closes the server and removes the copy.
- `startBuiltMapServer` keeps its own code. It starts the built server for the browser tests, and stops it in `afterEach`.

## Confirmation

- Each server test holds only its own steps and checks.
