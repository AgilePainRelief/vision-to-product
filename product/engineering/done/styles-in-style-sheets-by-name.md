---
title: Keep every style in a style sheet, under a name
type: improvement
parent: "[[pages]]"
done: 2026-12-23
rank: 10
---

## Card

Every style is defined in a style sheet, outside the code that draws the pages. Controls and content use only named styles. Each rule is written once.

## Conversation

### 2026-12-23

Mark, with Claude, after a check of the tool pages against WCAG 2.2 and Nielsen's usability heuristics. Claude searched every style source for repeated rules. Mark chose to do this later.

The styles live in `layout.ts`, `render.ts` and the vision, list and diagrams page files, and in `web/home.css` and `web/page.css`. `styleValues.ts` already shares the colours and the corner radius.

What repeats, and how to share it:

- **The serif heading font**, written out in full: the `h1` in `layout.ts`, slice names and dialog headings in `render.ts`, the Vision page and the Diagrams page. `home.css` has a `--serif` value of its own. Share it as one `--serif` value in `styleValues.ts`.
- **The sans-serif body font**, written out in full: `layout.ts`, the slice goal in `render.ts`, and `home.css`. Share it as one `--sans` value.
- **The small capital label**, at 11px, weight 600, uppercase, with 0.05em spacing: sidebar group names, the "Vision" label, the type in the card dialog, and the type name on a card. Share it as one class in `layout.ts`.
- **Code blocks**, with the same padding, background and radius: the card dialog, the Diagrams page, the Vision page and a slice goal. Share them as one `pre` and `code` rule in `layout.ts`.
- **The white button**, with a hairline border, a 6px radius and a white background: several rules in `layout.ts`, which differ only in padding. Share it as one rule.
- **Links in the accent colour**: the footer, the vision statement and the blank-map message. Share them as one rule for links in `main` and the footer.
- **The focus and hover outline**, 2px in the accent colour with a 2px offset: cards and the Undo button. Sidebar links, buttons and product backlog links use the browser's own outline. Share it as one `:focus-visible` rule for every control. This also fixes a usability gap: focus looks different from one control to the next.
- **The base rules of the website** for `code`, `pre` and links: `home.css` and `page.css` each have a copy, with small differences. Share them in one file that both import.

Smaller repeats:

- The "nothing here yet" messages use `.no-map`, `.no-board`, `.no-diagrams` and `.empty`, with different widths and colours.
- `.empty` has one rule for the vision statement and one for the card dialog, both in `render.ts`.
- Small muted text at 12px is written several times in `layout.ts`.
- The 6px radius is a bare number in many rules, beside the shared `--radius` of 0.5rem.

Leave alone:

- The status label colours and the drop target colour. Each appears once.
- The shadows. They differ on purpose between cards, swatches and dialogs.

A shared rule changes how some pages look, by a pixel or a shade. `npm run test:screenshots` shows each change, and a person approves it.

### 2026-12-23, later

Mark read the list above and set a wider rule: "all styles should be defined externally and only named styles should be used in the controls and content".

Where the styles are today:

- The style rules of the tool pages are text inside TypeScript files: `BASE_STYLE` in `layout.ts`, `MAP_STYLE` in `render.ts`, `LIST_STYLE`, `VISION_STYLE` and `DIAGRAMS_STYLE` in their page files, and `NOTICE_STYLE` in `src/web/app.ts`. `toolPageHtml` copies them into a `<style>` block on every page.
- `web/app/index.html` has a `<style>` block of its own.
- The website already uses style sheets: `web/home.css` and `web/page.css`.
- Some elements carry a `style` attribute: the colour of a card on both maps, in the product backlog and in the card dialog, the number of columns of a map, and how many columns an activity spans. Find them with `grep -rn 'style=' src`.
- `dragToMove.ts` sets the place of the drop hint from the script.
- Many rules pick an element by where it is, such as `dialog.card h2` or `.sidebar a`, not by a name for what it is.

What the rule gives:

- A style checker can read a style sheet. It cannot read a rule inside a TypeScript string, so a typo there fails only on screen.
- The editor colours and completes a style sheet.
- The repeats in the list above get one home each.

Questions to settle:

- Values that come from data. A card's colour comes from `product.yml`, the number of columns from the map, and the place of the drop hint from the pointer. A fixed style sheet cannot hold them. Claude sees two ways: the page writes one named rule for each colour in the settings, or an element sets a value such as `--card-colour` and a named rule uses it. Does the second way keep to the rule?
- How each host gets the style sheets: the map server, the demo, the web app, the published pages and the desktop dashboard. Today a page needs no extra file for its styles.
- The names. Claude suggests names for what a thing is, such as `button`, `small-label` and `card`, in [GLOSSARY.md](../../../GLOSSARY.md) words.
- Whether a style checker, such as Stylelint, joins `npm run verify` at the same time.
- This is hard to reverse, so it gets a record in `docs/adr/`.

### 2026-12-23, done

Done. Mark, with Claude.

- Values from data: Mark chose the second way. An element sets a value such as `--card-colour`, and a named rule uses it.
- Every rule of the tool pages is in `src/styles/`. Every tool page links `tools.css`. The map server sends the sheets, and the pages that run in the browser alone import them through Vite.
- The shared rules are in `src/styles/page.css`. The website sheets share `web/base.css`.
- Stylelint runs in `npm run lint`, with no rule turned off.
- A rule selects by element only inside rendered Markdown, under a named container.
- Mark approved the one changed screenshot, of the Get started page.
- [docs/adr/0002-styles-live-in-style-sheets-under-names.md](../../../docs/adr/0002-styles-live-in-style-sheets-under-names.md) holds the decisions.

## Confirmation

- No TypeScript file holds a style rule, and no page has a `<style>` block.
- No element has a `style` attribute, except where the question about values from data allows one.
- Controls and content take their look from named styles only.
- Each font is named in one place.
- The small capital label, the code block, the white button and the accent link each have one rule.
- Keyboard focus looks the same on a card, a sidebar link, a button and a product backlog link.
- The two website style sheets share their base rules.
- Each changed screenshot is approved.
