# The vision format

The vision files describe where the product is going. They sit in `vision/`, in the [product folder](card-format.md#the-product-folder), next to the backlog folder. `vision-to-product check` holds each vision file to the rules below, and `vision-to-product map` shows them.

The vision files are not cards. [The card format](card-format.md) does not apply to them.

This is version 0.1 of the format.

## Optional

Each vision tool is optional. A team chooses the tools that suit it: a vision board, a product box, both or neither. A backlog with no `vision` folder passes `vision-to-product check`.

## The vision board

The board follows Roman Pichler's [Product Vision Board](https://www.romanpichler.com/blog/the-product-vision-board/). Learn more about product vision at [Agile Pain Relief](https://agilepainrelief.com/glossary/vision/).

- The board is `board.md` in the `vision` folder.
- It has no front matter.
- An optional `# ` heading at the top gives the product name.
- It has one `## ` heading per section, each spelled as here: `Vision`, `Target Group`, `Needs`, `Product`, `Business Goals`.
- Each heading is used once. No other `## ` heading is allowed.
- A section can be empty. The map shows its prompt instead.
- **Edit**, above the board, shows the product name and each section in a text box. **Save** writes them to `board.md`. It keeps the headings and their order, and changes only the lines you edited.
- **Save** stays off while a section has a line that starts with `## `. [Undo](story-map.md#undo) takes the edit back.
- With no `board.md`, the map shows a blank board with every prompt, and a button that creates the file from the template below. [Undo](story-map.md#undo) removes the file.

```markdown
# Recipe Box

## Vision

Every household cooks a good meal at home on a busy weeknight.

## Target Group

## Needs

## Product

## Business Goals
```

## The product box

The product box comes from Luke Hohmann's [Innovation Games](https://www.innovationgames.com/resources/innovation-games-book/). A group draws the box that would sell the product, on paper or in Miro or Mural. The drawing usually shows the problem people have, and the benefit they gain when they use the product well. Learn more about product vision at [Agile Pain Relief](https://agilepainrelief.com/glossary/vision/).

- A product box is a file in the `vision` folder: `product-box.md`, or `product-box-` plus a name, such as `product-box-team-a.md`.
- `product-box.md` is the chosen product box. In a workshop, each group writes its own `product-box-` file. The Product Owner chooses a product box by renaming its file to `product-box.md`.
- A file named `box.md` or `box-` plus a name is no longer read. `vision-to-product check` names each one and says how to rename it.
- The file has no front matter.
- An optional `# ` heading names the product box. Without one, the map shows the file name.
- The file links to one photo of the product box, with a Markdown image link: `![Our box](box.png)`.
- The photo sits in the `vision` folder, next to the product box file. It is a `.png`, `.jpg`, `.jpeg`, `.gif` or `.webp` file.
- The map shows the photo flat, as it is.
- A product box file with no image link is allowed. The map shows an empty frame with the prompt "Add a photo of your product box". A link to a photo that is not there breaks the rules.
- Other text in the file is allowed. The map does not show it.
- With several product box files, the map shows each one and marks the chosen product box.

```markdown
# Recipe Box

![The Recipe Box product box](box.png)
```
