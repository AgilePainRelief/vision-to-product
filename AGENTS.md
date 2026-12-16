# Vision to Product

A TypeScript CLI (`vision-to-product`) for a product backlog kept as Markdown cards. [docs/card-format.md](docs/card-format.md) specifies the cards, [docs/settings-format.md](docs/settings-format.md) specifies `product.yml`, the settings for every map, and [docs/vision-format.md](docs/vision-format.md) specifies the vision files. [docs/story-map.md](docs/story-map.md) says what the story map writes when you drag a card. The code follows them.

## Commands

```bash
npm run verify     # The whole gate: typecheck, lint (ESLint + Prettier), tests, build
npm test           # Vitest
npm run build      # tsc and Vite to dist/
```

## Layout

- `src/cli.ts`: the `vision-to-product` entry point.
- `src/backlog/`: reads cards and checks them against the card format.
- `src/settings/`: reads and checks `product.yml`. `stockSettings.json` holds the stock colours and types.
- `skills/`: agent skills that ship with the tools, one folder per skill.
- `src/vision/`: reads, checks and draws the vision files.
- `src/map/`: the story map server, the page, and the move logic.
- `src/map/client/`: the story map's browser script.
- `src/page/`: the frame of every tool page. `tools.ts` lists the tools; the sidebar, breadcrumb and tooltips read that list. `layout.ts` draws the sidebar, breadcrumb, footer and shared style.
- `src/page/client/`: the sidebar's browser script. It and `src/map/client/` share `tsconfig.client.json`, with DOM types. `npm run build` bundles each browser script into one file with Vite (`scripts/build-browser-scripts.ts`). Modules a browser script imports must not use Node APIs. `tsc -p tsconfig.client.json` fails if one does.
- `src/demo/` and `demo/`: the online site. The home page is `demo/index.html`, with its own `demo/home.css`. `src/site/` renders `docs/get-started.md` at `/get-started/`. `npm run snapshots` takes the pictures that the README and the home page show. The demo, at `/demo/`, runs the story map in the browser, with the example backlog in memory. The published pages show this repository's own vision and story map, read-only. The web app, at `/app/` (`src/demo/app.ts`), opens a folder on the user's computer with the File System Access API and reads and writes it through `folderFileStore`. It has its own `tsconfig.demo.json`. `.github/workflows/demo.yml` publishes it to GitHub Pages.
- `product/`: this repository's own product folder: its backlog, vision and settings. The published pages show it.
- `docs/refactoring-queue.md`: refactorings that wait for a slot, off the story map.
- `test/fixtures/`: a small valid product folder, with a backlog and `product.yml`. Tests copy it into `tmp/` before they change it.

## Rules

- A change to a format changes its specification and `vision-to-product check` together. Each format has its own version.
- `package.json` and `.claude-plugin/plugin.json` hold one version number. `test/versions.test.ts` fails when they differ. Skills carry no version: the plugin version covers them. Mark changes every version number, including a format specification's. When a change could need a new version, remind Mark to consider one.
- Card reads and writes go through a `FileStore`. Modules the demo imports must not use Node APIs. `tsc -p tsconfig.demo.json` fails if one does.
- Each tool page ends with `aboutFooter`: it credits the tool's author, if the tool is someone else's, and links to the Agile Pain Relief glossary page that explains the tool, with `learnMore`. Each skill's Attribution section does the same.
- `test/sidebar.test.ts` tests the navigation of every tool page: the sidebar, breadcrumb and tooltips. A tool page's own tests check only that tool's content.
- File and folder names that a format defines are constants: `src/backlog/folderNames.ts` for folders, and next to their reader for files (`SETTINGS_FILE`, `BOARD_FILE`). Code and tests use the constants, never the bare string.
- Card colours, and every type beyond `activity`, `step` and `story`, come from the settings. Code never names an extra type such as `defect`.
- Every icon comes from Lucide. `src/page/icons.ts` holds a copy of each one the pages use, and `test/icons.test.ts` checks the copies against the `lucide` dev dependency. HTML strings draw an icon with `iconSvg`, and Svelte components with `Icon.svelte`.
- Web addresses that the code links to, and the local map's host and port, are constants in `src/links.ts`.
- Source imports use `.ts` extensions. `tsc` rewrites them to `.js` on build.
- The story map server listens on `127.0.0.1` only, and refuses a move from another origin.
- This repo is public. This file holds only what a contributor needs to change the code. Personal details, preferences and the reasons behind decisions go in your private instructions or memory, never here.
