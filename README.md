# Product Owner Tools

Tools for a product backlog kept as Markdown cards in a Git repository. They work with or without an AI agent.

- **`po-tools map`** serves a story map of the backlog on your own computer. Drag a card to move it. The drag writes the card's `activity`, `release` and `rank`, and changes no other line.
- **`po-tools check`** checks every card against [the card format](docs/card-format.md). It exits with an error when a card breaks a rule, so it can run in a quality gate.

## Install

Requires Node.js 22 or later.

```bash
npm install --save-dev product-owner-tools
```

## Use

Put your cards and a `story-map.yml` in `docs/backlog/`. [The card format](docs/card-format.md) says what goes in each file.

```bash
npx po-tools check
```

```bash
npx po-tools map
```

The map opens at `http://127.0.0.1:5180`. It reloads when a card file changes. Stop it with Ctrl-C.

Options:

- `--dir <folder>` reads the backlog from another folder. The default is `docs/backlog`.
- `--port <number>` serves the map on another port. The default is `5180`.

## Develop

```bash
npm install
```

```bash
npm run verify
```

`verify` runs the type check, ESLint, Prettier, the tests and the build. Each fails on a warning.

## License

[Apache-2.0](LICENSE). A copy or a changed version must keep the [NOTICE](NOTICE) file.
