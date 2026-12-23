---
title: Show when a card is due
type: story
parent: "[[order-the-work]]"
slice: next
rank: 10
status: refined
done: 2026-12-23
---

## Card

You give a card a due date, and the map shows it on the card, so the team sees which work has a date.

## Conversation

### 2026-12-23

Mark, with Claude.

- The due date is separate from the status. The status says how ready the card is. The due date says when the card is needed. A card can have both, either or neither.
- The property is `due_date`, written as `YYYY-MM-DD`. Backlog.md uses the same name and format, and we want as much compatibility with it as possible.
- Any card on the story map or the engineering map can have a due date.
- The properties stack on the right of the card: the due date in bold, the status, then the icon for a needed improvement.
- A date that has passed reads "Past due". It keeps the same colour, because a colour change only adds stress.
- Out: a "due soon" warning, and sorting by due date. `rank` sets the order.
- [[edit-card-properties]] changes the date on screen.

## Confirmation

- A card with `due_date: 2027-01-15` shows "Due Jan 15" in bold on the right, above its status. The text adds the year when it is not this year.
- After that day, the card shows "Past due Jan 15" in the same colour.
- A card with no `due_date` looks as it did before.
- Both maps show the due date, and the opened card lists it.
- `vision-to-product check` reports a `due_date` that is not a real date.
