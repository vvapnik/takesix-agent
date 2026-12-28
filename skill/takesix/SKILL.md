---
name: takesix
description: Show or explain something as a TakeSix diagram instead of a long wall of text — drawn, zoomable screens with at most six blocks each, saved as JSON and rendered to a single self-contained HTML file. Use this whenever the user asks to explain, map, summarize, present or give an overview of something with structure (a codebase, a system's architecture, a document, a data model, a device, a plan or roadmap, a process, a comparison, a talk or slides) and the honest answer would otherwise be many sections of prose; also when they ask for a TakeSix / takesix diagram, a ".takesix.json" file, a "diagram I can click into", or want to "visualize" such structure. Prefer it over long Markdown answers with nested headings and bullet lists.
compatibility: Needs Node.js 18+ to run the bundled scripts/takesix.mjs (no npm install).
---

# TakeSix: show it, do not write it up

A TakeSix diagram shows **at most six blocks on a screen**. Every block can open
into up to six more, or into text. The reader gets the gist on the first screen
and clicks for depth.

Splitting a text into blocks is only half of the job. When the subject can be
**seen** (a system, a device, a comparison, a talk), the reader should
recognise it from pictures, with a name on each and a few words below. A
screen of cards with sentences is still a wall of text, only cut into pieces.

Your answer is a JSON document. A bundled script checks it, draws ready signs
into it and turns it into one HTML file that opens anywhere.

## Workflow

1. **Understand the subject first.** Read the code, document or plan. The
   diagram is only as good as the understanding behind it.
2. **Take inventory** of what you want to show and group it ("Inventory").
   No JSON and no drawing before this is done.
3. **Choose how each screen is meant: to look at or to read** ("Look or
   read"), and pick a blueprint for it.
4. **Plan the screens.** For every screen: what does the reader see first?
   Place the blocks on the 6×6 grid and trace every arrow.
5. **Write `<topic>.takesix.json`.** First read the file for the kind of screen:
   `references/drawing.md` to look at (then every block gets a `figure`),
   `references/text.md` to read.
6. **Validate**, and fix errors and hints until it is clean:
   ```bash
   node <this-skill-dir>/scripts/takesix.mjs validate <topic>.takesix.json
   ```
   It also replaces `kit:…` and `file:…` figures in the file with their SVG.
   `sketch` instead of `validate` prints every level as a text grid.
7. **Look at it.** Text checks do not see a bad drawing:
   ```bash
   node <this-skill-dir>/scripts/takesix.mjs preview <topic>.takesix.json -o <temp folder>
   ```
   writes a PNG of every screen. Open the pictures (the top level and every
   screen with a drawing of your own) and fix what is cut off, overlapping,
   empty, off-centre or unclear. With drawings of your own, look once more with
   `--dark`. No browser on the machine: go on without the pictures.
   **Then take away.** First drafts are nearly always too full. For every card:
   say its one thought in a few words, and remove each part of the drawing
   without which the thought still stands. What you removed and the reader
   still needs becomes a block inside, `details` or speaker notes.
8. **Render** one self-contained HTML page:
   ```bash
   node <this-skill-dir>/scripts/takesix.mjs render <topic>.takesix.json -o <topic>.html
   ```
   The page has the viewer inlined: no network, no install. It has a small
   "Made with TakeSix" link in the corner; add `--no-credit` if the user asks
   to leave it out. Hand the user this
   file itself, so they can open and share it, not only its path:
   - **In a sandbox with an outputs folder** (claude.ai and other chat apps
     with code execution, where `/mnt/user-data/outputs/` exists): render
     straight into it, `-o /mnt/user-data/outputs/<topic>.html`, and present
     that file (e.g. with `present_files`). A file anywhere else in the
     sandbox is invisible to the user.
   - **Where you can publish an HTML artifact or send files:** do that with
     this file.
   - **Only on the user's own machine** (a CLI or IDE agent): give the path.
9. **Reply briefly: the diagram is the answer.** At most three sentences, under
   80 words, plus the file path: what the diagram covers in one line, and which
   block to open first and why. No lists, no headings, and do not name the
   blocks or links one by one — not as prose, not as bullets. That would be the
   wall of text the diagram replaces, only shorter. For example:
   > Here is the payments service as a diagram: `payments.html` (source
   > `payments.takesix.json`). Start with "Public API": every charge enters
   > there, and its arrows lead to the rest.

## Inventory

**Write it down** as a short list (in your reasoning or a scratch file, not in
the answer) before you design anything; done in the head, it gets skipped. For a large system this is most of the work.

1. **List the objects** the reader should come to know, from the source: parts,
   people, stores, steps, outcomes. Not files, unless files are the subject.
2. **Nest:** which objects are *part of* another? They go inside it and
   disappear from this screen. Ask of each: "would the reader miss it here, or
   only after opening its parent?"
3. **Group** the rest by meaning until every screen has at most six: by layer,
   by role, by stage, one principle per screen. Name each group; a group you
   cannot name is not a group. Alike things with one role (five plugins, nine
   tables) become one block whose drawing shows them together.
4. **Give each object a way to be shown:**

| What matters about the object | Show it as |
|---|---|
| What it is | a sign with its name (`kit:…`) |
| What it looks like, how it is laid out, how much there is | a drawing of your own |
| That something moves, changes, or happens in turns | an animated drawing; a story with a beginning and an end: a short video |
| That it has parts that work together | a diagram of its own inside (`children`); its card shows what it is, not the parts |
| Rules, reasons, code, numbers to look up | text (`details`) |

For example, "how TakeSix fits together" (24 objects, four on the top level):

| Object | Goes into | Shown as |
|---|---|---|
| Agent | top level | sign; opens into the parts below |
| Write, check, fix loop | Agent | **animation**: it happens in turns |
| Skill, script, MCP server | Agent | signs, text inside |
| The format | top level | sign; opens into drawings of the grid and of nesting |
| Viewer | top level | sign; opens into its parts |
| VS Code, Obsidian, wiki, chat… (6) | one group, "Where it opens" | one drawing of all six; a sign each inside |

**A card is a cover, not the contents.** It makes the reader recognise the thing
and want to open it; one picture, one thought. The depth of a diagram is in its
levels, never in one busy drawing: a screen holds six blocks so that it can be
taken in at once, and six drawings with six parts each are thirty-six again.

## Look or read

Decide for the document, and again for a block whose inside is different. Say
it in `meta`, so the checks fit: `"meta": { "takesix.mode": "show" }` or
`"explain"`. The inside of a block inherits it.

| | **show**: to look at | **explain**: to read |
|---|---|---|
| For | architecture, data flow, a data model, a device, an interface, a comparison, numbers, a talk or presentation | a document, rules, findings, a walk through code, a long answer; **always** for plans, to-do lists, checklists, agendas and tables of contents |
| A card | a drawing with the name on it, a few words in the caption | an icon (or a status), a title, one line |
| Text lives | in `details` | on the cards and in `details` |
| A card with text only | the exception: say why to yourself | normal |
| Read | `references/drawing.md` | `references/text.md` |

- Plans and contents are navigation: break the text into a clear hierarchy and
  leave it text. What is *inside* an item may still be drawn (the screen to be
  built, the layout of a board).
- The same subject can be either. "Explain the auth rules" is read; "show how
  auth works" is looked at. When in doubt about a system or a process: show.
- Parts of a `show` diagram that end in reasoning or code are read: that is
  what the `details` of a block are for.

## The format in brief

```json
{
  "takesix": "1.3",
  "title": "Payments service",
  "description": "From checkout to the bank",
  "meta": { "takesix.mode": "show" },
  "blocks": [
    {
      "id": "api", "at": "A2:B3", "title": "Public API", "figure": "kit:server Node.js",
      "children": [ { "id": "api-charge", "at": "B2:C3", "title": "Creates a charge", "figure": "kit:card POST /charges" } ]
    },
    {
      "id": "worker", "at": "E2:F3", "title": "Settlement", "figure": "kit:gear Worker",
      "details": "Runs every 5 minutes. Retries a failed transfer **three times**, then flags it."
    }
  ],
  "links": [ { "from": "api", "to": "worker", "label": "queue" } ]
}
```

- **Document:** `takesix`, `title`, `description`, `blocks` (≤6), `links`, and
  optionally `journeys` and `meta`.
- **Block:** `id` (unique in the whole document), `at`, `title`, and
  optionally `description`, `figure` (a drawing that fills the card),
  `icon` (an emoji, a character or a small SVG beside the title), `shape` (a
  flowchart symbol), `tone` (colour by meaning), `meta`, and either `children`
  (≤6) or `details` (Markdown text) — never both.
- **Place** (`at`, required): every level is a grid of 6 columns `A`–`F` and
  6 rows `1`–`6`. A block covers one cell (`"B3"`) or a rectangle, corners
  included (`"A1:C2"` is three columns wide, two rows tall). Blocks of one
  level must not overlap. The order of the array does not matter.
- **Link:** `from`, `to` (ids of two blocks of one level), optional `label`,
  `direction`: `forward` (default), `both`, `none`, and `style`: `solid`
  (default), `dashed`, `dotted`.
- **Journey** (for a talk, a tour, a walkthrough): `{ "id", "title", "steps": [...] }`
  in `journeys`. A step shows one screen: `{ "in": "<block id>" }` the screen
  inside a block, `{ "at": "<block id>" }` its level with the block outlined,
  `{}` the top level; optional `label` and `notes`
  (Markdown, speaker notes).
- **Headers:** the top level shows the document's `title` and `description`, an
  opened block shows its own. So a title must also work as a heading: "The
  viewer", not "Draws it"; "The job scheduler" under a drawing that says
  "Cron". No "Overview" block.

## Pick a blueprint

Each kind of screen has its own layout and its own rules for arrows. Read its
file before laying out; a block deeper down may take another one.

| The subject | Blueprint | File |
|---|---|---|
| A system, a codebase, infrastructure, a data model | Architecture: drawn nodes, layers along the request, a hub, a tree | `references/blueprints/architecture.md` |
| A talk, slides, a pitch | Presentation: one thought a screen, one large drawing | `references/blueprints/presentation.md` |
| Peers with no order: parts, domains, options | Basic blocks: centred, room between | `references/blueprints/basic.md` |
| A plan, a to-do list, an agenda | Plan: a staircase, text | `references/blueprints/plan.md` |
| An algorithm, a procedure with conditions and loops | Flowchart: ISO 5807 shapes, one main column | `references/blueprints/flowchart.md` |

When unsure, take basic blocks.

## Nesting

A block opens into children for one of two reasons, and they decide how the
children look.

1. **Grouping.** The things did not fit on the level above (more than six),
   or reading them is easier in groups. The children are more of the same,
   so they keep the parent level's blueprint: the same style, the same
   direction (a staircase stays a staircase going the same way, tiles stay
   tiles). Peers on one screen lay out their children alike, so the reader
   knows where they are without reading.
2. **Composition.** The block is a thing of its own, and its inside is
   another kind of content: a milestone holds tasks, a task holds a system,
   a service holds its algorithm. The children then take the blueprint that
   fits them.

**Text is the bottom of a branch.** A TakeSix diagram is read by opening
blocks; text is what is left when the reader has reached the end of a
branch: the code, the numbers, the reasoning. So long text goes to the
`details` of leaf blocks, and a block with children has only its one-line
`description` (see "Blocks or text" below).

Example of composition, an epic (`references/blueprints/epic.takesix.json`):

```
Epic: card payments                    plan: milestones as a staircase, status icons
└─ Build ⏳                            basic: the milestone's tasks as tiles
   └─ Payment API                      architecture: gateway → service → database, Stripe beside
      └─ Charge service                flowchart: request → Stripe → Approved? → save / decline
         └─ Save the charge            details: the SQL snippet and why it is idempotent
```

## Layout and links

**Layout: use the whole grid, and space is a tool**

The grid keeps its proportions: square cells when embedded in a chat, up to
twice as wide as tall on a large screen. Empty cells stay empty on screen, so where you leave space is as visible as where
you put a block. Each blueprint gives the shapes for its kind of diagram;
these rules hold for all of them.
- **Balance the screen.** Place the blocks as one composition: do not pack
  them into the top-left corner or leave half the screen empty, and do not
  try to fill every cell.
- **Size a block by what it has to say or show**: two columns and two rows for
  a sign with its name, three and more for a drawing with parts; text widths
  are in `references/text.md`.
  Give more only to the block the level is about (a tall or wide block draws
  the eye first), or when its text needs it. A block much bigger than its
  text reads as an empty box.
- **Put an empty cell between blocks linked by an arrow.** With a free column
  between them a horizontal arrow has room to read and room for its label; the
  same goes for a free row between blocks linked from top to bottom. Blocks
  that touch get a stub of an arrow and no label, and `validate` warns about
  them. A chain that does not fit one row with gaps (six one-column steps
  need eleven columns) wraps onto the next row with an empty row between,
  or splits into two groups.
- **Distance says how things relate.** Blocks that belong together sit close;
  separate groups get an empty column or row between them. Use it instead of
  extra boxes or links.

**Arrows on the grid**
- Arrows run straight between blocks that share a row or a column. Between
  blocks that share neither, an arrow leaves the side of one, turns in the gap
  beside it and runs level into the other, with rounded corners. A straight
  arrow with a block in its way goes around it: beside the column (the way
  back of a loop) or below the row, on the side without blocks.
- Arrows should not cross or run on top of each other, and a bent arrow must
  not have a third block in its way. Trace each link on your sketch; `validate` lists both as layout
  hints.
- Read order is left to right, then top to bottom. Put sources on the left (or
  top) and what they lead to on the right (or below). Only a loop in a
  flowchart goes back.

**Links: only where they matter**
- A link joins two blocks of one level. To connect parts deep inside two
  blocks, link those two blocks on the level they share and name the parts
  in a description; a link between levels is never drawn.
- How many arrows a level carries depends on the blueprint: a flowchart links
  every step, a plan almost none. Everywhere else, draw a link only when the
  relationship is the point, and keep about as many arrows as blocks.
- If two blocks depend on each other, use one `direction: "both"` link
  instead of two opposite arrows. In a sequence, link only consecutive blocks
  (1 → 2 → 3): a link that skips a step has the step in its way.
- Labels: an arrow across a free cell has room for a couple of words; an
  arrow between blocks that touch has none. Leave it unlabelled rather than
  overflow onto the cards, or move the blocks apart.
- `style: "dashed"` sets apart an optional or exceptional path; keep the main
  path solid.

**Colour**
- `tone` makes a block stand out for a reason: `accent` for the one block to
  look at first, `danger` for what is broken or a dead end, `warning` for a
  risk, `success` for the happy path or what is done. Most blocks stay
  neutral (leave `tone` out): when everything is coloured, nothing stands
  out.
- Colour only repeats what the text says (a reader may not tell colours
  apart): name the risk or the error in the title or description too.
- A colour of its own (`"#7a5af8"`) groups blocks by a category the names do
  not cover, like teams or domains; use a mid tone, and only a few of them.

## Editing an existing diagram

When asked to change a `.takesix.json`, edit the JSON in place, keep existing
ids (links and readers rely on them), then validate and render again. To make
room for a new block, move others with `at`; do not reuse an id.

## Reference

- `references/drawing.md` — signs, your own SVG, motion and video. **Read it
  for every `show` screen.**
- `references/text.md` — how much text fits a card, icons, blocks or text.
  Read it for every `explain` screen.
- `references/format.md` — the full format specification.
- `references/blueprints/` — one file per kind of diagram, and
  `epic.takesix.json`, an example of composition.
