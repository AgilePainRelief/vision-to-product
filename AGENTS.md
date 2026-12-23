# Vision to Product

A TypeScript CLI (`vision-to-product`) for a product backlog kept as Markdown cards. [docs/card-format.md](docs/card-format.md) specifies the cards, [docs/settings-format.md](docs/settings-format.md) specifies `product.yml`, the settings for every map, and [docs/vision-format.md](docs/vision-format.md) specifies the vision files. [docs/story-map.md](docs/story-map.md) says what the story map writes when you drag a card. [docs/product-backlog.md](docs/product-backlog.md) and [docs/engineering-map.md](docs/engineering-map.md) say the same for the product backlog list and the engineering map. The code follows them.

## Commands

```bash
npm run verify     # The whole gate: typecheck, lint (ESLint + Prettier), tests, build, browser tests
npm test           # Vitest
npm run test:screenshots   # Compares pages with approved screenshots, in Google Chrome. Not part of verify, and CI does not run it
npm run test:browser       # Drags and edits on the built pages, in Google Chrome. Part of verify, after the builds
npm run build      # tsc and Vite to dist/
```

## Layout

- `src/cli.ts`: the `vision-to-product` entry point.
- `src/index.ts`: the library entry, which `package.json` `exports` names. An app that runs the tools itself, such as a desktop wrapper, imports from it.
- `src/cards/`: reads cards and checks them against the card format. `cards.ts` holds what every card shares, and `backlogCards.ts` the active cards of the backlog folder. `cardFormat.ts` holds the format's constants, and `cardValues.ts` the helpers that test one value.
- `src/files/`: reads and writes files. `fileStore.ts` holds the `FileStore` that every reader uses, and `folderNames.ts` the names of the folders in a product folder. `productFolders.ts` works out each folder from the product folder.
- `src/settings/`: reads and checks `product.yml`. `stockSettings.json` holds the stock colours and types.
- `skills/`: agent skills that ship with the tools, one folder per skill.
- `src/vision/`: reads, checks and draws the vision files.
- `src/engineering/`: reads, checks and draws the engineering map, from the cards in the `engineering` folder. `src/engineering/client/` is its browser script.
- `src/list/`: the product backlog, the stories of the story map as one ordered list. `src/list/client/` is its browser script.
- `src/diagrams/`: reads and draws the files in the `diagrams` folder. `src/diagrams/client/` is its browser script, the only one that loads Mermaid.
- `src/map/`: the story map server, the page, and the move logic. `recentProducts.ts` keeps the list of recent products for the map server, which `vision-to-product map` and the desktop dashboard both run.
- `src/page/client/ProductDialog.svelte`: the "Open another product" dialog. Pages from the map server fill it with the server's list (`mapServerProductSwitch.ts`), and the web app from the folders saved in the browser (`src/web/savedFolder.ts`).
- `src/map/client/`: the story map's browser script.
- `src/page/`: the frame of every tool page. `tools.ts` lists the tools; the sidebar, breadcrumb and tooltips read that list. `layout.ts` draws the sidebar, breadcrumb, footer and shared style, and `toolPageHtml` wraps each tool page in them. `styleValues.ts` holds the colours and sizes that the tool pages and the home page share.
- `src/page/client/`: the sidebar's browser script. It and `src/map/client/` share `tsconfig.client.json`, with DOM types. `npm run build` bundles each browser script into one file with Vite (`scripts/build-browser-scripts.ts`). Mermaid stays in files of its own, so a page loads it only when a diagram needs it. Modules a browser script imports must not use Node APIs. `tsc -p tsconfig.client.json` fails if one does.
- `src/web/` and `web/`: the online site: the home page, the demo, the published pages and the web app. The home page is `web/index.html`, with its own `web/home.css`. The web build adds the site colours and sizes from `src/page/styleValues.ts` to it and to the Get started page. The site pages use Agile Pain Relief's brand colours. `src/site/` renders `docs/get-started.md` at `/get-started/`. `npm run snapshots` takes the pictures that the README and the home page show. The demo, at `/demo/`, runs the story map in the browser, with the example backlog in memory. The published pages show this repository's own vision and story map, read-only. The web app, at `/app/` (`src/web/app.ts`), opens a folder on the user's computer with the File System Access API and reads and writes it through `folderFileStore`. `src/web/` has its own `tsconfig.web.json`. `.github/workflows/web.yml` publishes the site to GitHub Pages.
- `product/`: this repository's own product folder: its backlog, vision and settings. The published pages show it.
- `test/fixtures/`: a small valid product folder, with a backlog and `product.yml`. Tests copy it into `tmp/` before they change it. The engineering map tests use the example product in `examples/` instead, with `copyExampleProduct`, so the examples need no copy in the fixtures. The approval tests draw the example product too, so a change to `examples/` changes their approved files. The website screenshots show the pictures in `docs/snapshots/`, so `npm run snapshots` changes them too.
- `test/browser/`: browser tests, run by Playwright with `playwright.browser.config.ts`. Each one makes a real drag or edit on a built page, then checks the file or the page. `mapServer.spec.ts` uses the built map server. `site.spec.ts` uses the built website: the demo, the published pages and the web app. They need `npm run build` and `npm run build:web` first. `test/support/drag.ts` holds the drag, and `test/support/builtMapServer.ts` starts the server on a copy of the example product. For the Vitest tests, `test/support/mapServer.ts` starts and stops the server, and `test/support/activeCards.ts` builds the active cards. Run a new browser test many times before you trust it: `npx playwright test -c playwright.browser.config.ts --repeat-each 60`. In the web app tests, the folder dialog gives a folder in the browser's private storage, because a test cannot click the system's dialog.
- `test/approvals/`: approval tests. Each one compares a result with a file in `test/approvals/approved/`. A text file shows what the tool works out: a map, a series of changes, a list of problems. `test/support/` holds the code that draws the text. A screenshot shows how a page looks. Playwright takes the screenshots: `screenshots.spec.ts` from the built map server, and `siteScreenshots.spec.ts` from the built website. The approved screenshots come from a Mac, and another system's fonts make them differ. So they run only on a Mac, and CI does not run them.

