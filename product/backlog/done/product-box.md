---
title: Product Box
type: story
parent: "[[describe-the-product]]"
slice: next
rank: 20
status: refined
done: 2026-12-07
---

## Card

A Product Box kept as a file next to the cards: one photo of the box people drew, shown as a flat image.

## Conversation

### 2026-12-07

- People draw the box on paper or in Miro or Mural. The tool takes a photo or an export of that drawing. It gives no drawing surface, because drawing by hand is what sparks the creativity.
- A box is a file in `docs/vision/`, such as `box.md`. It links to one image that sits next to it, with a plain Markdown image link.
- The tool shows that one image, flat. No 3D, no rotation, no separate front and back.
- The drawing usually shows the problem state and the benefit people gain when they use the product well. That is guidance for the people who draw, not something the tool checks.
- A team chooses which vision tools to use. A box without a board is valid, and so is a board without a box. The point is to make people think about the choice.
- A workshop with several groups has one box file per group, such as `box-team-a.md`. The Product Owner marks the box they choose by renaming its file to `box.md`. No front matter is needed, so the vision files stay free of it.
- The product box comes from Luke Hohmann's Innovation Games. The Vision page credits him and links to the APR vision glossary page, which covers Product Box.
- Our own box uses two hand drawings. The "before" drawing is `apr-graphics/GenAI/ai-human-collaboration-failure-clean.png`: the AI has "??" in its bubble, and two people each picture something different, back to back.
- The tagline on our box: "See the same picture. Build the same product (with or without AI)".
- The benefit lines on our box: "Less text to read. One picture to share.", "A picture your team comes back to and talks about." and "Show stakeholders which part of their strategy is being built."
- The "after" drawing is `apr-graphics/GenAI/ai-human-collaboration-success.png`: a story map with "Product Vision" on a monitor, the two people under it sharing one thought bubble, and the AI linked to the same bubble.
- The box front is `apr-graphics/GenAI/vision-to-product-box.png`, rendered with headless Chrome from a working HTML file outside the repo.

## Confirmation

- A box file with an image renders that image on the Vision page.
- A box file whose image is missing shows an empty frame with the prompt "Add a photo of your box".
- A backlog with a box and no board passes `vision-to-product check`.
- With several box files, the page shows each one and marks the chosen box.
