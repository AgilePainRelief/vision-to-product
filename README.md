# Product Owner Tools

Tools for a product backlog kept as Markdown cards in a Git repository. They work with or without an AI agent.

- **`map`** serves a story map of the backlog on your own computer. Drag a card to move it. The drag writes the card's `activity`, `step`, `slice` and `rank`, and changes no other line.
- **`check`** checks every card against [the card format](docs/card-format.md). It exits with an error when a card breaks a rule, so it can run in a quality gate.

## Why

- **The backlog lives next to the code.** Each backlog item is one Markdown file in the same Git repository. A change to an item has a history, a diff and a review, like a change to the code.
- **One format for people, tools and AI agents.** You can open the same files in a text editor, in Obsidian, on the story map or with an AI agent. Nothing is locked inside a tool.
- **Card, Conversation, Confirmation.** Each card has these three sections.
- **Your own statuses.** You list the statuses your team uses, such as `blocked`, `committed` and `waiting`. `po-tools check` catches a status that is not on the list.
- **A change of order changes one line.** Filenames have no number. Ranks have gaps of 10, so a move usually rewrites only the card that moved.
- **The story map shows the whole product.** Activities run across the top, with the user steps of each activity below them. Slices run down the side. You see what comes first and what can wait. You name the slices: "next" and "later", releases, goals, or anything else.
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

The map opens at `http://127.0.0.1:5180`. It reloads when a card file changes. Stop it with Ctrl-C.

Options:

- `--dir <folder>` reads the backlog from that folder.
- `--port <number>` serves the map on another port. The default is `5180`.

## Roadmap

The map is not yet a full story map. These are the next steps:

- **Less detail further out, on purpose.** The next few Sprints need detailed cards. The next few months need only user steps. Beyond that, the activities are enough. An activity can already leave out its steps. The map will show a far-out area as sparse on purpose, so a thin area reads as a choice and not as a gap. [Drowning in an Oversized Product Backlog? Story Mapping Is Your Life Raft](https://agilepainrelief.com/blog/drowning-in-oversized-product-backlog-story-mapping-is-your-life-raft/) explains why.
- **Open a card on the map.** Today a click on a card shows the raw file. The map will show the card's contents formatted, and later let you edit the card there.
- **A lined grid.** Lines separate the activities and the slices, so you can see which cell each card is in.
- **A goal for each slice.** `story-map.yml` can give each slice a goal. The map shows the goal on that slice.
- **Changes since a date.** You choose a date or a commit. The map marks each card that was added, moved or finished since then.
- **Static export.** The map can be saved as one HTML file. Anyone can open it with no server.

Later:

- **More views of the same cards.** The story map is the first view. Other views, such as a journey map, can read the same card files.

## Develop

```bash
npm run verify
```

`verify` runs the type check, ESLint, Prettier, the tests, the build and the demo build. Each fails on a warning.

`npm run demo` serves the online demo locally. A push to `main` publishes it to GitHub Pages.

## License

[Apache-2.0](LICENSE). A copy or a changed version must keep the [NOTICE](NOTICE) file.
