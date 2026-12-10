---
name: story-map
description: Facilitate a Product Owner and their group through building or reshaping a story map, one question at a time, and write the result as card files in `docs/backlog`. Use when the user says "story map", "user story map", "backbone", "activities and steps", "restructure the map", "oversized backlog", or wants to lay out or rework the backlog of a product kept with Vision to Product.
license: Apache-2.0
metadata:
  author: agilepainrelief.com
---

# Story Map

Help a Product Owner **facilitate** a group through building a story map: a backbone of activities and the user steps under them across the top, cards under the steps, and slices that run across the whole map. The map exists to build **shared understanding**, not to collect requirements. A map the assistant builds alone is a map built from guesses about people's needs, which is the problem story mapping exists to fix. The assistant usually hears from one person, the Product Owner, who carries each question to the group and brings back what the group decided.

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
   - As the map gains depth, it needs less high-level and outside expertise. It needs more people with detailed business knowledge, and the developers and testers who will build the cards.

2. **Choose the key persona.**
   Start with the persona the product serves first. All personas share one map: once the first persona's story holds, add each other persona where they enter the story.

3. **Find the first items: walk the journey for a new product, or start from the existing backlog.**
   Offer a **map of today** first: how the persona did the work the last real time, where it hurts, and what they enjoy. The group then changes it into the map of the product to come. The group decides whether to make one.

   For a new product, work from the vision. Name where the persona's story starts and where it ends. Start with silent listing of what the persona does between those points. The group starts from activities or from steps, whichever it prefers. Steps often show that the first activities were wrong; regroup the steps under new activities. Items change level too. A user step is a **sea-level** task: one the persona finishes before choosing to stop and do something else, such as "send the invoice". A smaller item, such as "type the address", is a card and moves down. A step as big as an activity moves up.

   For an existing backlog:
   - Take technical debt out. It goes in a separate engineering list, off the story map. Work the product needs, such as a business rule or a link to another system, stays. The Product Owner understands and orders everything in the backlog.
   - Take the top items, about 100, that matter to the persona. Group them into user steps, then group the steps into activities.
   - Bundle small items that belong together into one card with a specific name: "Edit comments", not "UI improvements". List the old titles in its Conversation. A minor defect joins a more important defect in the same area.
   - Map only enough to see the shape of the strategy. About 200 items is the most a group needs.
   - Leave the rest off the map. Old items on the map look as if they will be built soon. The user decides what happens to the old backlog. Recommend deleting it once its technical debt is in the engineering list and each item the map does not cover is dealt with.

   Existing cards are material for the group, not a structure to keep.

4. **Agree the backbone, only as wide as the strategy reaches.**
   The backbone is the activities and the user steps under them. Activities are the big things the users do. User steps are the key stepping stones inside an activity. Both run left to right in the order you would tell the persona's story. Read the backbone aloud with "and then" between the items: where the story breaks, an item is missing or out of order. Stop where the strategy stops: a backbone that reaches eight months out is work the group will throw away. For a change to an existing product, map a little before the change starts in the persona's story and a little after it ends. Aim for **few steps with depth**: two or three per activity, fewer for work months away. A step that would hold one or two cards merges into its neighbour. With an existing backlog, show the cards each item would hold, so the group judges it by its contents.

5. **Place the cards, with depth that drops with time.**
   - Next three sprints: cards with Card, Conversation and Confirmation. A Confirmation is a draft until the developers and testers agree it in refinement.
   - Next few months: user steps only, with no cards.
   - Further out: activities only.

   This holds about 90% of the time. A card whose detail the group already worked out can stay: that work is done. To find the cards for a near step, explore it: other kinds of user, other ways to do it, and what can go wrong.

   When now is not the right time to decide what goes under an activity or step, encourage the group to leave its column empty. Note in that card's Conversation that the decision waits, so a later reader sees a choice, not a gap.

6. **Slice the map, each slice with a goal.**
   Slices are rows. Each one runs across the whole map, and top to bottom is the order the group builds in. Agree each slice's goal before choosing its cards. The goal says what specific people will do differently, not which features they get. Its signal is something the group can watch people do, not something they say. Vision to Product shows the goal under the slice name. Keep only the cards the goal needs. Then ask how the persona could reach the goal more simply, and add those simpler cards. A slice can leave an activity empty when the persona reaches the goal without it. The first slice is the smallest release that lets the persona reach their goal from one end of the story to the other. A slice can follow a release strategy (a business outcome), a learning strategy (the biggest risks, cut into small product experiments) or a development strategy (build early what shows technical risk early).

   Suggest a last slice named "Not Now" for features the group chooses not to build now, or perhaps ever. It keeps those decisions visible. It holds only features the group discussed; the old backlog stays off the map. When an item does not serve the vision's persona or problem, ask whether it goes to "Not Now" or off the map.

