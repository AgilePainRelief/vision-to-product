# The card format

A backlog is a folder of Markdown files. Each file is one backlog item, called a **card**. `po-tools check` holds every card to the rules below, and `po-tools map` draws the cards as a story map.

This is version 1.2 of the format.

## The folder

- The backlog folder holds the cards. The default is `docs/backlog/`.
- Cards can be in subfolders, at any depth. Use a subfolder to keep the cards of a large item together. Every `.md` file in the backlog folder and its subfolders is a card.
- The tools skip folders whose name starts with a dot, such as `.obsidian` and `.trash`.
- A finished card stays where it is. Its `done` property says it is finished.
- The filename is a lowercase slug, for example `self-service-export.md`. The filename has no number, so a change of order never renames a file.
- Each filename is used once in the whole backlog, subfolders included.
- The backlog folder also holds [`story-map.yml`](#story-mapyml).

## story-map.yml

`story-map.yml` lists the columns and rows of the map, in map order. The activities and their user steps are the columns. The slices are the rows. It can also list the statuses a card can have.

An activity can list the user steps inside it. Each step is one column under its activity. An activity with no steps is one column. Leave the steps out of an activity that is months away: the activity is enough until then.

A slice is any cut across the map that you choose. Give each slice whatever name suits you. I name mine "next", "medium term" and "long term". Others name them after releases or goals.

```yaml
activities:
  - Sign up:
      - Create an account
      - Confirm email
  - Pay
slices:
  - first
  - later
statuses:
  - blocked
  - committed
  - waiting
```

- `activities` and `slices` are each a list with at least one value.
- `statuses` is optional. Name the statuses that suit your team. The map lists them in this order and colours each one by its place in the list. Four colours repeat.
- An activity is a name, or a name followed by a colon and a list of its steps. That list has at least one step.
- Each name is plain words, as in [Rules for values](#rules-for-values).
- A list names each value once. Two activities can have a step with the same name.

## Front matter

| Property   | Type   | Values                                               |
| ---------- | ------ | ---------------------------------------------------- |
| `title`    | text   | Free text.                                           |
| `activity` | text   | One of the `activities` in `story-map.yml`.          |
| `step`     | text   | One of the steps of that activity.                   |
| `slice`    | text   | One of the `slices` in `story-map.yml`.              |
| `rank`     | number | Order inside one slice and one activity. Gaps of 10. |
| `status`   | text   | One of the `statuses` in `story-map.yml`. Optional.  |
| `done`     | date   | The day the card was finished, as `YYYY-MM-DD`.      |

- `step` is required when the card's activity has steps, and not allowed when it has none.
- An active card has no `done`. It needs `title`, `activity`, `slice` and `rank`.
- A card with `done` is finished. The map does not show it. It needs only `title` and `activity`. It can keep its `step`, `slice` and `rank`.

No other property is allowed.

## Body sections

Each card has these sections, in this order:

- `## Card`: one or two sentences that say what the item is. It must not be empty.
- `## Conversation`: the decisions made, each under a dated heading.
- `## Confirmation`: the acceptance criteria, or a link to the test that holds them.

## Rank

- `rank` orders the cards inside one cell of the map: one slice and one column. A column is one step, or one activity with no steps.
- Two active cards in the same cell cannot have the same `rank`. A finished card's `rank` does not count.
- To move a card by hand, type a new `rank` between its neighbours, for example `15` between `10` and `20`.
- A drag on the story map takes the whole number halfway between the neighbours. When no whole number is left, every card in that cell gets a new `rank` in gaps of 10.

## Rules for values

These rules keep the cards usable by other tools, such as Obsidian Bases:

- **Flat properties only.** Each property is one value at the top level: no lists, no nested objects.
- **`rank` is a number.** Write `rank: 20`, never `rank: "20"`. A view sorts text `100` before text `20`.
- **Values need no quotes.** A text value is plain words, with no `:`, `#` or quote marks, and it starts with a letter or digit. Obsidian and Prettier write YAML differently, and a value that needs quotes is a value they can disagree on.

## Obsidian

Obsidian can open the backlog folder as part of a vault. If the backlog folder has a `backlog.base` file, `po-tools check` also checks that each Kanban view lists its columns in the same order as `story-map.yml`.
