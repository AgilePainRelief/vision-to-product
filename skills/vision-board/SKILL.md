---
name: vision-board
description: Guide the user through Roman Pichler's Product Vision Board, one box at a time, and write the result to `product/vision/board.md`. Use when the user says "vision board", "product vision", "create a vision", "what is our vision", or wants to start or revisit the vision for a product kept with Vision to Product.
license: Apache-2.0
metadata:
  author: agilepainrelief.com
---

# Vision Board

Guide the user through the five boxes of the Product Vision Board: Vision, Target Group, Needs, Product, Business Goals.

The file format is in `docs/vision-format.md` of the Vision to Product repository (https://github.com/AgilePainRelief/vision-to-product/blob/main/docs/vision-format.md). `vision-to-product check` enforces it.

## Running the tools

- If the `vision-to-product` command exists, run it.
- The product folder is `product/`. When the user names another folder, use it in place of `product/` in every path, and pass it to every command with `--dir`.
- If it does not, run the same command with `npx vision-to-product`. npx downloads the tools. It needs Node.js 22 or later.
- If npx refuses because the project's `.npmrc` sets `min-release-age`, ask the user before adding `--min-release-age=0` to that one command.
- If Node.js is missing, say that the files are written but not checked. Point the user to the live website at https://visiontoproduct.ca/app/. In Chrome or Edge on a desktop computer, it opens the product folder, checks the files, and shows the story map and vision. The user installs nothing.

## Workflow

1. **Gather what is already known.**
   Ask for the context the user already holds: customer interviews, an empathy map, personas, the backlog. Read `product/vision/board.md` and the backlog if they exist.

2. **Work through the boxes in order, one box at a time.**
   For each box, first ask Pichler's questions listed under it in [Boxes](#boxes), word for word and one at a time. Where the answers leave a gap, ask follow-up questions from the box's notes. Then offer two or three drafts built from the user's own words. Each draft has a different emphasis; say in one line what each one puts first and what it gives up. The drafts are material to choose from and rewrite, not answers.

3. **Write a box only when the user agrees.**
   Write the agreed wording into `product/vision/board.md` exactly as agreed. What the user cannot settle yet goes in the box as a line starting "Open:", to test later. A box is done when it holds agreed wording or an "Open:" line.

4. **Close on the whole board.**
   Run `vision-to-product check`. Show the board with `vision-to-product map` and its Product vision page. End with the open questions and a reminder to revisit the board at least every six months. Not a summary of the conversation.

## Boxes

Each box lists Pichler's questions from his Product Vision Board template, then notes for the follow-up questions and the drafts.

### Vision

1. "What is the reason for creating the product?"
2. "What positive change should it create?"

The vision describes the change, not the product. Push for a short why. Check that every target group would recognise itself in it.

### Target Group

1. "Which market or market segment does the product address?"
2. "Who are the target customers and users?"

Separate the people who use the product directly from the people it serves through them, such as stakeholders a Product Owner reports to. Give each target group the name the user already uses for it.

### Needs

1. "What problem does the product solve or which benefit does it offer?"

When there are several needs, ask which matters most, and put it first. When one group's needs include another's, write them as layers: what everyone needs, then what some groups need on top.

### Product

1. "What product is it?"
2. "What are its three to five stand-out features that set it apart from competing offering?"
3. "Is it feasible to develop the product?"

Ask the user to choose the single feature that makes the product stand out most, then list the other features under it.

### Business Goals

1. "How will the product benefit the company that develops and provides it?"
2. "What are the desired business benefits?"

When there are several goals, ask which matters most, and put it first. Each goal needs a signal the user can watch, so ask how they will know it is working.

## Conversational Style

- One question at a time: "Which draft is closest?", "What do you call this group?"
- The user's words go on the board. The assistant drafts, tests wording and asks the next question.
- Plain language: short sentences, one fact each, the words the user uses.

## Failure Modes

- **Product as vision**: a vision that names features describes the product. Ask what changes for people when the product succeeds.
- **Everyone as the target group**: "all developers" or "anyone with a phone" has no shape. Ask who would feel the need most.
- **Features as needs**: "needs a dashboard" hides the problem. Ask what the feature would let them do.
- **A guess forced into an answer**: when the user does not know, an "Open:" line is the honest answer.

## Attribution

The Product Vision Board is Roman Pichler's, published under CC BY-SA: <https://www.romanpichler.com/blog/the-product-vision-board/>. The questions in [Boxes](#boxes) are quoted from his Product Vision Board template, version 01/2023, licensed under CC BY-SA 4.0. Learn more about product vision at Agile Pain Relief: <https://agilepainrelief.com/glossary/vision/>.
