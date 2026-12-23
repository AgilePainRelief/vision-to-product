# Approval tests

An approval test saves a result to a file, and a person approves that file. From then on, the test fails when the result changes. The person looks at the difference and decides: the change is a mistake, or it is the new approved result.

You don't need approval tests to use Vision to Product. They suit a team that builds with GenAI, because a person can check what the product does without reading the test code. Vision to Product tests itself this way.

## When to use one

Use an approval test when the result is too big to write by hand, but you know it is right when you see it. A normal test says what the answer must be. An approval test asks you to look.

| What you want to check                                          | Use              |
| --------------------------------------------------------------- | ---------------- |
| A whole page, report or message                                 | An approval test |
| What each step of a task does, such as a move and its undo      | An approval test |
| Old code that has no tests, before you change it                | An approval test |
| A rule with one short answer, such as a price or a date         | A normal test    |
| Something that must never happen, such as a payment taken twice | A normal test    |
| A result that nobody will look at                               | A normal test    |

## Text file or screenshot

Ask what could go wrong. If the product could work out the wrong thing, save text. If it could look wrong, save a screenshot.

|                                   | Text file                                                                           | Screenshot                                                                      |
| --------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| **Shows**                         | What the product works out: the content, the order, the changes, the error messages | How the product looks: layout, colour, pictures, drawn diagrams                 |
| **Misses**                        | Overlapping cards, a wrong colour, a hidden button                                  | Anything that is not on the screen, such as a change to a file                  |
| **When it fails**                 | The difference names the line that changed                                          | You compare two pictures                                                        |
| **Changes when nothing is wrong** | Rarely                                                                              | Sometimes: another computer, font or browser version draws the page differently |
| **Speed**                         | Fast, with no browser                                                               | Slower, and needs a browser                                                     |

Start with text. Add a screenshot for each main page, where the look matters.

**Don't save text that repeats its source.** A page that only displays a Markdown file gives you nearly the same Markdown back. That test shows only that no words were lost. Use a screenshot for that page, and keep text for the unusual cases, such as an empty page.

Often you want both. For the story map, text shows what a drag changes, and a screenshot shows that the cards line up.

## An example

This is part of an approved text file from [the Vision to Product tests](../test/approvals/approved/). Someone dragged a card between two cards with ranks 10 and 11, so no rank was free. The file shows the map after the drag, then the lines that changed in the card files:

```text
── first
▪ Sign up with     │                    │
  email            │                    │
▪ Pay by card      │                    │
  (committed)      │                    │
▪ Sign up with     │                    │
  Google           │                    │
  (waiting)        │                    │

backlog/pay-by-card.md
  - parent: "[[pay]]"
  - rank: 10
  + parent: "[[create-an-account]]"
  + rank: 20
backlog/sign-up-with-google.md
  - rank: 11
  + rank: 30
```

A Product Owner can read this and say whether it is right. The same folder holds the approved screenshots, such as [the story map](<../test/approvals/approved/look - story map.png>).

## Make them work

- **Keep each file short enough to read.** People approve a long file without looking at it. Show only the part that matters, or only what changed.
- **Save the same result every time.** Use a fixed day, fixed names and example data. Leave out version numbers.
- **Take screenshots on one kind of computer.** Run each new screenshot test many times before you trust it. A test that fails at random teaches people to ignore it.
- **Break the product on purpose.** Change a rule or a style, and see that the test fails. Then put it back.
- **Keep the approved files in Git, next to the tests.** Git then shows who approved which change, and when.

## With a GenAI agent

An agent can make any approval test pass: it saves the new result as the approved one. The test then checks nothing. So the agent shows the difference, and a person approves it.

Add these lines to your agent's instructions file, such as `AGENTS.md` or `CLAUDE.md`:

```markdown
## Approval tests

- A person approves every change to an approved file.
- When an approval test fails, first decide whether the new result is right. If it is wrong, fix the code.
- If it is right, update the approved file, show me the difference, and wait for my answer.
- Never update an approved file only to make a test pass.
```

## With your cards

The Confirmation section of a card holds the acceptance criteria, or a link to the test that holds them. The approved file can be that test. Agree on the criteria first. Then link the file from the card, so everyone can see what "done" looks like.

## Tools

- [ApprovalTests](https://approvaltests.com/), started by Llewellyn Falco, works with many programming languages.
- [Vitest](https://vitest.dev/guide/snapshot.html) compares text with a file of its own, with `toMatchFileSnapshot`.
- [Playwright](https://playwright.dev/docs/test-snapshots) takes and compares screenshots, with `toHaveScreenshot`.

Emily Bache writes about [approval testing](https://medium.com/97-things/approval-testing-33946cde4aa8) and when it helps.
