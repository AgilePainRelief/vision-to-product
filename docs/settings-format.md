# The settings format

`product.yml` holds the settings for every map: the colours, the card types, the statuses, the slices of the story map and the horizons of the engineering map. `vision-to-product check` holds it to the rules below.

This is version 0.1 of the format.

## The file

- The file sits at the top of the [product folder](card-format.md#the-product-folder), next to the backlog folder: `product/product.yml`.
- It has up to five sections: `colours`, `types`, `statuses`, `story map` and `engineering map`. No other section is allowed.
- Only `story map` is required. For a section you leave out, the tools use the [stock settings](#stock-settings).

```yaml
colours:
  - pink: "#f9c6d3"
types:
  - story: blue
  - defect: red
  - spike: pink
statuses:
  - blocked
  - committed: dark blue
  - waiting
story map:
  slices:
    - first: Take a payment by card
    - later
engineering map:
  horizons:
    - now: Payments safe to change
    - later
```

## colours

`colours` names the colours that types and statuses use.

- Each entry is a name, a colon, and a colour code in quotes, as in `- pink: "#f9c6d3"`. YAML needs the quotes: without them, `#` starts a comment.
- A colour code is `#` and three or six hexadecimal digits.
- Your colours add to the stock colours. A colour with the name of a stock colour replaces it.

## types

`types` gives each card type its colour, and adds types to the map.

- Each entry is a type, a colon, and the name of a colour, as in `- spike: pink`.
- `activity`, `step`, `story`, `component` and `improvement` are built in. List one only to change its colour. A built-in type you leave out keeps its stock colour. `component` and `improvement` belong to the [engineering folder](card-format.md#the-engineering-folder).
- Any other type is an extra type. An extra type acts like a story: it sits in a cell of the map. [The card format](card-format.md#types) says more.
- Your types replace the stock types. To keep `defect`, list it.

## statuses

`statuses` names the statuses a card can have. The section is optional.

- Name the statuses that suit your team. The map lists them in this order and colours each status label by its place in the list. Four label colours repeat.
- A status can have a colour, written after its name and a colon, as in `- committed: dark blue`. The map paints each story with that status in that colour. A card of an extra type keeps the colour of its type. A colour is optional.

## story map

`story map` holds the settings of the story map. It has one entry, `slices`.

`slices` lists the slices, the rows of the map, in map order. A slice is any cut across the map that you choose. Give each slice whatever name suits you. I name mine "next", "medium term" and "long term". Others name them after releases or goals.

- `slices` is a list. It can be empty: write `slices:` with nothing under it. A map with no slices yet shows each story in the "No slice" row.

  ```yaml
  story map:
    slices:
  ```

- A slice can have a goal, written after its name and a colon, as in `- first: Take a payment by card`. The map shows the goal beside the slice name, on one line across the map. A goal too long for the map ends in "…"; point at it to read all of it. A goal is optional.

## engineering map

`engineering map` holds the settings of the engineering map. It has one entry, `horizons`. The section is optional.

`horizons` lists the horizons, the rows of the engineering map, in map order. A horizon is when the team plans to make an improvement, such as "now", "next" and "later". Horizons are not slices: a slice has a goal for the user, and an improvement does not serve it.

- `horizons` is a list. It can be empty. A map with no horizons yet shows each improvement in the "No horizon" row.
- A horizon can have a goal, as a slice can, as in `- now: Payments safe to change`. The map shows it the same way.

## Rules for values

- Each name is plain words, as in the card format's [Rules for values](card-format.md#rules-for-values).
- A goal is any text. It can use Markdown for `**bold**`, `*italics*` and `` `code` ``. The map shows a link, an image or HTML in a goal as plain text.
- Quote a goal that has a `:` or `#` in it, or that starts with `*` or `` ` ``, as in `- first: "**Take** a payment"`. Without the quotes, the file is not valid YAML.
- Each list entry is a name, or a name and one value.
- A list names each value once.

## Stock settings

The tools come with these settings. The colours match the story map in the "Oversized Product Backlog" blog post. A `defect` is something in the product that does not work as it should.

```yaml
colours:
  - green: "#a9ed92"
  - teal: "#86e6d9"
  - blue: "#9edcfa"
  - dark blue: "#4aa8e8"
  - yellow: "#fde68a"
  - orange: "#fdba74"
  - purple: "#d8c4f5"
  - grey: "#d9d9d9"
  - red: "#f28b82"
types:
  - activity: green
  - step: teal
  - story: blue
  - component: orange
  - improvement: yellow
  - defect: red
```
