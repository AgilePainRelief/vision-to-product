# Vision to Product

**See the same picture. Build the same product (with or without AI).**

From vision to strategy to Sprint to the next piece of work, stakeholders, Product Owners and the people building the product all see the same picture.

- **[Product vision](https://visiontoproduct.ca/vision/)**: our vision board and product box.
- **[Story map](https://visiontoproduct.ca/map/)**: what we build next, and what comes later.
- **[Open your backlog](https://visiontoproduct.ca/app/)**: the story map and vision of your own project, in Chrome or Edge, with nothing to install.
- **[Try the demo](https://visiontoproduct.ca/demo/)**: drag the cards of an example backlog, with nothing to install.

The vision and the story map are drawn from the files in [docs/vision](docs/vision) and [docs/backlog](docs/backlog). They update each time the plan changes.

Vision to Product keeps a product backlog as plain text files, next to the product's code. It works with or without AI.

- **A story map** of the backlog. Drag a card to move it.
- **A product vision**: a vision board and a product box.

## Story map

[![A snapshot of the Vision to Product story map: activities and steps across the top, the Next and Later slices down the side](docs/snapshots/story-map.png)](https://visiontoproduct.ca/map/)

A story map shows the whole product on one page. Activities run across the top: what people do with the product. Slices run down the side: what we build next, and what can wait. Drag a card to move it, and its file changes to match.

This picture is a snapshot and can be out of date. The [current story map](https://visiontoproduct.ca/map/) is our roadmap.

## Product vision

[![A snapshot of the Vision to Product vision board: vision, target group, needs, product and business goals](docs/snapshots/vision-board.png)](https://visiontoproduct.ca/vision/)

This picture is a snapshot and can be out of date. See the [current vision board and product box](https://visiontoproduct.ca/vision/).

## Why

- **The backlog lives with the product.** Each card is a plain text file, kept next to the code. Every change to a card is saved, so you can see what changed, who changed it and when.
- **Code does the work that must come out the same every time.** Tools written in code check the cards and draw the map. They give the same result every time, they cost less, and they are easier to use.
- **People and AI read the same files.** Open them in a text editor, in Obsidian, on the story map or with an AI agent. Nothing is locked inside a tool.
- **Card, Conversation, Confirmation.** Each card has these three sections.
- **Your own statuses.** You list the statuses your team uses, such as `blocked`, `committed` and `waiting`.
- **A story map stays small.** A map with 100 or more cards is too large to read. Put less detail further out: the next few Sprints need cards, and later work needs only activities and steps.

## Try it

The [online demo](https://visiontoproduct.ca/demo/) shows an example backlog for a small recipe app, with nothing to install. Drag a card to move it. Your moves stay in that browser tab. They go away when you close the tab or select **Reset**.

## Open your backlog

The [web app](https://visiontoproduct.ca/app/) opens the backlog folder on your computer and changes its files in place.

> **Use Google Chrome or Microsoft Edge on a desktop computer.** Safari and Firefox cannot open a folder from a web page.

1. Open [visiontoproduct.ca/app](https://visiontoproduct.ca/app/).
2. Select **Open backlog folder**, then select your project folder: the folder that holds `docs/backlog`.
3. Allow the browser to view and save changes to the folder.

Drag a card, and its file changes. The page lists each card or vision file that breaks the format. When an editor or an AI agent changes a file, the page reloads within a few seconds. The browser remembers the folder, and asks again for permission when it needs to. Your files stay on your computer.

## Install

For developers and AI agents: the same tools run from the command line. They require Node.js 22 or later. Nothing else to install: `npx` downloads the tools the first time you run them.

To keep the version fixed for everyone on your project, add the tools to it:

```bash
npm install --save-dev vision-to-product
```

## Use

Put your cards and a [`story-map.yml`](docs/card-format.md#story-mapyml) in a backlog folder, for example `docs/backlog/` in your project. Cards can be in subfolders, for example to keep the cards of a large item together. [The card format](docs/card-format.md) says what goes in each file.

Run each command from your project's folder. The backlog folder is `docs/backlog` unless you name another one with `--dir`.

```bash
npx vision-to-product check
```

`check` tells you when a card or a vision file breaks [the card format](docs/card-format.md) or [the vision format](docs/vision-format.md). It exits with an error, so it can run in a quality gate.

```bash
npx vision-to-product map
```

Once the tools are installed in your project, `v2p` is a short name for the same command, for example `npx v2p check`.

The map opens at `http://127.0.0.1:5180`. Select **Product vision** at the top to see the vision board and the product boxes. Each page reloads when a file changes. Stop it with Ctrl-C.

Options:

- `--dir <folder>` reads the backlog from that folder.
- `--port <number>` serves the map on another port. The default is `5180`.

## Skills

The `skills/` folder holds agent skills that work with these tools:

- [`vision-board`](skills/vision-board/SKILL.md) helps a Product Owner take a group through the Product Vision Board, one box at a time, and writes the result to `docs/vision/board.md`.
- [`story-map`](skills/story-map/SKILL.md) helps a Product Owner take a group through building a story map, one question at a time, and writes the result as card files.

In Claude Code, install them from the Agile Pain Relief marketplace:

```
/plugin marketplace add AgilePainRelief/agile-pain-relief-skills
/plugin install vision-to-product@agile-pain-relief-skills
```

## Roadmap

The roadmap is the [story map](https://visiontoproduct.ca/map/) of this product. `npm run map` serves it on your own computer.

## Develop

```bash
git clone https://github.com/AgilePainRelief/vision-to-product.git
cd vision-to-product
npm install
npm run verify
```

In a copy of this repository, `npm run map -- --dir examples/backlog` serves the example backlog. To undo your moves, run `git checkout examples`.

`verify` runs the type check, ESLint, Prettier, the tests, the build, the demo build and `vision-to-product check` on this repository's own backlog. Each fails on a warning.

`npm run demo` serves the online demo locally. `npm run preview` builds the whole site and serves it as GitHub Pages does, at `http://localhost:4173`. A push to `main` publishes the demo, the product vision and the story map to GitHub Pages.

## License

[Apache-2.0](LICENSE). A copy or a changed version must keep the [NOTICE](NOTICE) file.
