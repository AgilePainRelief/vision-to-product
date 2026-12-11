# Vision to Product

<img src="docs/snapshots/text-to-picture.png" align="right" width="33%" alt="A long product backlog of blurred text, with arrows to a vision board and a story map">

**Know which feature to build next, and why.**

One picture for you, your team and your GenAI agent.

A customer request is a pain point, not a useful feature. See where it fits before you build anything.

**Is your team using GenAI to build the product? Make sure they're building the product you expect.**

Vision to Product is a free, open-source suite of product tools, kept as Markdown files in your project, with no account. Today it has a vision board and a story map. More tools are coming, such as a Lean Canvas and an Opportunity Solution Tree. They will show where to experiment, and where you build too much or too little.

I'm building a personal expense management app. I was getting lost in the details. I had a vision and it was only stored in my head. My product backlog was a text file with over 100 lines of work. Vision to Product was born from this problem.

It works for the solo builder, for a small team, and for a Product Owner whose team builds with GenAI. You can use it with GenAI or without. Everybody benefits from having a vision and a strategy. If you're using GenAI, you also need a way to see the work. The LLM works on whatever text it thinks matters most, or on the next item in your product backlog, even when you don't understand that item well. GenAI tools can generate a wall of text in seconds. Understanding it can cost hours.

I have over 20 years experience coaching teams, yet with the help of Claude I still fell into the trap. The first questions I ask any new team I work with: "Can you show me or describe your product vision?", "What about your strategy?". I coach this for a living.

Vision to Product is how I'm getting out of the trap. It shows the whole product as one picture: the vision, the strategy and the next piece of work. You see what you are building next, and why, without reading a wall of text. When team members and stakeholders join you, they see the same picture. The picture comes from plain text files, kept next to your product's code.

**Use it for your product:**

