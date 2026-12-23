---
title: Diagrams
type: story
parent: "[[view-the-work]]"
slice: later
rank: 50
status: raw
---

## Card

People put any diagram they want in the product folder, and the tools show it beside the vision and the story map.

## Conversation

### 2026-12-23

- People choose which diagrams belong to their product. Examples are a strategy, a causal loop diagram, or an Opportunity Solution Tree drawn in Lucid.
- The diagrams are in `diagrams/`, a folder of their own in the product folder. It is optional. Files in `backlog/` are cards, so diagrams stay out of that folder.
- A diagram is a Markdown file with text and Mermaid, or an SVG or PNG image. One Markdown file can hold more than one Mermaid diagram.
- "Diagrams" is the last entry in the sidebar. The page lists the files and shows the selected one.
- The page only shows the files. People edit them in their own tools.
- The page loads Mermaid only when a diagram needs it, because Mermaid is large. The other tools open as fast as before.
- The dashboard needs no change, because it shows the same pages as the local map.
- Not chosen: a tab in the dashboard that draws the diagrams. Only the people who run the dashboard would have it.
- Not in scope: a diagram that belongs to no product, such as a personal decision.
- Not in scope: the change to the thinking skills. Systems Thinking, Critical Thinking, Evaporating Cloud and Strategy Kernel draw in the chat and save no file. Each one needs a last step that offers to save the result, and suggests `diagrams/` when there is a product folder. The skills are in the agent-thinking-skills repository.
- Open: how much Mermaid adds to the download.
- Open: which sidebar group holds "Diagrams". Every entry has a group today, and the breadcrumb shows it.

## Confirmation

- A Markdown file in `diagrams/` shows its text and its Mermaid diagrams.
- An SVG or PNG file in `diagrams/` shows as an image.
- "Diagrams" is the last entry in the sidebar, with an icon and a one-sentence explanation.
- A product with no diagrams shows a page that says where to put them.
- A Mermaid diagram with an error shows the error and its source text. The rest of the page still shows.
- The page updates when a file in `diagrams/` changes, as the story map does.
- The story map, the engineering map and the vision page do not load Mermaid.
- The local map, the web app and the published pages all have the Diagrams page.
- `vision-to-product check` passes with files in `diagrams/`.
- The card format lists `diagrams/` in the product folder.
