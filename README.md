# Product Owner Tools

**See the same picture. Build the same product (with or without AI).**

From vision to strategy to Sprint to the next piece of work, stakeholders, Product Owners and the people building the product all see the same picture.

- **[Product vision](https://mlevison.github.io/product-owner-tools/vision/)**: our vision board and product box.
- **[Story map](https://mlevison.github.io/product-owner-tools/map/)**: what we build next, and what comes later.
- **[Try the demo](https://mlevison.github.io/product-owner-tools/)**: drag the cards of an example backlog, with nothing to install.

The vision and the story map are drawn from the files in [docs/vision](docs/vision) and [docs/backlog](docs/backlog). They update each time the plan changes.

Product Owner Tools keep a product backlog as plain text files, next to the product's code. They work with or without AI.

- **A story map** of the backlog. Drag a card to move it.
- **A product vision**: a vision board and a product box.

## Story map

[![A snapshot of the Product Owner Tools story map: activities and steps across the top, the Next and Later slices down the side](docs/snapshots/story-map.png)](https://mlevison.github.io/product-owner-tools/map/)

A story map shows the whole product on one page. Activities run across the top: what people do with the product. Slices run down the side: what we build next, and what can wait. Drag a card to move it, and its file changes to match.

This picture is a snapshot and can be out of date. The [current story map](https://mlevison.github.io/product-owner-tools/map/) is our roadmap.

## Product vision

[![A snapshot of the Product Owner Tools vision board: vision, target group, needs, product and business goals](docs/snapshots/vision-board.png)](https://mlevison.github.io/product-owner-tools/vision/)

This picture is a snapshot and can be out of date. See the [current vision board and product box](https://mlevison.github.io/product-owner-tools/vision/).

## Why

- **The backlog lives with the product.** Each card is a plain text file, kept next to the code. Every change to a card is saved, so you can see what changed, who changed it and when.
- **Code does the work that must come out the same every time.** Tools written in code check the cards and draw the map. They give the same result every time, they cost less, and they are easier to use.
- **People and AI read the same files.** Open them in a text editor, in Obsidian, on the story map or with an AI agent. Nothing is locked inside a tool.
- **Card, Conversation, Confirmation.** Each card has these three sections.
- **Your own statuses.** You list the statuses your team uses, such as `blocked`, `committed` and `waiting`.
- **A story map stays small.** A map with 100 or more cards is too large to read. Put less detail further out: the next few Sprints need cards, and later work needs only activities and steps.

## Install

The tools are not on npm yet, so `npx po-tools` does not work. Run them from a copy of this repository.

Requires Node.js 22 or later.

```bash
git clone https://github.com/mlevison/product-owner-tools.git
cd product-owner-tools
npm install
```

## Try it

The repository has an example backlog for a small recipe app:

```bash
npm run map -- --dir examples/backlog
```

Open `http://127.0.0.1:5180` and drag a card. To undo your moves, run `git checkout examples`.

The [online demo](https://mlevison.github.io/product-owner-tools/) shows the same example in your browser, with nothing to install. Your moves stay in that browser tab. They go away when you close the tab or select **Reset**.

## Use

Put your cards and a [`story-map.yml`](docs/card-format.md#story-mapyml) in a backlog folder, for example `docs/backlog/` in your project. Cards can be in subfolders, for example to keep the cards of a large item together. [The card format](docs/card-format.md) says what goes in each file.

Run each command from this repository's folder. `--dir` names your backlog folder, as a path from here or as an absolute path.

```bash
npm run check -- --dir ../my-project/docs/backlog
```

`check` tells you when a card or a vision file breaks [the card format](docs/card-format.md) or [the vision format](docs/vision-format.md). It exits with an error, so it can run in a quality gate.

```bash
npm run map -- --dir ../my-project/docs/backlog
```

Each command builds the tools first, so it always runs the code in your copy.

The map opens at `http://127.0.0.1:5180`. Select **Product vision** at the top to see the vision board and the product boxes. Each page reloads when a file changes. Stop it with Ctrl-C.

Options:

- `--dir <folder>` reads the backlog from that folder.
- `--port <number>` serves the map on another port. The default is `5180`.

## Skills

The `skills/` folder holds agent skills that work with these tools:

- [`vision-board`](skills/vision-board/SKILL.md) helps a Product Owner take a group through the Product Vision Board, one box at a time, and writes the result to `docs/vision/board.md`.
- [`story-map`](skills/story-map/SKILL.md) helps a Product Owner take a group through building a story map, one question at a time, and writes the result as card files.

How to install the skills is not settled yet.

## Roadmap

The roadmap is the [story map](https://mlevison.github.io/product-owner-tools/map/) of this product. `npm run map` serves it on your own computer.

## Develop

```bash
npm run verify
```

`verify` runs the type check, ESLint, Prettier, the tests, the build, the demo build and `po-tools check` on this repository's own backlog. Each fails on a warning.

`npm run demo` serves the online demo locally. A push to `main` publishes the demo, the product vision and the story map to GitHub Pages.

## License

[Apache-2.0](LICENSE). A copy or a changed version must keep the [NOTICE](NOTICE) file.