- **[Get started](https://visiontoproduct.ca/get-started/)**: make a product folder, get the skills for your GenAI agent, and make your first vision in about 10 minutes. The first version of your product strategy follows within an hour.
- **[Open your product folder](https://visiontoproduct.ca/app/)**: when you have a vision or a story map, see it and change it in Chrome, Edge or another browser built on Chromium, with nothing to install.

**See it on this product.** We build Vision to Product with Vision to Product. See both the [vision](https://visiontoproduct.ca/vision/) and the [strategy](https://visiontoproduct.ca/map/) for this product: our vision board and product box, and our story map of what we build next and what comes later. The vision and the strategy are drawn from the files in [product/vision](product/vision) and [product/backlog](product/backlog), and they update each time the plan changes.

**Try it first:** the [demo](https://visiontoproduct.ca/demo/) lets you drag the cards of an example backlog, with nothing to install.

## Product vision

[![A snapshot of the Vision to Product vision board: vision, target group, needs, product and business goals](docs/snapshots/vision-board.png)](https://visiontoproduct.ca/vision/)

This picture is a snapshot and can be out of date. See the [current vision board and product box](https://visiontoproduct.ca/vision/). The board follows Roman Pichler's [Product Vision Board](https://www.romanpichler.com/blog/the-product-vision-board/). The product box comes from Luke Hohmann's [Innovation Games](https://www.innovationgames.com/resources/innovation-games-book/).

Revisit the vision as a team whenever a team member joins. Update it at least every six months.

## Strategy: the story map

[![A snapshot of the Vision to Product story map: activities and steps across the top, the Next and Later slices down the side](docs/snapshots/story-map.png)](https://visiontoproduct.ca/map/)

The story map is the strategy: how the product gets from where it is today to the vision. It shows the whole product on one page. Activities run across the top: what people do with the product. Slices run down the side: what we build next, and what can wait. Drag a card to move it, or open it and choose **Edit** to change its text. The card's file changes to match. **Undo**, or ⌘Z or Ctrl+Z, puts it back. [The story map](docs/story-map.md) says what a drag or an edit changes. Story mapping comes from [Jeff Patton](https://www.jpattonassociates.com/the-new-backlog/).

Keep a story map small. A map with 100 or more cards is too large to read. Put less detail further out: the next few Sprints need cards, and later work needs only activities and steps.

Review the story map at least several times a week, for example in Product Backlog refinement and in Sprint Planning.

This picture is a snapshot and can be out of date. The [current story map](https://visiontoproduct.ca/map/) is our roadmap.

<details open>
<summary><h2>Principles</h2></summary>

We build Vision to Product:

- **For solo builders and small teams**, so you know which feature to build next, and the text an LLM writes does not bury you.
- **For Product Owners**, so you stay close to a team that builds with GenAI, and your skills stay relevant. Product development is turning into spray and pray: spray features everywhere, and pray that someone uses them.
- **For everyone**, because we see more and more products released that are complicated, messy and hard to use.

These principles say how. They apply whether or not you use GenAI. Several build on the [Manifesto for Agile Software Development](https://agilemanifesto.org/).

### Working together

- **Promote human collaboration.** The tools get team members to talk to one another. People who talk get better ideas than people who work alone.
- **Everyone sees the same picture.** Stakeholders, Product Owners and the people who build the product look at one picture, together and often. It shows the vision, the strategy and what we build next.
- **The team decides how it works.** The tools do not impose a process. The best designs come from teams that organize themselves.
- **Keep a pace you can sustain.** Teams that rush make mistakes and burn out. Work at a pace you can keep for years.
- **Inspect and adapt.** At regular times, the team looks back at how it works and improves it.

### Building the product

- **Understand the value before you build.** Spray and pray leaves the people who come after with a pile of work that nobody understands. Before work starts, you know who it helps and why it matters. Knowing what comes next makes it harder to fall down a rabbit hole.
- **Keep the strategy focused on the near term.** Plans change, so put detail only on what comes next. A new idea goes in a later slice, where it can wait.
- **Care about quality.** Good design makes the next change easier. Poor quality slows every change after it.

### The tools

- **A picture is better than text alone.** People struggle to read large volumes of text. A picture uses fewer words and shows how they connect.
- **The app owns nothing.** Everything you write is a plain text file. If you stop using Vision to Product, you keep all your work. This follows Steph Ango's [File over app](https://stephango.com/file-over-app).
- **Keep the backlog in Git, with the code.** The vision, the backlog and the personas live in the same repository as the code. You see what changed, who changed it and when.

### GenAI principles

You do not need GenAI to use Vision to Product. These principles apply when you do use it.

- **GenAI works better with context.** An LLM does not know why you build your product. The vision, the backlog and the personas tell it, in the same version that people read.
- **Understand the work before GenAI starts it.** An LLM works on the next item, whether or not you understand it. The story map shows what comes next, so you can check it first.
- **GenAI helps us reframe. Code draws the pictures.** We ask GenAI to help us see a problem in a new way, not to draw pictures. Code draws each picture from the files, the same way every time and at less cost.

</details>

## Try it

The [online demo](https://visiontoproduct.ca/demo/) shows an example backlog for a small recipe app, with nothing to install. Drag a card to move it, or open a card and choose **Edit**. Your changes stay in that browser tab. They go away when you close the tab or select **Reset**.

## Open your product folder

The live website opens the product folder on your computer and changes its files in place. You install nothing. If you have no vision or story map yet, [Get started](https://visiontoproduct.ca/get-started/) shows how to make them.

> **On the live website, use a desktop browser built on Chromium, such as Google Chrome, Microsoft Edge or Opera.** Only these browsers let a website open a folder on your computer. Safari and Firefox do not. Brave turns this off: to turn it on, open `brave://flags/#file-system-access-api`, select **Enabled**, and relaunch Brave. When you run Vision to Product on your own computer, any browser works. [Use](#use) says how.

1. Open [visiontoproduct.ca/app](https://visiontoproduct.ca/app/).
2. Select **Open project folder**, then select your project folder. The page opens the product folder inside it: the folder named `product`, or a folder of any name that holds `backlog`, `vision` or `product.yml`. You can also select the product folder itself. For a new product, select any folder. The page offers to make a `product` folder. It also opens the product folder as soon as it appears, whoever makes it.
3. Allow the browser to view and save changes to the folder.

Drag or edit a card, and its file changes. The page lists each card or vision file that breaks the format. When an editor or a GenAI agent changes a file, the page updates within a few seconds. The browser remembers the folder, and asks again for permission when it needs to. Your files stay on your computer.

## Install

For developers and GenAI agents: the same tools run from the command line. Nothing else to install: `npx` downloads the tools the first time you run them.

To keep the version fixed for everyone on your project, add the tools to it:

```bash
npm install --save-dev vision-to-product
```

## Use

Put your files in a `product` folder at the top of your project: the cards in `product/backlog/`, and the settings in `product/product.yml`. [The product folder](docs/card-format.md#the-product-folder) lists what else goes there. Cards can be in subfolders, for example to keep the cards of a large item together. [The card format](docs/card-format.md) says what goes in each card. [The settings format](docs/settings-format.md) says what goes in `product.yml`: the slices, the statuses, and the colour of each card type.

Each card has the three sections of Ron Jeffries' [Card, Conversation, Confirmation](https://ronjeffries.com/xprog/articles/expcardconversationconfirmation/). You list the statuses your team uses, such as `blocked`, `committed` and `waiting`.

Run each command from your project's folder. The tools read the `product` folder unless you name another one with `--dir`.

```bash
npx vision-to-product check
```

`check` tells you when a card, the settings or a vision file breaks [the card format](docs/card-format.md), [the settings format](docs/settings-format.md) or [the vision format](docs/vision-format.md). It exits with an error, so it can run in a quality gate.

```bash
npx vision-to-product map
```

Once the tools are installed in your project, `v2p` is a short name for the same command, for example `npx v2p check`.

The map opens at `http://127.0.0.1:5180`. Select **Vision board** or **Product box** in the sidebar to see them. Each page updates when a file changes. Stop it with Ctrl-C.

Options:

- `--dir <folder>` reads that product folder: the folder that holds `backlog`, `vision` and `product.yml`.
- `--port <number>` serves the map on another port. The default is `5180`.

## Skills

A skill is a file of instructions that teaches your GenAI agent to do one job. The `skills/` folder holds the skills that work with these tools:

- [`vision-board`](skills/vision-board/SKILL.md) helps a Product Owner take a group through the Product Vision Board, one box at a time, and writes the result to `product/vision/board.md`.
- [`story-map`](skills/story-map/SKILL.md) helps a Product Owner take a group through building a story map, one question at a time, and writes the result as card files.

[Get started](https://visiontoproduct.ca/get-started/#2-get-the-skills) shows how to get them for Claude Code, Claude Cowork, Codex, Cursor and other agents, or to copy and paste them.

When you update the tools, update the skills too:

- **Claude Code plugin:** run `claude plugin update vision-to-product@agile-pain-relief-skills`, or turn on auto-update for the Agile Pain Relief marketplace in `/plugin`, under **Marketplaces**.
- **Skills CLI:** if you installed the skills with `npx skills add AgilePainRelief/vision-to-product`, run `npx skills update`.
- **Copy and paste:** copy the skill file again.

## Roadmap

The roadmap is the [story map](https://visiontoproduct.ca/map/) of this product. `npm run map` serves it on your own computer.

## Develop

```bash
git clone https://github.com/AgilePainRelief/vision-to-product.git
cd vision-to-product
npm install
npm run verify
```

In a copy of this repository, `npm run map -- --dir examples` serves the example backlog. To undo your changes, run `git checkout examples`.

`verify` runs the type check, ESLint, Prettier, the tests, the build, the demo build and `vision-to-product check` on this repository's own backlog. Each fails on a warning.

`npm run demo` serves the online demo locally. `npm run preview` builds the whole site and serves it as GitHub Pages does, at `http://localhost:4173`. A push to `main` publishes the demo, the product vision and the story map to GitHub Pages.

## License

[Apache-2.0](LICENSE). A copy or a changed version must keep the [NOTICE](NOTICE) file.
