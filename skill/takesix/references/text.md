# Screens to read

For `explain` screens: documents, rules, findings, plans, to-do lists, tables
of contents. The value is the hierarchy: the gist on the cards, the rest one
click away. Do not decorate them with drawings; a `figure` earns its place only
when it says something the text cannot ("drawing.md").

- **Keep what the user wrote.** Numbers, names, limits and exceptions all
  survive, if not on a card then in `details`.
- **Do not invent what was not given.** With only the names of topics, put them
  in the `details` of their group instead of opening it into tiles with nothing
  inside, and tell the user which texts are missing.
- **A table of contents** (chapters in reading order) is full-width rows, one row tall, in reading order
  (`"A1:F1"`, `"A2:F2"`, …): scannable like a list.
- **Icons** are optional, one emoji per kind of thing, the same on every level
  (five different topics may have five icons), or a status: ✅ done, ⏳ in progress, ○ not started.

## How much text fits

- A card shows only icon, title, one line of description and what it opens
  into: "N more inside" for children, "Read" for text. Children are not
  previewed, so the title and description must say what is inside. The
  opened screen shows the block's whole description in its header.
- **Text must fit the block's size.** A card never shrinks its text: a
  description longer than the card holds is cut off with "…", and a long
  title pushes the description out. The budget is set by the narrowest place
  a diagram is shown: **embedded in a chat column, about 720px wide**, where
  the grid's cells are square. A laptop screen stretches the grid (up to
  2:1) and shows more, so text that fits the chat fits everywhere.

  What each width shows (characters on one line, with an icon beside the
  text, Cyrillic; Latin fits about 5% more):

  | Width (columns) | 1 | 2 | 3 | 4 | 5 | 6 |
  |---|---|---|---|---|---|---|
  | Shows | icon only | short title | title + description | ← | ← | ← |
  | Title, chars per line | — | 12 | 23 | 35 | 47 | 44 |
  | Description, chars per line | — | 15 | 30 | 45 | 57 | 57 |

  1. **One column: an icon, no text.** The card shows only its icon, large
     and centred; the title becomes a tooltip and the description is not
     shown. **Prefer it whenever the icon alone names the thing beyond
     doubt**: a reader who sees only the picture would say its title without
     hovering (🔒 for a lock, a phone, a database cylinder, a pump; ✅ ⏳ for
     a status). If the reader would have to guess (🎭 for smoke tests, 🔁
     for CI, 🐤 for a canary), give it two columns and a title instead.
     Always set an icon, and still name the thing in the parent's
     description or a link label.
  2. **Two columns: a short title**, one or two words (up to 12 characters
     on a line). Its description shows one line of about 15 characters:
     keep it to a few words or leave it out.
  3. **Three columns and wider: title and description** to the budget above.

  Lines by height (rows): a one-row card shows the title on one line and one
  line of description. Every extra row adds about five lines of description,
  and the title may then take two lines:

  | Height (rows) | 1 | 2 | 3 | 4 | 5 | 6 |
  |---|---|---|---|---|---|---|
  | Description lines | 1 | 6 | 11 | 16 | 21 | 26 |

  So a 3×1 card holds about 30 characters of description, a 3×2 card about
  180. If a block needs more, make it bigger or move text to `details`, not
  the text smaller. `validate` warns about every title and description over
  its budget, and about a one-column block without an icon.
- `description` is one short line. Anything longer — explanations, code,
  lists, caveats — goes into `details`: the block then opens into that text,
  on a screen of its own, instead of into blocks. It is a small Markdown subset:
  headings, paragraphs, `-` and `1.` lists, `code`, **bold**, *italic*, fenced
  code and `https` links. **No tables and no HTML**: they show as raw text.
  Write a table as a list (`- **0x01** Plant container`).

**Blocks or text: where the parent's text goes**
- A block opens either into child blocks (`children`) or into text
  (`details`), never both; `validate` rejects a block with both. When a block
  with children seems to need text of its own, try these in order:
  1. **Drop** text that only introduces the children ("This section covers…"):
     the screen header and the cards already say it.
  2. **Squeeze** an introductory thought into the block's `description`: it
     shows in full in the header of the opened screen.
  3. **Move** real content (constraints, a rationale, an example) into a child
     block of its own, named for what it says ("Constraints", "Why Postgres"),
     with the text in its `details`; or into the `details` of the children it
     is about.
  4. **Fold**: when the children are small (a title and a few words each),
     remove them and write what they say as this block's `details`.
- A text block is a leaf: it has no children. Give it a title and
  description that tell the reader what they will read.
