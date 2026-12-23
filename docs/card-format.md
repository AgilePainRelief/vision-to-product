# The card format

A backlog is a folder of Markdown files. Each file is one backlog item, called a **card**. `vision-to-product check` holds every card to the rules below, and `vision-to-product map` draws the cards as a story map.

This is version 1.1 of the format. It builds on the card format of Mario Melo's [pbl-skills](https://github.com/mariomelo/pbl-skills), taken as version 1.0.

## The product folder

The product folder holds every file that Vision to Product reads. The default is `product/`, at the top of your project. To use another folder, name it with `--dir`, or select it in the web app. The web app also finds a product folder of any name inside the folder you select. The product folder holds:

- `backlog/`: the cards.
- `engineering/`: the cards of the engineering map, as in [the engineering folder](#the-engineering-folder). It is optional.
- `vision/`: the vision files, as in [the vision format](vision-format.md).
- `diagrams/`: any other diagrams that belong to the product, as in [the diagrams folder](#the-diagrams-folder). It is optional.
- `rejected/`: the rejected cards.
- `product.yml`: the settings, as in [the settings format](settings-format.md). It lists the slices, the horizons, the statuses and any extra types.

## The backlog folder

- The backlog folder holds the cards. It is `backlog/`, in the product folder.
- Cards can be in subfolders, at any depth. Use a subfolder to keep the cards of a large item together. Every `.md` file in the backlog folder and its subfolders is a card.
- The tools skip folders whose name starts with a dot, such as `.obsidian` and `.trash`.
- The `done` property says a card is finished. The folder does not. A finished card can move into a folder named `done`, such as `done/` or `payments/done/`, to keep it out of the way.
- The filename is a lowercase slug, for example `self-service-export.md`. The filename has no number, so a change of order never renames a file.
- Each filename is used once in the whole backlog, subfolders included, and in the engineering folder. Other cards name a card by its filename without `.md`.
- A rejected card moves out of the backlog folder, to `rejected/` in the product folder. Its Conversation says why it was rejected, and its `rejected` property gives the date. The tools do not read that folder.

## Types

Every item on the story map is a card. Every card has a `type` property that says what the item is. Three types are built in:

- **`activity`**: something the user does, in the top row of the map.
- **`step`**: one user step inside an activity, in the second row.
- **`story`**: an item of work under a step, or under an activity with no steps.

The activities and steps are the columns of the map. An activity with no steps is one column. Leave the steps out of an activity that is months away: the activity is enough until then.

`product.yml` can add **extra types**. An extra type acts like a story: it sits where a story can sit, and it follows the rules for a story below. The stock settings add `defect`, for something in the product that does not work as it should. The map shows each type in the colour `product.yml` gives it.

## Front matter

| Property   | Type   | Values                                                          |
| ---------- | ------ | --------------------------------------------------------------- |
| `title`    | text   | Free text.                                                      |
| `type`     | text   | `activity`, `step`, `story`, or an extra type.                  |
| `parent`   | link   | A link to the card one layer up, as `"[[filename]]"`, no `.md`. |
| `slice`    | text   | One of the slices in `product.yml`. Optional.                   |
| `rank`     | number | Order among the card's siblings, or in its slice. Gaps of 10.   |
| `status`   | text   | One of the statuses in `product.yml`. Optional.                 |
| `due_date` | date   | The day the card is needed, as `YYYY-MM-DD`. Optional.          |
| `done`     | date   | The day the card was finished, as `YYYY-MM-DD`.                 |

- An activity has no `parent` and no `slice`.
- A step's `parent` is an activity. A step has no `slice`.
- A story's `parent` is a step, or an activity with no steps. A story with no `slice` is in the "No slice" row at the bottom of the map.
- Every card needs `title` and `type`.
- An active card has no `done`. It also needs `rank`, and a `parent` unless it is an activity.
- Any card can have a `due_date`. It has the same name and format as in [Backlog.md](https://github.com/MrLesk/Backlog.md). The map shows it above the status, and says "Past due" after that day. It does not change the order of the cards.
- A card with `done` is finished. The map does not show it. It needs only `title` and `type`. It can keep its other properties.
- A finished card cannot have active children. Finish them or move them first.

No other property is allowed.

## Body sections

Each card has these sections, in this order:

- `## Card`: one or two sentences that say what the item is. It must not be empty.
- `## Conversation`: the decisions made, each under a dated heading.
- `## Confirmation`: the acceptance criteria, or a link to the test that holds them.

## Rank

- Activities are ordered among all activities. Steps are ordered among the steps of their activity.
- Stories and cards of extra types are ordered together across their whole slice. The product backlog shows that order. Each cell of the map, one parent and one slice, shows its own cards in the same order. Cards with no slice are ordered together too.
- Two active activities, two steps of one activity, or two cards in one cell cannot have the same `rank`. A finished card's `rank` does not count.
- Two cards in one slice but in different columns can have the same `rank`. The one further left on the map comes first.
- To move a card by hand, type a new `rank` between its neighbours, for example `15` between `10` and `20`.

## The engineering folder

The engineering folder holds the cards of the engineering map: the parts of the product, and the engineering improvements each part needs. It is `engineering/`, in the product folder. It keeps technical debt out of the product backlog. The story map does not read it.

- The rules of the backlog folder hold here too: subfolders, folders whose name starts with a dot, `done`, filenames, body sections, rank and rules for values.
- Two types are built in, and no other type is allowed here:
  - **`component`**: a part of the product, such as the command line or the web app. Each component is a column of the engineering map.
  - **`improvement`**: an engineering improvement to one component, such as a refactoring, a test or a tool. It sits in a cell of the engineering map.
- `component` and `improvement` are not allowed in the backlog folder.

| Property   | Type   | Values                                                              |
| ---------- | ------ | ------------------------------------------------------------------- |
| `title`    | text   | Free text.                                                          |
| `type`     | text   | `component` or `improvement`.                                       |
| `parent`   | link   | An improvement's component, as `"[[filename]]"`.                    |
| `horizon`  | text   | One of the horizons in `product.yml`. Optional.                     |
| `rank`     | number | Order among the card's siblings. Gaps of 10.                        |
| `status`   | text   | One of the statuses in `product.yml`. Optional.                     |
| `due_date` | date   | The day the card is needed, as `YYYY-MM-DD`. Optional.              |
| `story`    | link   | A story in the backlog folder that the improvement helps. Optional. |
| `done`     | date   | The day the card was finished, as `YYYY-MM-DD`.                     |

- A component has no `parent`, no `horizon` and no `story`.
- An improvement's `parent` is a component. An improvement with no `horizon` is in the "No horizon" row at the bottom of the map.
- `story` links to a story, or to a card of an extra type, in the backlog folder. The link shows on both maps. It does not choose the row.
- Components are ordered among all components. Improvements are ordered inside one cell of the map: one component and one horizon.
- An active component needs `rank`. An active improvement needs `parent` and `rank`.
- `slice` is not allowed here. `horizon` and `story` are not allowed in the backlog folder.

## The diagrams folder

The diagrams folder holds the diagrams you choose to keep with the product, such as a strategy, a causal loop diagram or an Opportunity Solution Tree. It is `diagrams/`, in the product folder. The Diagrams page lists the files and shows the one you select. You edit the files in your own tools.

- A diagram is a Markdown file (`.md`), a Mermaid file (`.mmd`) or an image (`.svg` or `.png`). The page leaves out every other file.
- A Markdown file holds text and [Mermaid](https://mermaid.js.org/) diagrams. Put each Mermaid diagram in a code block that starts with ` ```mermaid `. One file can hold more than one. A Mermaid file holds the code of one diagram and nothing else. A diagram that sets no theme of its own uses the theme `redux-color` with the look `neo`.
- Files can be in subfolders, at any depth. The page leaves out files and folders whose name starts with a dot.
- These files are not cards. `vision-to-product check` holds them to no rules.

## Rules for values

These rules keep the cards usable by other tools, such as Obsidian Bases:

- **Flat properties only.** Each property is one value at the top level: no lists, no nested objects.
- **`rank` is a number.** Write `rank: 20`, never `rank: "20"`. A view sorts text `100` before text `20`.
- **Values need no quotes.** A text value is plain words, with no `:`, `#` or quote marks, and it starts with a letter or digit. Obsidian and Prettier write YAML differently, and a value that needs quotes is a value they can disagree on.
- **A link is the one exception.** A link to another card is written the way Obsidian writes it: the filename without `.md`, in double square brackets, in double quotes. For example `parent: "[[sign-up]]"`. YAML needs the quotes. `vision-to-product` writes double quotes, as Obsidian does. Set Prettier's `singleQuote` to `false` for Markdown files, or it changes them to single quotes. `vision-to-product check` accepts both.