## Rules

- A change to a format changes its specification and `vision-to-product check` together. Each format has its own version.
- `package.json` and `.claude-plugin/plugin.json` hold one version number. `test/versions.test.ts` fails when they differ. Skills carry no version: the plugin version covers them. Mark changes every version number, including a format specification's. When a change could need a new version, remind Mark to consider one.
- Code that reads a product takes its `ProductFolders`, from `productFoldersOf(productDir)`. No function works out one folder from another.
- Card reads and writes go through a `FileStore`. Modules that `src/web/` imports must not use Node APIs. `tsc -p tsconfig.web.json` fails if one does.
- Each tool page passes a `credit` to `toolPageHtml`, which ends the page with it. The credit names the tool's author, if the tool is someone else's, and links to the Agile Pain Relief glossary page that explains the tool, with `learnMore`. Each skill's Attribution section does the same.
- A person approves each change to a file in `test/approvals/approved/`. When an approval test fails, first decide whether the new result is right. If it is wrong, fix the code. If it is right, update the file and show the person the change: `npx vitest run test/approvals -u` for text, `npx playwright test -u` for screenshots. Never use `-u` only to make a check pass.
- [GLOSSARY.md](GLOSSARY.md) holds the words of the product, and the words to avoid. Docs, messages on screen and names in the code use its words. Add a word to it when a name is decided. It lists the words of the product, not the names of single functions. List a word under Avoid only when one of us would really use it. The words are for the people who write the product: a user can name things as they choose. A decision that is hard to reverse, and that a later reader would question, gets a short record in `docs/adr/`.
- [docs/approval-tests.md](docs/approval-tests.md) says when to use an approval test, and when to choose a text file or a screenshot. It is also a guide for the people who use the tools. After a change to a style or a website page, run `npm run test:screenshots`.
- `test/sidebar.test.ts` tests the navigation of every tool page: the sidebar, breadcrumb and tooltips. A tool page's own tests check only that tool's content.
- File and folder names that a format defines are constants: `src/files/folderNames.ts` for folders, and next to their reader for files (`SETTINGS_FILE`, `BOARD_FILE`). Code and tests use the constants, never the bare string.
- The card format's names and patterns are constants in `src/cards/cardFormat.ts`: sections, types, property lists, the date, slug and link patterns, and the No slice and No horizon rows. The functions that test or read one card value, such as `isDate`, `isSlug` and `linkTarget`, are in `src/cards/cardValues.ts`. HTTP statuses are in `src/map/httpStatus.ts`, and request paths in `src/map/routes.ts`. Code and tests import them and never keep a copy.
- A class name that the drawing code of a map or the list writes, and that a browser script looks for, is a constant in `src/map/pageClasses.ts`. Both sides import it. The style text and the tests keep the bare name.
- Card colours, and every type beyond `activity`, `step` and `story`, come from the settings. Code never names an extra type such as `defect`.
- Every icon comes from Lucide. `src/page/icons.ts` holds a copy of each one the pages use, and `test/icons.test.ts` checks the copies against the `lucide` dev dependency. HTML strings draw an icon with `iconSvg`, and Svelte components with `Icon.svelte`.
- Web addresses that the code links to, and the map server's host and port, are constants in `src/links.ts`. The addresses of the site's own pages are in `src/web/sitePaths.ts`.
- A renderer for a user's Markdown comes from `safeMarkdown` in `src/page/safeMarkdown.ts`, which passes no raw HTML to the page. A browser script posts JSON with `postJson` in `src/page/client/postJson.ts`. The text of a caught error comes from `errorText` in `src/errorText.ts`.
- ESLint reads types. `eslint.config.js` lists the TypeScript projects, and every linted `.ts` file must be in one of them. It turns off the `no-unsafe` rules where a file uses a Svelte component, because ESLint sees the component as `any`. A new file that mounts a component joins that list.
- Source imports use `.ts` extensions. `tsc` rewrites them to `.js` on build.
- The story map server listens on `127.0.0.1` only, and refuses a move from another origin.
- This repo is public. This file holds only what a contributor needs to change the code. Personal details, preferences and the reasons behind decisions go in your private instructions or memory, never here.
