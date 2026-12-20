---
title: One set of colours and sizes
type: improvement
parent: "[[pages]]"
rank: 20
done: 2026-12-20
---

## Card

The home page, in `demo/home.css`, and the tool pages, in `BASE_STYLE` in `layout.ts`, each set the same style values. Set them in one place.

## Conversation

### 2026-12-20

- Both set `--ink`, `--hairline` and `--activity` to the same values.
- Some values already differ: `--ink-muted` is 40% in one and 45% in the other, and `--radius` is 0.75rem in one and 0.5rem in the other. It is not yet known whether these differences are deliberate.
- `--activity` repeats the stock green in `stockSettings.json`.
- The panel colours `hsl(210 20% 97%)` and `hsl(210 20% 96%)` are written into several rules, not kept in variables.

Finished the same day:

- `src/page/styleValues.ts` sets each shared value once. `--activity` is the stock colour of an activity. The tool pages build their `:root` from these values, and the demo build adds them to the home page.
- The panel colours that were written into rules are now variables: `--code-background` for both pages, and `--panel-hover` for the tool pages.
- The three differences were not deliberate. Mark asked for one value each, and the pages now share them:
  - `--ink-muted` is 40%, for more contrast on the small text of the tool pages.
  - `--radius` is 0.5rem, so the small notes on the maps keep their shape.
  - `--code-background` is 96%, so code stands out on the home page's panels.

## Confirmation

- Each value that the pages share is set once.
- Each difference between the home page and the tool pages is a deliberate choice.