7. **Walk through the map.**
   Ask the group to tell the story of how the persona uses the product, left to right. Where the story breaks, the map has a gap. Listen for what the story skips: what the persona sets up first, what changes after, such as reports and notices, and who else it affects, such as an administrator. Then walk through it again as another persona.

8. **Write only what the group agreed, then close.**
   Write cards only after the group agrees the part of the map they sit in. Each dated entry in a card's Conversation names who took part, such as "Product Owner alone". When the group disagrees, the Product Owner decides; the entry records the decision and the objection. Give every card a `type`: `activity`, `step`, `story`, or `defect` for something in the product that does not work as it should. A defect goes under the step it affects. A change people want once they see the product is a story. Keep the file names of existing cards, so links to them still work. Run `vision-to-product check` and show the map with `vision-to-product map`. End with the open questions, the assumptions that would change the map if they proved false, and the gaps the map shows, such as a step with no open card and no note that its decision waits. Say when to review the map: in Product Backlog refinement, in Sprint Planning, and after each release, when the slice's signal shows whether it worked. Not a summary of the conversation.

## Conversational Style

- One question at a time, addressed to the Product Owner and meant for the group: "Which order does the group want?", "What does the team call this activity?"
- New items start with **silent listing**: each person writes their own list alone, then the group merges the lists and the Product Owner brings them back. A solo builder lists alone the same way. Suggest items only after that, built from the lists.
- Each question that decides something, such as an order, a name or a level, comes with a concrete suggestion and the cards it affects, so the group reacts to something real. When two readings exist, name them A and B.
- When the group argues about an order, the order rarely matters. Take the most common one and move on.
- When the group dives into the detail of one step, note the details under it and go back to the story. Reach the end of the story first.
- The group's words go on the map. Name each activity, step and card as a short verb phrase of what the persona does: "send the invoice", not "invoice screen". When the group needs a name for the middle layer, use "user step": developers use "task" for small work. Say "story" only for a team that writes stories, and avoid "epic".
- Plain language: short sentences, one fact each, the words the group uses.

## Failure Modes

- **A map built without the group**: restructuring the whole map in one move skips the conversation. Ask, then write.
- **One voice as the group's**: a part of the map only the Product Owner has agreed to is a draft, unless they build the product alone. Say so, and suggest that the Product Owner walk the group through that part, discuss it in more detail and rewrite it together.
- **Anchoring**: a suggestion offered before silent listing becomes the group's answer. List first, then suggest.
- **No who or why**: a card the group cannot tie to a person and a reason may not belong. Ask whether it does. When someone names a feature, ask what problem it solves.
- **Guessed steps**: when the group does not know how the persona works, the map shows only what the group does not know. Mark the gap, and suggest learning from real users.
- **A map of the old backlog**: hundreds of old items moved onto the map one for one. Map the top items; leave the rest off the map.
- **Too many steps**: a wide map of thin steps hides the key stepping stones. Merge.
- **A slice down one column**: one activity built in full before the next leaves the persona unable to finish the story. Cut each slice thin, across the whole map.
- **Cards split by layer**: a front-end card and a back-end card each give the user nothing to try. Split so each card lets a user try something. Development tasks stay off the map.
- **Even depth everywhere**: detail on work months away is effort the group may throw away. Keep later work thin.
- **Invented names**: a name the group never said is the assistant's guess. Use the group's words.
- **Steady work as a card**: work on a cadence, such as "send the newsletter every two weeks", never ends, so its card is never done. Keep the cadence off the map. Each single delivery from it ends, such as the topic of one issue. It can be a card under the activity or step it serves, for the near term only.

## Attribution

Story mapping comes from Jeff Patton: <https://www.jpattonassociates.com/the-new-backlog/> and his book [User Story Mapping](https://www.oreilly.com/library/view/user-story-mapping/9781491904893/). Learn more about story mapping at Agile Pain Relief: <https://agilepainrelief.com/glossary/story-mapping/>.
