---
title: Test screenshots show due dates in 2020 and 2099
type: defect
parent: "[[order-the-work]]"
slice: later
rank: 70
status: raw
---

## Card

The test screenshots of the maps and the product backlog show made-up due dates in 2020 and 2099. They should show the example product's own dates.

## Conversation

### 2026-12-23

Mark, with Claude, after adding the screenshot tests.

- The pages compare each due date with today's date on the computer. "Due Oct 15" becomes "Past due Oct 15" when the day passes, and the text drops the year during that year.
- A screenshot with a real date would therefore fail later, with nothing wrong in the code. The tests replace the dates with ones that stay in the past or the future.
- Nobody can ask the map server to draw a page as if it were another day. `dueText` in `src/cardPages/dueDate.ts` already accepts a day, but the pages never pass one.
- Possible fix: the map server and the pages accept the day to use, with today as the default. The tests then give a fixed day.
- The demo has a related problem. Its example cards are due in late 2027, so each one reads "Past due" after its date.

## Confirmation

- The screenshots show the due dates that are in `examples/`.
- The screenshot tests pass on any day.
- `test/support/screenshotProduct.ts` no longer changes a due date.
- A user still sees "Due" and "Past due" for today's date.
