# The card format

A backlog is a folder of Markdown files. Each file is one backlog item, called a **card**. `po-tools check` holds every card to the rules below, and `po-tools map` draws the cards as a story map.

This is version 1 of the format.

## The folder

- The backlog folder holds the active cards. The default is `docs/backlog/`.
- A finished card moves to `done/` inside the backlog folder.
- The filename is a lowercase slug, for example `self-service-export.md`. The filename has no number, so a change of order never renames a file.
- The backlog folder also holds [`story-map.yml`](#story-mapyml).

## story-map.yml

`story-map.yml` lists the columns and rows of the map, in map order. The activities are the columns. The slices are the rows.

A slice is any cut across the map that you choose. Give each slice whatever name suits you. I name mine "next", "medium term" and "long term". Others name them after releases or goals.

```yaml
activities:
  - Sign up
  - Pay
slices:
  - first
  - later
```

- `activities` and `slices` are each a list with at least one value.
- Each value is plain words, as in [Rules for values](#rules-for-values).
- A list names each value once.

## Front matter

| Property   | Type   | Values                                               |
| ---------- | ------ | ---------------------------------------------------- |
| `title`    | text   | Free text.                                           |
| `activity` | text   | One of the `activities` in `story-map.yml`.          |
| `slice`    | text   | One of the `slices` in `story-map.yml`.              |
| `rank`     | number | Order inside one slice and one activity. Gaps of 10. |
| `status`   | text   | `raw`, `refined` or `ready`.                         |

A card in `done/` has `title`, `activity` and `status` only. It drops `slice` and `rank`.

No other property is allowed.

## Body sections

Each card has these sections, in this order:

- `## Card`: one or two sentences that say what the item is. It must not be empty.
- `## Conversation`: the decisions made, each under a dated heading.
- `## Confirmation`: the acceptance criteria, or a link to the test that holds them.

The status follows the body:

- `raw` has text under Card only.
- `refined` has text under Conversation.
- `ready` has text under Confirmation.

## Rank

- `rank` orders the cards inside one cell of the map: one slice and one activity.
- Two active cards in the same cell cannot have the same `rank`.
- To move a card by hand, type a new `rank` between its neighbours, for example `15` between `10` and `20`.
- A drag on the story map takes the whole number halfway between the neighbours. When no whole number is left, every card in that cell gets a new `rank` in gaps of 10.

## Rules for values

These rules keep the cards usable by other tools, such as Obsidian Bases:

- **Flat properties only.** Each property is one value at the top level: no lists, no nested objects.
- **`rank` is a number.** Write `rank: 20`, never `rank: "20"`. A view sorts text `100` before text `20`.
- **Values need no quotes.** A text value is plain words, with no `:`, `#` or quote marks, and it starts with a letter or digit. Obsidian and Prettier write YAML differently, and a value that needs quotes is a value they can disagree on.

## Obsidian

Obsidian can open the backlog folder as part of a vault. If the backlog folder has a `backlog.base` file, `po-tools check` also checks that each Kanban view lists its columns in the same order as `story-map.yml`.
