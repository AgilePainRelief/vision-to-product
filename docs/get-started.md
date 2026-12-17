# Get started

[Vision to Product](https://visiontoproduct.ca/) shows your product as one picture: the vision and the strategy. This page takes you to your first vision in about 10 minutes, and the first version of your product strategy within an hour.

Always start with the vision, even when you already have a product backlog. The vision shows which backlog items matter.

## What you need

- A desktop browser built on Chromium, such as Google Chrome, Microsoft Edge or Opera. The website opens your product folder, and only browsers built on Chromium let a website do this. Safari and Firefox do not. Brave turns this off: to turn it on, open `brave://flags/#file-system-access-api`, select **Enabled**, and relaunch Brave.
- A GenAI agent that can read and write the files in a folder on your computer, such as Claude Code, Claude Cowork, Codex or Cursor. It does not need to be a coding agent. A chat in a web browser cannot write files on your computer.

You can also [work without GenAI](#without-genai).

## 1. Make a project folder

Make a new folder for your product, for example `Roadmap` in your Documents folder. This is your project folder. Your agent writes your vision and your story map into a `product` folder inside it, as plain text files.

If your product already has a code project, use that project's folder. Your vision and your story map then stay next to your code.

## 2. Get the skills

A skill is a file of instructions that teaches your GenAI agent to do one job.

Vision to Product has two skills. Each one asks you questions, one at a time, and writes the files:

- **vision-board** makes your vision board.
- **story-map** makes your story map.

Get the skills in the way that suits your agent.

**Claude Code in a terminal.** Start Claude Code in your project folder, and run these two commands:

```
/plugin marketplace add AgilePainRelief/agile-pain-relief-skills
/plugin install vision-to-product@agile-pain-relief-skills
```

**Claude Code in the Claude desktop app.** The Code tab has no button to add the skills yet. Open a terminal, and run these two commands:

```bash
claude plugin marketplace add AgilePainRelief/agile-pain-relief-skills
claude plugin install vision-to-product@agile-pain-relief-skills
```

**Claude Cowork.**

1. Select **Customize** in the sidebar, then **Plugins**.
2. Select **Add marketplace**, and enter `AgilePainRelief/agile-pain-relief-skills`.
3. Open **Discover**, select **Vision to Product**, and select **Install**.

**Codex, Cursor and other agents.** In your project folder, run `npx skills add AgilePainRelief/vision-to-product`.

**To read a skill before your agent follows it**, install nothing. Open the [vision-board skill](https://raw.githubusercontent.com/AgilePainRelief/vision-to-product/main/skills/vision-board/SKILL.md) or the [story-map skill](https://raw.githubusercontent.com/AgilePainRelief/vision-to-product/main/skills/story-map/SKILL.md), and copy all of its text. Paste it into the chat with your agent at the start of step 4 or step 5.

## 3. Open your product folder in the browser

1. Open [visiontoproduct.ca/app](https://visiontoproduct.ca/app/) in Chrome, Edge or another browser built on Chromium.
2. Select **Open project folder**, then select your project folder. The page opens the product folder inside it. If there is no product folder yet, the page offers to make one. It also opens the product folder as soon as it appears, whoever makes it.
3. Allow the browser to view and save changes to the folder.
4. Select **Vision board** in the sidebar.

Keep this tab open. When your agent changes a file, the page updates within a few seconds. The browser remembers your project folder for the next time.

Your files stay on your computer. Vision to Product reads and changes files only in `product/backlog` and `product/vision`.

## 4. Work on your product vision

Your product vision says what change your product brings about, and for whom. A vision board shows the vision on one page. This takes about 10 minutes.

A vision is stronger when the people who build, use and fund the product make it together. If you can, invite them to work through the board with you.

Start your agent in your project folder, and type:

> Make a product vision board for _one sentence about your product_.

If you have a product backlog, tell the agent where it is. The agent uses it for its drafts.

The agent asks about the five boxes of the board, one at a time: Vision, Target Group, Needs, Product and Business Goals. For each box, it first asks plain-language questions adapted from Roman Pichler's board. Then it offers two or three drafts in your words. When you agree on a box, the agent writes it to `product/vision/board.md` in your project folder. The Vision board page in the tab from step 3 shows it within a few seconds.

## 5. Work on your product strategy

Your product strategy says how the product gets from where it is today to the vision. A story map shows the strategy on one page: what your users do, what you build next, and what can wait. You have a first version within an hour. To see what a story map looks like before you start, open the [demo](https://visiontoproduct.ca/demo/).

A story map is stronger when you make it with others. The activities and steps across the top need stakeholders who know how the product earns money, people who know the users, and the developers. The cards for the next few sprints need people with detailed business knowledge, and the developers and testers who build them.

Type:

> Make a story map.

- **New product:** the agent works from your vision. It asks what your users do, and in what order.
- **Existing product backlog:** tell the agent where the backlog is, for example a text file or an export from your backlog tool. The agent groups the top items into the steps your users take. The other items stay off the map.

When you agree on an item, the agent writes it to a card file in `product/backlog`. Select **Story map** in the sidebar of the tab from step 3, and watch the map grow as you go.

Technical debt stays off the story map, in a separate engineering list. You decide what happens to your old backlog. We recommend that you delete it, but only after you move its technical debt to your engineering list and deal with each item that the story map does not cover.

If you build the product alone, your vision and strategy are ready to use. If you work with a team, what you make alone is only a starting point. Invite your team to rebuild it with you. Walk through each element of the vision and the story map with the team, and discuss each one in more detail. The team often rewrites an element.

## Work with your agent every day

Your agent does better work when it knows the vision and the strategy. Add these lines to your agent's instructions file in your project folder, such as `AGENTS.md` or `CLAUDE.md`. The agent reads that file at the start of every session, so you do not paste the lines into each chat.

```markdown
## Product vision and strategy

- Before you start work, read `product/vision/board.md` and the story map in `product/backlog`.
- Work on the cards in the first slice of the story map. Ask before you start work that has no card.
- After you change a card, run `npx vision-to-product check`, and fix each problem it reports.
```

If you use Git, run `npx vision-to-product check` before each commit or in your build. It exits with an error when a card or a vision file breaks the format.

Review the story map at least several times a week. Move the cards when the plan changes, so your agent always reads the current strategy.

## Use any browser

The website opens a folder on your computer. Only browsers built on Chromium, such as Chrome, Edge and Opera, let a website do this. Safari and Firefox do not. To use Safari or Firefox, run Vision to Product on your own computer: run `npx vision-to-product map` in your project folder, and open `http://127.0.0.1:5180`. [Install](https://visiontoproduct.ca/#install) says more.

## Without GenAI

The skills hold the questions, in order. You can answer them without GenAI:

1. Make a project folder, as in [step 1](#1-make-a-project-folder).
2. Open the [vision-board skill](../skills/vision-board/SKILL.md) and the [story-map skill](../skills/story-map/SKILL.md). Work through their questions with your team.
3. Copy the [example product folder](../examples) into your project folder, and rename the copy `product`.
4. Write your answers in place of the examples. [The vision format](vision-format.md) and [the card format](card-format.md) say what goes in each file.

## Get help

To ask a question, report a problem or suggest an idea, [open a GitHub issue](https://github.com/AgilePainRelief/vision-to-product/issues/new/choose). You need a free GitHub account. Issues are public, so leave out anything private from your product folder.
