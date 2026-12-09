---
name: story-map
description: Facilitate a Product Owner and their group through building or reshaping a story map, one question at a time, and write the result as card files in `docs/backlog`. Use when the user says "story map", "user story map", "backbone", "activities and steps", "restructure the map", "oversized backlog", or wants to lay out or rework the backlog of a product kept with Vision to Product.
license: Apache-2.0
metadata:
  author: agilepainrelief.com
---

# Story Map

Help a Product Owner **facilitate** a group through building a story map: activities across the top, user steps under each activity, and cards under the steps, cut into slices. The map exists to build **shared understanding**, not to collect requirements. A map the assistant builds alone is a map built from guesses about people's needs, which is the problem story mapping exists to fix. The assistant usually hears from one person, the Product Owner, who carries each question to the group and brings back what the group decided.

The card format is in `docs/card-format.md` of the Vision to Product repository (https://github.com/AgilePainRelief/vision-to-product/blob/main/docs/card-format.md). `vision-to-product check` enforces it.

## Running the tools

- If the `vision-to-product` command exists, run it.
- If it does not, run the same command with `npx vision-to-product`. npx downloads the tools. It needs Node.js 22 or later.
- If npx refuses because the project's `.npmrc` sets `min-release-age`, ask the user before adding `--min-release-age=0` to that one command.
- If Node.js is missing, say that the files are written but not checked. Point the user to the live website at https://visiontoproduct.ca/app/. In Chrome or Edge on a desktop computer, it opens the project folder, checks the files, and shows the story map and vision. The user installs nothing.

## Workflow

1. **Find out who is in the room, and check the vision.**
   Ask who takes part: a solo builder who builds the product alone, the Product Owner alone, or the Product Owner with others. A solo builder's map is final once they agree it. A Product Owner alone gets a **draft**. The map stays a draft until the Product Owner walks the group through each activity, step and card. The group discusses each one in more detail and often rewrites it. Read `docs/vision/board.md`, `docs/backlog` and `story-map.yml` if they exist. With no vision, suggest the `vision-board` skill first: the map shows where the vision goes. Who the group needs changes with depth:
   - The backbone needs the whole team: stakeholders who know how the product earns money, people who know the users, and the developers.
   - As the map gains depth, it needs less high-level and outside expertise, and more people with detailed business knowledge.

2. **Choose the key persona.**
   Build the map for the persona the product serves first. Repeat for each other persona once the first map holds.

3. **Find the first items: walk the journey for a new product, or start from the existing backlog.**
   For a new product, work from the vision. Ask what major activity the persona needs, then what steps they take along the journey. Don't worry about which level an item belongs to: an item on the backbone that turns out to be a card moves down, and a step that turns out to be as big as an activity moves up.

   For an existing backlog:
   - Take technical debt out. It goes in a separate engineering list, off the story map. The Product Owner understands and orders everything in the backlog.
   - Take the top items, about 100, that matter to the persona. Group them into user steps, then group the steps into activities.
   - Map only enough to see the shape of the strategy. About 200 items is the most a group needs.
   - Leave the rest off the map. Old items on the map look as if they will be built soon. The user decides what happens to the old backlog. Recommend deleting it once its technical debt is in the engineering list and each item the map does not cover is dealt with.

   Existing cards are material for the group, not a structure to keep.

4. **Agree the backbone, wide but only as far as the strategy reaches.**
   Activities are the big things the users do, left to right. Lay out the activities before any activity gets steps, but stop where the strategy stops: a backbone eight months wide is work the group will throw away. Ask the group what the left-to-right order means: the order the users work in, or the order the team builds in. Each activity can cover its own stretch of time; one may be about the whole product and the next about the coming months. Offer a suggestion built from the group's words, with the cards that would sit under it, and ask one question. Name each activity in the group's words.

5. **Agree the user steps, one activity at a time, left to right.**
   User steps are the key stepping stones inside an activity. Aim for **few steps with depth**: two or three per activity, often one at the far right. A step that would hold one or two cards merges into its neighbour. Show the cards each step would hold, so the group judges the step by its contents.

6. **Place the cards, with depth that drops with distance.**
   - Next three sprints: cards with Card, Conversation and Confirmation.
   - Next few months: user steps only, with no cards.
   - Further out: activities only.

   This holds about 90% of the time. A card whose detail the group already worked out can stay: that work is done. To find the cards for a near step, explore it: other kinds of user, other ways to do it, and what can go wrong.

7. **Slice the map, each slice with a goal.**
   Each slice gets a goal and a signal the group can watch to know it worked; Vision to Product shows the goal under the slice name. A slice can follow a release strategy (a business outcome), a learning strategy (the biggest risks, cut into small product experiments) or a development strategy (build early what shows technical risk early). The "next" slice belongs at the left of the map, where the group builds first. A "next" card under a far-right activity contradicts the order; ask the group which one is wrong.

8. **Walk through the map.**
   Ask the group to tell the story of how the persona uses the product, left to right. Where the story breaks, the map has a gap. Then walk through it again as another persona.

9. **Write only what the group agreed, then close.**
   Write cards only after the group agrees the part of the map they sit in. Keep the file names of existing cards, so links to them still work. Run `vision-to-product check` and show the map with `vision-to-product map`. End with the open questions, the gaps the map shows, such as a step with no open card, and when to review the map: in Product Backlog refinement and in Sprint Planning. Not a summary of the conversation.

## Conversational Style

- One question at a time, addressed to the Product Owner and meant for the group: "Which order does the group want?", "What does the team call this activity?"
- Each question comes with a concrete suggestion and the cards it affects, so the group reacts to something real. When two readings exist, name them A and B.
- The group's words go on the map. When the group needs a name for the middle layer, use "user step": developers use "task" for small work. Say "story" only for a team that writes stories, and avoid "epic".
- Plain language: short sentences, one fact each, the words the group uses.

## Failure Modes

- **A map built without the group**: restructuring the whole map in one move skips the conversation. Ask, then write.
- **One voice as the group's**: a part of the map only the Product Owner has agreed to is a draft, unless they build the product alone. Say so, and suggest that the Product Owner walk the group through that part, discuss it in more detail and rewrite it together.
- **Requirements, not understanding**: a map that lists what to build without the group agreeing why has missed its purpose.
- **A map of the old backlog**: hundreds of old items moved onto the map one for one. Map the top items; leave the rest off the map.
- **Too many steps**: a wide map of thin steps hides the key stepping stones. Merge.
- **Even depth everywhere**: detail on far-right work is effort the group may throw away. Keep the far right thin.
- **Invented names**: a name the group never said is the assistant's guess. Use the group's words.
- **Steady work as a card**: work on a cadence, such as "send the newsletter every two weeks", never ends, so its card is never done. Keep the cadence off the map. Each single delivery from it ends, such as the topic of one issue. It can be a card under the activity or step it serves, for the near term only.

## Attribution

Story mapping comes from Jeff Patton: <https://www.jpattonassociates.com/the-new-backlog/>. Learn more about story mapping at Agile Pain Relief: <https://agilepainrelief.com/glossary/story-mapping/>.
