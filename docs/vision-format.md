# The vision format

The vision files describe where the product is going. They sit in a folder named `vision`, next to the backlog folder. For `docs/backlog/`, it is `docs/vision/`. `po-tools check` holds each vision file to the rules below, and `po-tools map` shows them.

The vision files are not cards. [The card format](card-format.md) does not apply to them.

This is version 0.1 of the format.

## Optional

Each vision tool is optional. A team chooses the tools that suit it: a vision board, a product box, both or neither. A backlog with no `vision` folder passes `po-tools check`.

## The vision board

The board follows Roman Pichler's [Product Vision Board](https://www.romanpichler.com/blog/the-product-vision-board/). Learn more about product vision at [Agile Pain Relief](https://agilepainrelief.com/glossary/vision/).

- The board is `board.md` in the `vision` folder.
- It has no front matter.
- An optional `# ` heading at the top gives the product name.
- It has one `## ` heading per box, each spelled as here: `Vision`, `Target Group`, `Needs`, `Product`, `Business Goals`.
- Each heading is used once. No other `## ` heading is allowed.
- A box can be empty. The map shows its prompt instead.
- With no `board.md`, the map shows a blank board with every prompt, and a button that creates the file from the template below.

```markdown
# Recipe Box

## Vision

Every household cooks a good meal at home on a busy weeknight.

## Target Group

## Needs

## Product

## Business Goals
```
