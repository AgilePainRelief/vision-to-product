---
title: Lint with type information
type: improvement
parent: "[[tests]]"
horizon: now
rank: 10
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

## Confirmation

- `npx eslint --print-config` shows `no-floating-promises` as an error for a `.ts` file, a browser script and a `.svelte` file.
- `npm run lint` passes.
