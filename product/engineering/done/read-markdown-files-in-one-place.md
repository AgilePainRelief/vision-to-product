---
title: Read Markdown files in one place
type: improvement
parent: "[[cards]]"
rank: 70
done: 2026-12-23
---

## Card

The rules of a Markdown file are in `src/cards/cards.ts`: front matter between `---` lines, YAML inside it, and `## ` headings that start a section. The vision board, the product boxes, the diagrams and the edit dialog need the same rules. They import them from `cards.ts` or write them again. Give the rules a folder of their own, such as `src/markdown/`, and leave in `cards.ts` only what is true of a card.

## Conversation

### 2026-12-23

- Mark asked why rules that every Markdown file needs are in a file under `backlog`.
- `vision/board.ts` imports `splitSections` and `withSectionTexts` from `cards.ts`. `diagrams/diagrams.ts` imports `withoutFrontMatter` from it. Neither is a card.
- "A `## ` line starts a section" is written in `cards.ts`, in `page/textEdit.ts` and in `vision/board.ts`. `grep -rnE "\^## " src` lists them.
- "A `# ` line is the title" is written in `vision/board.ts` and in `vision/box.ts`.
- `settings.ts` and `cards.ts` each call the `yaml` parser.
- The `---` lines are read by `FRONT_MATTER` and written again as text in `withProperties` and `withTitleAndSections`. `newStepFile` in `moveChanges.ts` writes a whole card by hand, with the three section headings that `SECTIONS` already names.
- `cards.ts` does three jobs: it reads the text of a file, it builds the items the pages show, and it writes changed text back. The first and the last move out.
- Open question: `cards.ts` reads property names as bare text, such as `frontMatter.due_date`. `cardFormat.ts` lists the names but has no constant for one name. Choose one constant per name or a typed front matter.
- Done. `src/markdown/frontMatter.ts` holds the front matter rules and the one call to the YAML parser. `src/markdown/sections.ts` holds the title line and the sections.
- `newCardText` in `src/cards/cards.ts` writes a new card file. The new step of a move uses it.
- The board's title rules moved to `sections.ts` too, so the vision board and the product boxes read a title the same way.
- The open question about property names is not answered here.

## Confirmation

- No file outside `src/cards/` imports a Markdown rule from `src/cards/`.
- The front matter lines and the section heading are each written once.
- One function writes a new card file.
