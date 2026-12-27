# Vision to Product

**Building is cheap now. Building the wrong thing is still expensive.**

GenAI builds whatever you ask. That's the problem. Products are turning into a pile of features. Decades of product management have taught us that we don't need all the features. We need to solve customer problems.

Vision to Product puts your vision on a board and your strategy on a map, from plain text files in your project. Mental models for the humans. Context for GenAI.

**[Website](https://visiontoproduct.ca/)** · **[Get started](https://visiontoproduct.ca/get-started/)** · **[Try the demo](https://visiontoproduct.ca/demo/)** · **[Open your product folder](https://visiontoproduct.ca/app/)** · **[Get help](https://github.com/AgilePainRelief/vision-to-product/issues/new/choose)**

[![A snapshot of the Vision to Product story map: activities and steps across the top, the Next and Later slices down the side](docs/snapshots/story-map.png)](https://visiontoproduct.ca/map/)

Free, open-source software under Apache-2.0. No account. I build Vision to Product with Vision to Product, and the picture shows its story map. The picture is a snapshot. See the current [vision](https://visiontoproduct.ca/vision/) and [story map](https://visiontoproduct.ca/map/), and [why I built it](https://visiontoproduct.ca/#why).

## Who it's for

- **I build with GenAI, alone or in a small team.** Lost in your own backlog? I was. Long text files are GenAI's natural language, not ours. A story map shows the whole product on one page.
- **My team builds with GenAI, and I'm the Product Owner.** More features, faster, isn't winning. GenAI can't tell your team which backlog items are worth building. Put the vision and strategy where the team and its agents work.

## What it does

- **Vision board**: reminds team members, and the agent, why the product is being built and what problem it solves. It puts the target group, their needs, the product and the business goals on one page, following Roman Pichler's Product Vision Board.
- **Product box**: the box your group drew to sell the product, shown next to the vision board. A good box shows the customer's problem, and what they gain.
- **Story map**: see the whole product before you build a part of it. When a stakeholder asks for a feature, you can show where it fits. Or that it doesn't. Drag a card to move it, or open it to edit its text, status and due date.
- **Product backlog**: prefer a list? See the same stories in one ordered list, slice by slice. Drag a story to change what comes next. [The product backlog](docs/product-backlog.md) says what a drag changes.
- **Engineering map**: keep technical debt out of the product backlog, and still see it. The parts of the product run across the top, and when to improve each one runs down the side. A story that an improvement helps shows a wrench and a count on the story map. Open the story to go to each improvement.
- **Diagrams**: keep any other diagram beside the vision and the map, such as a strategy or a causal loop diagram. Add a Markdown file with [Mermaid](https://mermaid.js.org/), a Mermaid file (`.mmd`), or an SVG or PNG image, to `product/diagrams/`.
- **Versioned with your code**: the vision, the story map and every card are plain text files in your project. They're versioned in Git, along with the product you're building, so you can see what changed, who changed it and when.
- **Skills for your GenAI agent**: new to product work? The vision-board and story-map skills help you start asking the right questions, one at a time, and write the answers to the files. They work with Claude Code, Claude Cowork, Codex, Cursor and other agents.
- **No install required**: open your product folder in Chrome or Edge at [visiontoproduct.ca/app](https://visiontoproduct.ca/app/). Or install the tools, and run the map on your own computer.
- **Undo**: moved or changed a card by mistake? **Undo**, ⌘Z or Ctrl+Z puts it back.
- **A check for your build**: `vision-to-product check` fails when a card or a vision file breaks the format. Add it to your build or CI, so a broken file is caught before it's merged.

## Product vision

[![A snapshot of the Vision to Product vision board: vision, target group, needs, product and business goals](docs/snapshots/vision-board.png)](https://visiontoproduct.ca/vision/)

This picture is a snapshot and can be out of date. See the [current vision board and product box](https://visiontoproduct.ca/vision/). The board follows Roman Pichler's [Product Vision Board](https://www.romanpichler.com/blog/the-product-vision-board/). The product box comes from Luke Hohmann's [Innovation Games](https://www.innovationgames.com/resources/innovation-games-book/).

Revisit the vision as a team whenever a team member joins. Update it at least every six months.

## Strategy: the story map

The story map is the strategy: how the product gets from where it is today to the vision. It shows the whole product on one page. Activities run across the top: what people do with the product. Slices run down the side: what we build next, and what can wait. Drag a card to move it, or open it and choose **Edit** to change its text. The card's file changes to match. **Undo**, or ⌘Z or Ctrl+Z, puts it back. [The story map](docs/story-map.md) says what a drag or an edit changes. Story mapping comes from [Jeff Patton](https://www.jpattonassociates.com/the-new-backlog/).

Keep a story map small. A map with 100 or more cards is too large to read. Put less detail further out: the next few Sprints need cards, and later work needs only activities and steps.

Review the story map at least several times a week, for example in Product Backlog refinement and in Sprint Planning.

## Engineering: the engineering map

> **The current engineering map does not feel right yet.** Its look and its card format may change.

The engineering map shows the engineering improvements the product needs: refactorings, tests, tools and other technical work. Components run across the top: the parts of the product. Horizons run down the side: when the team plans to make each improvement. Each component shows how many improvements it has. Drag a card to move it: [the engineering map](docs/engineering-map.md) says what a drag changes. The cards live in their own folder, `engineering/`, so technical debt stays out of the product backlog. An improvement can name the story it helps. The story map then shows a wrench on that story. [The card format](docs/card-format.md#the-engineering-folder) says what goes in the folder. The engineering map follows Steve Freeman's [Product Hurricane Map](https://www.qwan.eu/2022/03/29/product-hurricane-map.html).

<details open>
<summary><h2>Principles</h2></summary>

I build Vision to Product:

- **For solo builders and small teams**, so you pick work that solves a real customer problem. GenAI writes a wall of text in seconds. You shouldn't have to read all of it to know what comes next.
- **For Product Owners**, so you stay close to a team that builds with GenAI. Product development is turning into spray and pray: spray features everywhere, and pray that someone uses them. Someone still has to decide which features are worth building. Your skills still matter.
- **For everyone**, because I'm seeing more and more products that were clearly built with the help of GenAI. They're full of features that don't fit well together. Some don't solve a real problem.

The principles below apply whether or not you use GenAI. Several come from the [Manifesto for Agile Software Development](https://agilemanifesto.org/).

### Working together

- **Promote human collaboration.** The tools get team members talking to one another. Teams that talk come up with better ideas than people working alone.
- **Everyone sees the same picture.** Stakeholders, Product Owners and the people who build the product look at one picture, together and often. It shows the vision, the strategy and what comes next.
- **The team decides how it works.** The tools don't impose a process. The best designs come from self-organizing teams.
- **Keep a pace you can sustain.** Teams that rush make mistakes and burn out. GenAI makes it easier to rush.
- **Inspect and adapt.** The team regularly looks back at how it works, and improves it. Ask: what did we learn this week that changed our plan? If nothing, it's theatre.

### Building the product

- **Understand the value before you build.** Every feature is a hypothesis: if we build this, it will solve a problem for a group of users. Before work starts, know who it helps and why it matters. Spray and pray leaves the people who come after with a pile of work nobody understands.
- **Keep the strategy focused on the near term.** Plans change. Put detail only on what comes next. A new idea goes in a later slice, where it can wait.
- **Care about quality.** Poor quality slows down every change that comes after it. That's just as true when GenAI writes the code. (I still read every change Claude makes.)

### The tools

- **A picture is better than text alone.** GenAI's native language is text. People need abstractions, visualizations and metaphors. A picture uses fewer words, and shows how the ideas connect.
- **File over app.** Everything you write is a plain text file. If you stop using Vision to Product, you keep all your work. The idea comes from Steph Ango's [File over app](https://stephango.com/file-over-app).
- **Keep the backlog in Git, with the code.** The vision and the backlog live in the same repository as the code. Git shows what changed, who changed it and when.

### GenAI principles

You don't need GenAI to use Vision to Product. These principles apply when you do.

- **GenAI needs context.** An LLM doesn't know why you're building your product. The vision and the backlog tell it, in the same files people read.
- **Understand the work before GenAI starts it.** An LLM works on the next item, whether or not you understand it. GenAI is very good at producing work-shaped objects: things that look like work but deliver nothing. The story map shows what comes next, so you can check it first.
- **GenAI is a thinking partner. Code draws the pictures.** Use GenAI to help you see a problem in a new way. Don't use it to draw the pictures. Code draws each picture from the files, the same way every time, and for less.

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

The Confirmation can link to the test that holds the acceptance criteria. [Approval tests](docs/approval-tests.md) says how to write a test that a person can check without reading code, when to use one, and when to choose a text file or a screenshot.

Run each command from your project's folder. The tools read the `product` folder unless you name another one with `--dir`.

```bash
npx vision-to-product check
```

`check` tells you when a card, the settings or a vision file breaks [the card format](docs/card-format.md), [the settings format](docs/settings-format.md) or [the vision format](docs/vision-format.md). It exits with an error, so it can run in a quality gate.

```bash
npx vision-to-product map
```

Once the tools are installed in your project, `v2p` is a short name for the same command, for example `npx v2p check`.

The map opens at `http://127.0.0.1:5180`. Select **Vision board**, **Product box** or **Diagrams** in the sidebar to see them. Each page updates when a file changes. Stop it with Ctrl-C.

The map remembers the last 10 products you opened with it, in `~/.config/vision-to-product/recent-products.json`. Select **Open another product** at the top of the sidebar to switch to one of them.

Options:

- `--dir <folder>` reads that product folder: the folder that holds `backlog`, `vision` and `product.yml`.
- `--port <number>` serves the map on another port. The default is `5180`.

## Skills

A skill is a file of instructions that teaches your GenAI agent to do one job. The `skills/` folder holds the skills that work with these tools:

- [`vision-board`](skills/vision-board/SKILL.md) helps a Product Owner take a group through the Product Vision Board, one section at a time, and writes the result to `product/vision/board.md`.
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

`verify` runs the type check, ESLint, Prettier, the tests, the build, the web build and `vision-to-product check` on this repository's own backlog. Each fails on a warning.

`npm run test:screenshots` builds the tools and the website, and compares their pages and dialogs with the approved screenshots. It needs Google Chrome. The approved screenshots come from a Mac, so other systems show differences. When a page changes, `tmp/screenshots/report` shows the two pictures side by side.

`npm run web` serves the online site locally. `npm run preview` builds the whole site and serves it as GitHub Pages does, at `http://localhost:4173`. A push to `main` publishes the demo, the product vision and the story map to GitHub Pages.

## License

[Apache-2.0](LICENSE). A copy or a changed version must keep the [NOTICE](NOTICE) file.
