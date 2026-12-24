# Styles live in style sheets, under names

Every style rule of the tool pages is in a style sheet in `src/styles/`. A rule selects an element by a class name that says what the element is, such as `button`, `small-label` or `note`. No TypeScript file, Svelte component or HTML page holds a style rule. On 2026-12-23 we moved every rule out of the code that draws the pages.

Before this, the rules were text inside TypeScript files, and each page carried them in a `<style>` block. A style checker cannot read a rule inside a string, so a typo failed only on screen. Many rules picked an element by its place, such as `dialog.card h2`. A change to the HTML then changed the look without a change to any rule. The same look was also written many times, with small differences.

## The decisions

- **Values from data go on the element as a value.** A card's colour comes from `product.yml`, the number of columns from the map, and the place of the drop hint from the pointer. The element sets a value in its `style` attribute, such as `--card-colour` or `--columns`, and a named rule uses it. A `style` attribute holds nothing else.
- **Rendered Markdown is the one exception to names.** The Markdown of a user cannot carry class names. A rule may select by element inside a named container: `.markdown`, `.diagram`, `.goal` and `.vision-statement`. The website sheets also select by element, because the Get started page is rendered Markdown.
- **Every tool page links one sheet.** `tools.css` imports the others, so a page that shows one tool can show another without a new sheet. The map server sends `src/styles/` at `/styles/`. The demo, the published pages and the web app import the same sheets through Vite. The desktop dashboard runs the map server, so it needs nothing more.
- **A shared look has one rule.** The fonts are values in `values.css`. The button, the accent link, the small label, small muted text, code, the blank-page message and keyboard focus each have one rule in `page.css`. One `:focus-visible` rule gives every control the same outline.
- **Stylelint checks the sheets** in `npm run lint`, with `stylelint-config-standard` and no rule turned off. `test/styles.test.ts` fails when a source file holds a style rule.

## Considered Options

- One named rule for each colour in the settings, written by the page. The page would again write style rules, and a colour could not change without a new rule.
- A `<style>` block that the server fills from the sheets. A page would stay one file, and the browser could not keep the sheet between pages.
- A sheet for each page, linked only by that page. The pages that run in the browser alone change tool without a new page load, so they need every sheet.

## Consequences

- A tool page needs a second request, for its style sheet. A page saved as one HTML file has no styles.
- A new control needs a class name. An element with no class gets the browser's own look.
- Stylelint's order rule found a fault that no test showed: a dismissed tooltip came back on hover.
