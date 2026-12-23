---
title: Show that the wrench links to an improvement
type: story
parent: "[[view-the-work]]"
slice: later
rank: 60
status: raw
---

## Card

Someone who sees the wrench on a story can tell that it links to an improvement on the engineering map, and can open that improvement.

## Conversation

### 2026-12-23

Mark, after he saw the wrench on "Search by ingredient" in the example product and did not know what it meant.

- The wrench is not obvious. It should show that it links to an item somewhere else.
- One idea from Mark: make it look clickable.
- Today the wrench is only an icon. The name of the improvement shows when you hover over it, so nobody on a touch screen sees it. A click on it opens the story, because the whole card is one link.
- The opened story does not list its improvements either. An opened improvement does link to its story.
- Open: what does the wrench do when a story has more than one improvement?
- Open: does the improvement open on the engineering map, or in a dialog on the story map?
- [[engineering-map]] added the wrench.

### 2026-12-23, later

Mark asked Claude to fix the wrench, after the accessibility check found that only a hover explains it.

- The story card now shows a count beside the wrench, such as "1 improvement". A component on the engineering map shows the same words.
- An opened story now lists each improvement after the wrench and the word "Needs". Each one is a link.
- Settled, more than one improvement: the count says how many, and the opened story lists them all in rank order.
- Settled, where it opens: the improvement opens in the dialog on the story map. An opened improvement links to its story the same way.
- The wrench on the card is not a link of its own. The whole card is one link, and a link cannot hold another link. It takes two clicks to reach the improvement.
- Not done: the product backlog rows show no wrench.
- Not checked: whether someone new can say what the wrench is for.

## Confirmation

- Someone new to the map can say what the wrench is for, without help.
- From a story with a wrench, you can open the improvement it links to.
