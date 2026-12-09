# Get started

[Vision to Product](https://visiontoproduct.ca/) shows your product as one picture: the vision and the strategy. This page takes you to your first vision in about 10 minutes, and your first story map within an hour.

Always start with the vision, even when you already have a product backlog. The vision shows which backlog items matter.

## What you need

- A GenAI agent that works in your project folder, such as Claude Code, Codex or Cursor.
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

To see your vision board now, open Vision to Product in either way that [step 4](#4-see-your-vision-and-story-map) gives, and select **Product vision**.

## 3. Make your story map

The story map is your strategy. You have a first one within an hour.

Ask the agent for a story map.

- **New product:** the agent works from your vision. It asks what your users do, and in what order.
- **Existing product backlog:** tell the agent where the backlog is, for example a text file or an export from your backlog tool. The agent leaves out technical debt. It groups the top items into the steps your users take. The other items stay off the map.

The agent writes a card file for each item in `docs/backlog`.

## 4. See your vision and story map

- **On your own computer:** run `npx vision-to-product map` in your project folder, and open `http://127.0.0.1:5180` in any browser. This needs Node.js 22 or later. [Install](https://visiontoproduct.ca/#install) says more.
- **On the live website:** open [visiontoproduct.ca/app](https://visiontoproduct.ca/app/) in Chrome or Edge, and select your project folder. Safari and Firefox do not let a website open a folder on your computer. [Open your backlog](https://visiontoproduct.ca/#open-your-backlog) has the steps.

Select **Product vision** to see your vision board.

A vision or a story map that you make alone is a draft. Show it to your team, and change it together.

## Without GenAI

The skills hold the questions, in order. You can answer them without GenAI:

1. Open the [vision-board skill](../skills/vision-board/SKILL.md) and the [story-map skill](../skills/story-map/SKILL.md). Work through their questions with your team.
2. Copy the [example vision and backlog](../examples) into the `docs` folder of your project.
3. Write your answers in place of the examples. [The vision format](vision-format.md) and [the card format](card-format.md) say what goes in each file.
