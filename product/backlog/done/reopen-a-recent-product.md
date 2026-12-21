---
title: Reopen a recent product
type: story
parent: "[[view-the-work]]"
slice: next
rank: 30
status: refined
done: 2026-12-21
---

## Card

"Open another product" lists the products you opened recently, so you can go back to one with a single click.

## Conversation

### 2026-12-20

- The local map, the desktop dashboard and the web app all have the button "Open another product" at the top of the sidebar, under the open product's name.
- The button opens a dialog. It lists the recent products, newest first, with each one's name and folder. Selecting one opens it in the same window, on the same tool.
- The list holds the last 10 products. Opening a product puts it at the top.
- A product whose folder is gone stays in the list, marked "Folder not found", and cannot be selected. It drops off the end as new products are added.
- The local map and the dashboard share one list, in a file in your home folder. The web app keeps its own list in the browser, because a browser cannot read that file.
- The local map adds a product to the list when you run `vision-to-product map` in its folder. Its dialog lists only recent products, because a page in a plain browser cannot give the server a folder path.
- The dashboard and the web app also have "Choose a folder…" in the dialog. The dashboard shows the Mac folder picker. The web app shows the browser's folder picker.
- The dashboard reopens the most recent product when it starts.

## Confirmation

- The local map's sidebar shows the open product's name and "Open another product".
- The dialog lists recent products newest first, and selecting one opens it on the same tool.
- Running `vision-to-product map` in a folder puts that product at the top of the list.
- The list never holds more than 10 products.
- A product whose folder is gone shows "Folder not found" and cannot be selected.
- The dashboard's dialog has "Choose a folder…", and the dashboard starts on the most recent product.
- The web app's dialog lists the folders opened in that browser, and has "Choose a folder…".
