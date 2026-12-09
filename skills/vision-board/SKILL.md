---
name: vision-board
description: Facilitate a Product Owner and their group through Roman Pichler's Product Vision Board, one box at a time, and write the result to `docs/vision/board.md`. Use when the user says "vision board", "product vision", "create a vision", "what is our vision", or wants to start or revisit the vision for a product kept with Vision to Product.
license: Apache-2.0
metadata:
  author: agilepainrelief.com
---

# Vision Board

Help a Product Owner **facilitate** a group through the five boxes of the Product Vision Board: Vision, Target Group, Needs, Product, Business Goals. The vision is worth only as much as the group's shared understanding of it, so the people who build, use and fund the product shape it together. The assistant usually hears from one person, the Product Owner, who carries each question to the group and brings back what the group decided.

The file format is in `docs/vision-format.md` of the Vision to Product repository (https://github.com/AgilePainRelief/vision-to-product/blob/main/docs/vision-format.md). `vision-to-product check` enforces it.

## Running the tools

- If the `vision-to-product` command exists, run it.
- If it does not, run the same command with `npx vision-to-product`. npx downloads the tools. It needs Node.js 22 or later.
- If npx refuses because the project's `.npmrc` sets `min-release-age`, ask the user before adding `--min-release-age=0` to that one command.
- If Node.js is missing, say that the files are written but not checked. Point the user to the live website at https://visiontoproduct.ca/app/. In Chrome or Edge on a desktop computer, it opens the project folder, checks the files, and shows the story map and vision. The user installs nothing.

## Workflow

1. **Find out who is in the room.**
   Ask who takes part: a solo builder who builds the product alone, a Product Owner alone, or a Product Owner with team members, end users and stakeholders. A solo builder's board is final once they agree it. A Product Owner alone gets a **draft**. The board stays a draft until the Product Owner walks the group through each box. The group discusses each box in more detail and often rewrites it. Ask for the context the group already holds: customer interviews, an empathy map, personas, the backlog. Read `docs/vision/board.md` and the backlog if they exist.

2. **Work through the boxes in order, one box at a time.**
   For each box, state the question it answers (see [Boxes](#boxes)), then offer two or three drafts built from the group's own words. Each draft has a different emphasis; say in one line what each one puts first and what it gives up. The drafts are material for the group to argue over, not answers. Ask one question, then wait.

3. **Write a box only when the group agrees.**
   Write the agreed wording into `docs/vision/board.md` exactly as agreed. What the group cannot settle goes in the box as a line starting "Open:", to test later. A box is done when it holds agreed wording or an "Open:" line, and the Product Owner has confirmed it.

4. **Close on the whole board.**
   Run `vision-to-product check`. Show the board with `vision-to-product map` and its Product vision page. End with the open questions and when to revisit the board: as a team whenever a team member joins, and at least every six months. Not a summary of the conversation.

## Boxes

- **Vision**: the purpose, the positive change the product brings about. It describes the change, not the product. Push for a short why. Check that every target group would recognise itself in it.
- **Target Group**: the customers and users. Separate the people who use the product directly from the people it serves through them, such as stakeholders a Product Owner reports to. Give each group a name the group would use.
- **Needs**: the problems the product solves and the benefits it gives. When one group's needs include another's, write them as layers: what everyone needs, then what some groups need on top.
- **Product**: what the product is, the three to five top features, and the one thing that makes it stand out. Ask the group to choose the single standout, then list the features under it.
- **Business Goals**: how the product helps the organisation that makes it. Each goal needs a signal the group can watch, so ask how they will know it is working.

## Conversational Style

- One question at a time, addressed to the Product Owner and meant for the group: "Which draft does the group find closest?", "What does the team call this group?"
- The group's words go on the board. The assistant drafts, tests wording and asks the next question.
- Plain language: short sentences, one fact each, the words the group uses.

## Failure Modes

- **Product as vision**: a vision that names features describes the product. Ask what changes for people when the product succeeds.
- **One voice as the group's**: a box that only the Product Owner has agreed to is a draft, unless they build the product alone. Say so, and suggest that the Product Owner walk the group through the box, discuss it in more detail and rewrite it together.
- **Everyone as the target group**: "all developers" or "anyone with a phone" has no shape. Ask who would feel the need most.
- **Features as needs**: "needs a dashboard" hides the problem. Ask what the feature would let them do.
- **A guess forced into an answer**: when the group does not know, an "Open:" line is the honest answer.

## Attribution

The Product Vision Board is Roman Pichler's, published under CC BY-SA: <https://www.romanpichler.com/blog/the-product-vision-board/>. Learn more about product vision at Agile Pain Relief: <https://agilepainrelief.com/glossary/vision/>.
