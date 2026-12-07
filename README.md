# Product Owner Tools

Tools for a product backlog kept as Markdown cards in a Git repository. They work with or without an AI agent.

- **`map`** serves a story map of the backlog on your own computer. Drag a card to move it, or onto another row when it turns out larger or smaller than you thought. The drag writes the card's `type`, `parent`, `slice` and `rank`, and changes no other line.
- The map also shows a **vision board**, if the backlog has one. See [the vision format](docs/vision-format.md).
- **`check`** checks every card against [the card format](docs/card-format.md), and the vision board against [the vision format](docs/vision-format.md). It exits with an error when a file breaks a rule, so it can run in a quality gate.

## Why

- **The backlog lives next to the code.** Each backlog item is one Markdown file in the same Git repository. A change to an item has a history, a diff and a review, like a change to the code.
- **One format for people, tools and AI agents.** You can open the same files in a text editor, in Obsidian, on the story map or with an AI agent. Nothing is locked inside a tool.
- **Card, Conversation, Confirmation.** Each card has these three sections.
- **Your own statuses.** You list the statuses your team uses, such as `blocked`, `committed` and `waiting`. `po-tools check` catches a status that is not on the list.
- **A change of order changes one line.** Filenames have no number. Ranks have gaps of 10, so a move usually rewrites only the card that moved.
- **The story map shows the whole product.** Activities run across the top, with the user steps of each activity below them. Activities and steps are cards too, so each one keeps its own notes. Slices run down the side. You see what comes first and what can wait. You name the slices: "next" and "later", releases, goals, or anything else.
- **A story map stays small.** A map with 100 or more cards is too large to read, and a tool that hides cards does not fix that. So the map has no tags, filters or search. Put less detail further out instead: the next few Sprints need cards, and later work needs only activities and steps.
- **Every change can be reviewed.** A person, a script or an AI agent edits the card files. `git diff` shows each change before you commit it.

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

```bash
npm run map -- --dir ../my-project/docs/backlog
```

Each command builds the tools first, so it always runs the code in your copy.

The map opens at `http://127.0.0.1:5180`. Select **Vision board** at the top to see the vision board. Each page reloads when a file changes. Stop it with Ctrl-C.

Options:

- `--dir <folder>` reads the backlog from that folder.
- `--port <number>` serves the map on another port. The default is `5180`.

## Skills

The `skills/` folder holds agent skills that work with these tools:

- [`vision-board`](skills/vision-board/SKILL.md) helps a Product Owner take a group through the Product Vision Board, one box at a time, and writes the result to `docs/vision/board.md`.

How to install the skills is not settled yet.

## Roadmap

The roadmap is a story map of this product, kept as cards in [docs/backlog](docs/backlog).

![The story map of this product](docs/story-map.png)

`npm run map` serves it. `npm run screenshot` saves a new copy of this picture.

## Develop

```bash
npm run verify
```

`verify` runs the type check, ESLint, Prettier, the tests, the build, the demo build and `po-tools check` on this repository's own backlog. Each fails on a warning.

`npm run demo` serves the online demo locally. A push to `main` publishes it to GitHub Pages.

## License

[Apache-2.0](LICENSE). A copy or a changed version must keep the [NOTICE](NOTICE) file.
