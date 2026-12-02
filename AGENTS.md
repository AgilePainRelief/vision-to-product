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
- `test/fixtures/backlog/`: a small valid backlog. Tests copy it into `tmp/` before they change it.

## Rules

- A change to the card format changes `docs/card-format.md` and `po-tools check` together.
- Source imports use `.ts` extensions. `tsc` rewrites them to `.js` on build.
- The story map server listens on `127.0.0.1` only, and refuses a move from another origin.
- This repo is public. This file holds only what a contributor needs to change the code. Personal details, preferences and the reasons behind decisions go in your private instructions or memory, never here.
