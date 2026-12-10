---
title: Hosted Workshop Rooms
type: story
parent: "[[run-a-workshop]]"
slice: later
rank: 10
status: raw
---

## Card

A facilitator and about 5 participants work on one story map together. Nobody needs git or an account.

## Conversation

- The facilitator creates a room and gets an unguessable link. Whoever has the link can edit. Show it as a QR code.
- Optional: ask for a first name once, so the map can show who changed what.
- Each room starts from a template backlog that holds the story for the exercise. A room expires after a set number of days.
- At the end, the facilitator downloads the room as a zip of Markdown cards.
- Recommended hosting: a small Node server (Fly.io or Render) with one folder per room on a disk volume. `diskFileStore` and most of the map server work as they are.
- Avoid the facilitator's laptop on venue Wi-Fi. Many venue networks block devices from reaching each other.
- The map server listens on `127.0.0.1` only and refuses other origins. Workshop mode is a deliberate exception, and AGENTS.md must say so.
- Needs [[edit-a-card]] and a way to add a card in the browser.
- Two people editing one card: the last save wins. Add a version check that says "this card changed, reload it".
- During a session the server holds the truth. The export gives the files back.

## Confirmation

- The export passes `vision-to-product check` and loses nothing.
