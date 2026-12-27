---
title: Move between the tools
type: story
parent: "[[view-the-work]]"
slice: next
rank: 20
status: raw
done: 2026-12-24
---

## Card

A sidebar lists every tool by name, and a breadcrumb shows where you are. Each tool has a tooltip that explains it in one sentence, for someone who has never heard of it.

## Conversation

### 2026-12-10

- The suite will grow to 15–20 tools. A row of tabs holds about 5–7 before the rest go into a "More" menu, where people lose them. A sidebar holds them all, in groups, with room for long names such as "Opportunity Solution Tree". See NN/g on [vertical navigation](https://www.nngroup.com/articles/vertical-nav/).
- The sidebar groups the tools by purpose, for example "Why", "Who", "What next" and "The work".
- Every sidebar entry has an icon and a text label. Linear's sidebar is the model.
- Tabs are only for other layouts of the same data inside one tool, for example the story map as a map or as a list. Tabs never move between tools. See NN/g on [tabs](https://www.nngroup.com/articles/tabs-used-right/).
- Every page has a breadcrumb, for example What next › Story map. The sidebar groups give the breadcrumb its levels. A card opens in a dialog, not on a page of its own, so the breadcrumb ends at the tool.
- The story map and the canvases need width, and the sidebar takes width. The sidebar is open by default. People can close it to icons, and the page remembers their choice.
- A tooltip on each tool gives a one-sentence explanation. For example: "Opportunity Solution Tree: links the outcome you want to the customer needs behind it, and to ideas that could meet them."
- One list in the code names each tool, its group and its explanation. The sidebar, the breadcrumb and the tooltips read that list, so a tool has the same name everywhere.
- The groups today: "Why" holds the vision board and the product box, and "What next" holds the story map. Both "Why" entries link to their section of the Product vision page.
- The tooltip shows at once on hover and on keyboard focus, and screen readers read it. When the sidebar is closed, the tooltip also shows the tool's name.
- `test/sidebar.test.ts` checks the HTML of each page. Closing the sidebar runs in the browser, so it is checked by hand.
- The top of the sidebar names the open product, with the button "Open another product". The demo and the published pages show their own name and action there. Linear shows its workspace in the same place.
- The bottom of the sidebar holds the card check, a link to visiontoproduct.ca and the version.
- Problems in the files show in a red notice above the tool, only when there are problems.
- Open: how the explanation shows on a touch screen, where there is no hover.

## Confirmation

- Every page has a sidebar that lists every tool in its group, each with an icon and a text label.
- The sidebar marks the current tool.
- Every page has a breadcrumb from the group down to the current page.
- Each tool in the sidebar has a tooltip with a one-sentence explanation.
- People can close the sidebar to icons, and it stays closed on the next page.
- The local map, the web app, the demo and the published pages show the same sidebar.
