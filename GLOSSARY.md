# Vision to Product

The words Vision to Product uses for a product kept as Markdown files: its cards, its pages and the changes a person makes to them. Docs, messages on screen and names in the code use these words.

These words are for the people who write the product. A user can name things as they choose.

## Language

### The files

**Product folder**:
The folder that holds every file Vision to Product reads for one product.

**Backlog folder**:
The folder in the **product folder** that holds the **cards** of the product. The **story map** and the **product backlog** both draw these cards.

**Engineering folder**:
The folder in the **product folder** that holds the **cards** of the **engineering map**.

**Settings**:
The slices, horizons, statuses, colours and **extra types** of one product, kept in one file in the **product folder**.

**Card**:
A single Markdown file that is displayed as an index card on a page. It has **front matter** and three **sections**.

**Front matter**:
The block of **properties** at the top of a **card**.

**Property**:
One named value in the **front matter** of a **card**, such as its rank.

**Section**:
One part of the body of a **card**, under its own heading: Card, Conversation or Confirmation. Also one part of the **vision board**, under its own heading, such as Vision or Needs. Not a **product box**.

**Link**:
A **property** value that names another **card** by its filename.

### The cards

**Type**:
What a **card** is: an **activity**, a **step**, a **story**, an **extra type**, a **component** or an **improvement**.

**Activity**:
Something the user of the product does. It is a **card** in the top row of the **story map**.

**Step**:
One user step inside an **activity**. It is a **card** in the second row of the **story map**.

**Story**:
An item of work under a **step**, or under an **activity** that has no steps.

**Extra type**:
A **type** that the **settings** add. A card of an extra type acts like a **story**.

**Component**:
A part of the product. It is a **card** that heads a column of the **engineering map**.

**Improvement**:
An engineering change to one **component**, such as a refactoring, a test or a tool.

**Parent**:
The **card** one **layer** up that a card belongs to.

**Children**:
The **cards** that name one card as their **parent**.

**Siblings**:
The **cards** that are ordered together with one card.

**Rank**:
The number that orders a **card** among its **siblings**.

**Active card**:
A **card** with no done date. The pages draw only active cards, and a **move** changes only active cards.

**Finished card**:
A **card** with a done date. The pages do not show it.

**Rejected card**:
A **card** the team decided not to build. It is kept outside the **backlog folder**.
_Avoid_: Dropped, deleted

**Status**:
An optional word from the **settings** that says how far along an **active card** is.

**Due date**:
The day a **card** is needed.

### The pages

**Story map**:
The page that draws the **cards** of the **backlog folder** as columns of **activities** and **steps**, with rows of **slices**.

**Product backlog**:
The page that shows the active **stories** in the **backlog folder** as one ordered list.

**Engineering map**:
The page that draws the **components** as columns and their **improvements** in rows of **horizons**.

**Layer**:
One of the rows of **types** on the **story map**: activities, steps or stories.

**Slice**:
A named row of the **story map**: any cut across the map that the team chooses. It can have a goal for the user.

**Horizon**:
A named row of the **engineering map** that says when the team plans to make an **improvement**.

**Cell**:
One place on a map where cards sit: one **parent** and one **slice**, or one **component** and one **horizon**.

**Vision board**:
The page of five **sections** that says where the product is going.

**Product box**:
A vision file that describes the box that would sell the product.

**Card dialog**:
The window that opens over a page to show or edit one **card**.

### The changes

**Change**:
One thing a person does on a page that writes files: a **move** or an **edit**. **Undo** takes back one change.

**Drag**:
What the person does with the pointer to make a **move**.

**Drop target**:
A place on a page where a person can drop a dragged **card**: a **cell**, or a place in a row of **activities**, **steps** or **components**.

**Move**:
A **change** that gives a **card** a new place. It writes only **front matter**.

**Edit**:
A **change** to the title, the **sections** or the **properties** of a **card**, or to the **sections** of the **vision board**, made in a dialog.
_Avoid_: Update

**Refuse**:
What a page or the **map server** does with a request it will not carry out, such as a **change** that would break a rule. It writes nothing and says why.

**Undo**:
Putting back every file the last **change** wrote.

**Check**:
The command that holds every file in the **product folder** to the rules of its format.

**Problem**:
One rule that **check** finds broken, with the file it is in.

### Where the pages run

**Map server**:
The program on a person's computer that shows the pages and writes the files of one **product folder**.

**Web app**:
The pages in the browser, reading and writing a **product folder** on the person's computer with no server.

**Demo**:
The **story map** in the browser with an example backlog that is never saved to a file.

**Published pages**:
The pages on the website that show this product's own files. A person can read them and cannot change them.

### The tests

**Approval test**:
A test that compares a result with an **approved file**.

**Approved file**:
A text file or a screenshot that a person has looked at and accepted as right.
