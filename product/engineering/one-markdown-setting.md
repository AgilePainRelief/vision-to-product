---
title: One safe setting for Markdown
type: improvement
parent: "[[pages]]"
rank: 20
---

## Card

Several files each make a Markdown renderer with `html: false`. That setting stops raw HTML in a card from reaching the page. Make the safe renderer in one place.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- `grep -rn 'new MarkdownIt' src` lists them: `render.ts` twice, `cardView.ts`, `renderVisionPage.ts` and `renderDiagramsPage.ts`.
- `CardContent.svelte` turns off a lint rule because of this setting. A new renderer without it shows raw HTML from a card.
- Two differ on purpose. The goal renderer turns off links. The diagrams renderer adds a highlighter for Mermaid.
- `markdownPage.ts` uses `html: true` on purpose. It renders the repository's own docs, not a user's files.

## Confirmation

- One function makes every renderer that draws a user's text.
