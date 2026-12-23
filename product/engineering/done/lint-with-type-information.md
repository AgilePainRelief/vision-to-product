---
title: Lint with type information
type: improvement
parent: "[[tests]]"
rank: 10
done: 2026-12-23
---

## Card

ESLint runs without type information, so no rule finds a promise that nobody waits for, or a value of type `any` that the code trusts. Turn on the rules that use types, in `npm run lint`.

## Conversation

### 2026-12-23

- A code smell pass found this. The report is `tmp/code-smells-2026-12-23.md`.
- `eslint.config.js` uses `tseslint.configs.strict`. `npx eslint --print-config src/map/server.ts` shows no `no-floating-promises`, no `no-misused-promises` and no `no-unsafe-*` rule.
- The change is `tseslint.configs.strictTypeChecked` and `languageOptions.parserOptions.projectService: true`.
- Known instances: the async click listener in `mapServerProductSwitch.ts`, and `JSON.parse(…).version` in `version.ts`. The rules will find more.
- The repository has three TypeScript projects: `tsconfig.json`, `tsconfig.client.json` and `tsconfig.web.json`. `tsconfig.json` leaves out the browser folders, so the lint settings must name the right project for those files.
- `@typescript-eslint/switch-exhaustiveness-check` is in no preset. Consider it in the same change.
- Fix every finding first, then turn the rules on. `npm run verify` already runs `npm run lint`, so the release is blocked from then on.
- This card is under Tests because no component covers the build tools.
- Done. The settings use `parserOptions.project` with the four projects. `projectService` was not tried: it starts from `tsconfig.json`, which leaves out the browser folders.
- `vitest.config.ts` was in no project. It is now in `tsconfig.json`, so the type check reads it too.
- The rules reported 193 findings. The autofix added braces around calls that return nothing. The rest were fixed by hand: text that could print "null" or "[object Object]", the async click listener, and values of type `any` from `JSON.parse` and IndexedDB.
- `restrict-template-expressions` allows a number in template text. A number prints as itself, so `String()` around each one adds nothing.
- The `no-unsafe` rules are off in `.svelte` files and in the files that mount a component. ESLint sees an import from a `.svelte` file as `any`. `svelte-check` reads the real type. `typescript-eslint-parser-for-extra-files` could give ESLint the type, at the cost of a dependency.
- `require-await` is off in `test/support/memoryFolder.ts`. It stands in for the browser's folder API, whose methods all return promises.
- `switch-exhaustiveness-check` is on.

## Confirmation

- `npx eslint --print-config` shows `no-floating-promises` as an error for a `.ts` file, a browser script and a `.svelte` file.
- `npm run lint` passes.
