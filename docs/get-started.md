# Get started

[Vision to Product](https://visiontoproduct.ca/) shows your product as one picture: the vision and the strategy. This page takes you to your first vision in about 10 minutes, and your first story map within an hour.

Always start with the vision, even when you already have a product backlog. The vision shows which backlog items matter.

## What you need

- A GenAI agent that can read and write the files in a folder on your computer, such as Claude Code, Claude Cowork, Codex or Cursor. It does not need to be a coding agent.
- A web browser, to see the result. When you run Vision to Product on your own computer, any browser works. The live website needs Google Chrome or Microsoft Edge on a desktop computer to open the files on your computer.

You can also [work without GenAI](#without-genai).

## 1. Get the skills

Two skills ask you questions, one at a time, and write the files:

- **vision-board** makes your vision board.
- **story-map** makes your story map.

A skill is a set of instructions that your agent follows. You may not want to install a skill before you have read it. Choose one way to get the skills:

- **Copy and paste.** Install nothing. Open the [vision-board skill](https://raw.githubusercontent.com/AgilePainRelief/vision-to-product/main/skills/vision-board/SKILL.md) or the [story-map skill](https://raw.githubusercontent.com/AgilePainRelief/vision-to-product/main/skills/story-map/SKILL.md), and copy all of its text. Paste it into the chat with your agent at the start of each step below. You read every instruction before your agent follows it.
- **Claude Code plugin.** In Claude Code, run:

  ```
  /plugin marketplace add AgilePainRelief/agile-pain-relief-skills
  /plugin install vision-to-product@agile-pain-relief-skills
  ```

- **Skills CLI**, for Codex, Cursor and other agents. In your project folder, run `npx skills add AgilePainRelief/vision-to-product`. This needs Node.js 22 or later.

## 2. Make your vision board

This takes about 10 minutes.

Start your agent in your project folder, and ask for a vision board. If you have a product backlog, tell the agent where it is first. The agent uses it for its drafts.

The agent asks about the five boxes of the board, one at a time: Vision, Target Group, Needs, Product and Business Goals. For each box, it offers two or three drafts in your words. When you agree on a box, the agent writes it to `docs/vision/board.md`.

To see your vision board now, open Vision to Product in either way that [step 4](#4-see-your-vision-and-story-map) gives, and select **Vision board** in the sidebar.

## 3. Make your story map

The story map is your strategy. You have a first one within an hour. To see what a story map looks like before you start, open the [demo](https://visiontoproduct.ca/demo/).

Ask the agent for a story map.

- **New product:** the agent works from your vision. It asks what your users do, and in what order.
- **Existing product backlog:** tell the agent where the backlog is, for example a text file or an export from your backlog tool. The agent groups the top items into the steps your users take. The other items stay off the map.

The agent writes a card file for each item in `docs/backlog`.

Technical debt stays off the story map, in a separate engineering list. You decide what happens to your old backlog. We recommend that you delete it, but only after you move its technical debt to your engineering list and deal with each item that the story map does not cover.

## 4. See your vision and story map

- **On your own computer:** run `npx vision-to-product map` in your project folder, and open `http://127.0.0.1:5180` in any browser. This needs Node.js 22 or later. [Install](https://visiontoproduct.ca/#install) says more.
- **On the live website:** open [visiontoproduct.ca/app](https://visiontoproduct.ca/app/) in Chrome or Edge, and select your project folder. Safari and Firefox do not let a website open a folder on your computer. [Open your backlog](https://visiontoproduct.ca/#open-your-backlog) has the steps.

Your files stay on your computer. Vision to Product reads and changes files only in `docs/backlog` and `docs/vision`.

Select **Vision board** in the sidebar to see your vision board.

If you build the product alone, your vision and story map are ready to use. If you work with a team, what you make alone is only a starting point. Invite your team to rebuild it with you. Walk through each element of the vision and the story map with the team, and discuss each one in more detail. The team often rewrites an element.

## Work with your agent every day

Your agent does better work when it knows the vision and the strategy. Add these lines to your agent's instructions file in your project folder, such as `AGENTS.md` or `CLAUDE.md`. The agent reads that file at the start of every session, so you do not paste the lines into each chat.

```markdown
## Product vision and strategy

- Before you start work, read `docs/vision/board.md` and the story map in `docs/backlog`.
- Work on the cards in the first slice of the story map. Ask before you start work that has no card.
- After you change a card, run `npx vision-to-product check`, and fix each problem it reports.
```

If you use Git, run `npx vision-to-product check` before each commit or in your build. It exits with an error when a card or a vision file breaks the format.

Review the story map at least several times a week. Move the cards when the plan changes, so your agent always reads the current strategy.

## Without GenAI

The skills hold the questions, in order. You can answer them without GenAI:

1. Open the [vision-board skill](../skills/vision-board/SKILL.md) and the [story-map skill](../skills/story-map/SKILL.md). Work through their questions with your team.
2. Copy the [example vision and backlog](../examples) into the `docs` folder of your project.
3. Write your answers in place of the examples. [The vision format](vision-format.md) and [the card format](card-format.md) say what goes in each file.
