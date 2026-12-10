# The card format

A backlog is a folder of Markdown files. Each file is one backlog item, called a **card**. `vision-to-product check` holds every card to the rules below, and `vision-to-product map` draws the cards as a story map.

This is version 1.1 of the format. It builds on the card format of Mario Melo's [pbl-skills](https://github.com/mariomelo/pbl-skills), taken as version 1.0.

## The folder

- The backlog folder holds the cards. The default is `docs/backlog/`.
- Cards can be in subfolders, at any depth. Use a subfolder to keep the cards of a large item together. Every `.md` file in the backlog folder and its subfolders is a card.
- The tools skip folders whose name starts with a dot, such as `.obsidian` and `.trash`.
- The `done` property says a card is finished. The folder does not. A finished card can move into a folder named `done`, such as `done/` or `payments/done/`, to keep it out of the way.
- The filename is a lowercase slug, for example `self-service-export.md`. The filename has no number, so a change of order never renames a file.
- Each filename is used once in the whole backlog, subfolders included. Other cards name a card by its filename without `.md`.
- The backlog folder also holds [`story-map.yml`](#story-mapyml).
- A rejected card moves out of the backlog folder, to `docs/rejected/`. Its Conversation says why it was rejected, and its `rejected` property gives the date. The tools do not read that folder.

## Types

Every item on the story map is a card. Every card has a `type` property that says what the item is:

- **`activity`**: something the user does, in the top row of the map.
- **`step`**: one user step inside an activity, in the second row.
- **`story`**: an item of work under a step, or under an activity with no steps.
- **`defect`**: something in the product that does not work as it should. A defect sits where a story can sit. The map shows it in red.

The activities and steps are the columns of the map. An activity with no steps is one column. Leave the steps out of an activity that is months away: the activity is enough until then.

## story-map.yml

`story-map.yml` lists the slices, the rows of the map, in map order. It can also list the statuses a card can have, give a slice a goal, and give a status a colour.

A slice is any cut across the map that you choose. Give each slice whatever name suits you. I name mine "next", "medium term" and "long term". Others name them after releases or goals.

```yaml
slices:
  - first: Take a payment by card
  - later
statuses:
  - blocked
  - committed: dark blue
  - waiting
```

- `slices` is a list with at least one value.
- `statuses` is optional. Name the statuses that suit your team. The map lists them in this order and colours each status label by its place in the list. Four colours repeat.
- A slice can have a goal, written after its name and a colon, as in `- first: Take a payment by card`. The map shows the goal under the slice name. A goal is optional.
- A status can have a colour, written after its name and a colon, as in `- committed: dark blue`. The map paints each story with that status in that colour. A defect stays red. The colours are `blue`, `dark blue`, `yellow`, `orange`, `purple` and `grey`. A colour is optional: a story whose status has none stays blue.
- Each name is plain words, as in [Rules for values](#rules-for-values). A goal is any text. Quote a goal that has a `:` or `#` in it.
- A list names each value once.

## Front matter

| Property | Type   | Values                                                          |
| -------- | ------ | --------------------------------------------------------------- |
| `title`  | text   | Free text.                                                      |
| `type`   | text   | `activity`, `step`, `story` or `defect`.                        |
| `parent` | link   | A link to the card one layer up, as `"[[filename]]"`, no `.md`. |
| `slice`  | text   | One of the `slices` in `story-map.yml`. Optional.               |
| `rank`   | number | Order among the card's siblings. Gaps of 10.                    |
| `status` | text   | One of the `statuses` in `story-map.yml`. Optional.             |
| `done`   | date   | The day the card was finished, as `YYYY-MM-DD`.                 |

- An activity has no `parent` and no `slice`.
- A step's `parent` is an activity. A step has no `slice`.
- A story's or defect's `parent` is a step, or an activity with no steps. A story or defect with no `slice` is in the "No slice" row at the bottom of the map.
- Every card needs `title` and `type`.
- An active card has no `done`. It also needs `rank`, and a `parent` unless it is an activity.
- A card with `done` is finished. The map does not show it. It needs only `title` and `type`. It can keep its other properties.
- A finished card cannot have active children. Finish them or move them first.

No other property is allowed.

## Body sections

Each card has these sections, in this order:

- `## Card`: one or two sentences that say what the item is. It must not be empty.
- `## Conversation`: the decisions made, each under a dated heading.
- `## Confirmation`: the acceptance criteria, or a link to the test that holds them.

## Rank

- `rank` orders a card among its siblings. Activities are ordered among all activities. Steps are ordered among the steps of their activity. Stories and defects are ordered together inside one cell of the map: one parent and one slice.
- Two active siblings cannot have the same `rank`. A finished card's `rank` does not count.
- To move a card by hand, type a new `rank` between its neighbours, for example `15` between `10` and `20`.
- A drag on the story map takes the whole number halfway between the neighbours. When no whole number is left, every sibling gets a new `rank` in gaps of 10.

## Moving to another layer

A drag onto another row of the map changes a card's `type`, `parent` and `slice`, and nothing else in it. Its Conversation and Confirmation stay.

- A story can become a step or an activity.
- A step can become an activity. A step with no stories can become a story.
- An activity with no steps can become a step of another activity.
- A defect moves only from cell to cell, and stays a defect. A drag never makes a card a defect.
- The map refuses a move that would leave another card invalid: an activity with steps cannot become a step, and a card with children cannot become a story.
- When a card becomes the first step of an activity that has stories or defects, the map creates a step titled "New step" and moves them into it.

## Rules for values

These rules keep the cards usable by other tools, such as Obsidian Bases:

- **Flat properties only.** Each property is one value at the top level: no lists, no nested objects.
- **`rank` is a number.** Write `rank: 20`, never `rank: "20"`. A view sorts text `100` before text `20`.
- **Values need no quotes.** A text value is plain words, with no `:`, `#` or quote marks, and it starts with a letter or digit. Obsidian and Prettier write YAML differently, and a value that needs quotes is a value they can disagree on.
- **A link is the one exception.** A link to another card is written the way Obsidian writes it: the filename without `.md`, in double square brackets, in double quotes. For example `parent: "[[sign-up]]"`. YAML needs the quotes. `vision-to-product` writes double quotes, as Obsidian does. Set Prettier's `singleQuote` to `false` for Markdown files, or it changes them to single quotes. `vision-to-product check` accepts both.
