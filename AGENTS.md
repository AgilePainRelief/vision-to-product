# Product Owner Tools

A TypeScript CLI (`po-tools`) for a product backlog kept as Markdown cards. [docs/card-format.md](docs/card-format.md) is the specification. The code follows it.

## Commands

```bash
npm run verify     # The whole gate: typecheck, lint (ESLint + Prettier), tests, build
npm test           # Vitest
npm run build      # tsc to dist/
```

## Layout

- `src/cli.ts`: the `po-tools` entry point.
- `src/backlog/`: reads cards and checks them against the card format.
- `src/map/`: the story map server, the page, and the move logic.
- `src/map/client/`: the browser script. It has its own `tsconfig.client.json` with DOM types.
- `src/demo/` and `demo/`: the online demo. It runs the story map in the browser, with the example backlog in memory. It has its own `tsconfig.demo.json`. `.github/workflows/demo.yml` publishes it to GitHub Pages.
- `test/fixtures/backlog/`: a small valid backlog. Tests copy it into `tmp/` before they change it.

## Rules

- A change to the card format changes `docs/card-format.md` and `po-tools check` together.
- Card reads and writes go through a `FileStore`. Modules the demo imports must not use Node APIs. `tsc -p tsconfig.demo.json` fails if one does.
- Source imports use `.ts` extensions. `tsc` rewrites them to `.js` on build.
- The story map server listens on `127.0.0.1` only, and refuses a move from another origin.
- This repo is public. This file holds only what a contributor needs to change the code. Personal details, preferences and the reasons behind decisions go in your private instructions or memory, never here.
