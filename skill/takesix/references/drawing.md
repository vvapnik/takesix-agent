# Drawing

A `figure` fills its card at any size, keeps its proportions and shows the
block's `title` under it as a caption. Three ways to make one, cheapest first.

## The card is a cover

One picture, one thought. The reader sees up to six cards at once and gives each
a second; whoever wants more opens it. Before drawing, sort what you know about
the block:

- **On the card:** the one thing to remember. The result, not the calculation;
  the thing, not its parts.
- **A block of its own:** every part that has a name and could be talked about
  separately. If you are about to write a fourth label into a drawing, or an
  arrow between named parts, you are drawing `children`: make them blocks and
  links, which a reader can open.
- **`details` or speaker notes:** numbers, conditions, exceptions, the example
  worked through.

**The card of a block with children shows what it is, not what is inside.** The
same parts drawn on the card and again as blocks say everything twice. The one
exception is a group of alike things: up to six small signs, nothing between
them.

| Too full | Unfolded |
|---|---|
| "Deploy": a commit → build → tests → approval → three servers, with labels, on one 3×2 card | The card: one package with a tick. Inside: "Build" → "Tests" → "Approval" → "Servers", blocks with links |
| "Is the new pump better?": six test runs with their readings, two averages, the verdict | The card: two bars, "−30 % power". Inside: the runs as blocks; the arithmetic in `details` |
| "Warehouse": every aisle with its shelves and the names of the goods | The card: one shelf with boxes, no names. Inside: a block for each aisle |

Many shapes can still be one picture: forty identical boxes and an empty shelf say
"too much of one thing". Forty boxes to tell apart do not.

## A node: a sign with a name

**The reader recognises a node by its picture and understands it by the word
on it.** A molecule alone is pretty; a molecule that says "React" is clear at
once. So every node has both, and a short caption below says its role here.

```json
{ "at": "A1:B2", "figure": "kit:react React", "title": "The interface" }
{ "at": "A4:B5", "figure": "kit:database PostgreSQL", "title": "Orders, customers" }
```

`kit:<sign> <name>` is replaced by a ready SVG when you validate. The signs:

server, database, queue, browser, phone, laptop, person, robot, cloud,
document, json, package, folder, lock, shield, gear, bell, mail, card, bars,
curve, clock, search, chip, react, terminal, book, chat, globe, bucket, table,
tag, truck, tick, cross

- **On the drawing: what it is** (a product, a technology, a proper name, up to
  about 20 characters). **In the caption: what it does here**, up to 18
  characters on two columns, 28 on three, title and description together: on two
  columns usually the title alone. Never the same words twice. A block with
  children may keep a longer `description`: it is the header of its screen, the
  card shows what fits.
- **When the name is the only good title** (a table, a person, a product with
  nothing more to say), keep it in one place: one row tall with the name on the
  drawing (no caption shows), or two rows with `kit:<sign>` and no name.
- Two nodes of one kind take the same sign; different kinds take different
  ones. If no sign fits, draw your own in the same style rather than take a
  wrong one: a wrong picture misleads more than none.
- Two columns by two rows is the normal size of a node. One row tall or one
  column wide shows no caption; the name on the drawing still does.

## A drawing of your own

When the thing has a look, an amount or an arrangement: a device and its ports,
a floor plan, a screen, a packet's fields, nine failed nights in a row, two
runs that overlap, before and after. Put the SVG into `figure`, or write it to a
file next to the document and say `"figure": "file:./drawings/board.svg"`. `validate` puts the
SVG in its place; after changing the file, write `file:…` there again.

**Easy on the eye.** The reader should get it in a second.
- One idea a drawing. If you need a second sentence to say what it shows, make
  two blocks.
- A node: up to about seven simple shapes. A large drawing may have more shapes,
  not more ideas, and then it is the only such one on its screen.
- Two or three colours, flat, no shadows or gradients. Thick lines (3), round
  ends, air around the parts.
- Few words inside: usually one to three labels, a name or a key number.
  Letters on chips and numbers on bars are labels too. `validate` warns above
  six in a drawing (ten in a large one, 12 cells and more) and above twenty on a
  screen; that is the limit, not the aim. Sentences go to `details`.
- It must **say something**: what, how many, where, in which order. A picture
  that only decorates the title is a lie about its importance.
- Draw only what the source says. Shapes, counts and values are claims like
  sentences; values you made up to show how something works carry the word
  "example" (or "not to scale") in the drawing, and the user is told.
- Boxes joined by arrows are not a drawing: they are blocks and links, which a
  reader can open.

**Size.** The `viewBox` by the size of the block: 2×2 `0 0 160 96`, 2×3
`0 0 200 170`, 3×3 `0 0 300 200`, 4×2 `0 0 400 180`, 4×6 `0 0 400 330`. Text is at
least 12 in these units, names 15 and more. Beside signs of the kit use their
box, `0 0 160 96`: the sign within 48–112 across and 6–62 down, the name at
`x='80' y='84'`.

**Style.** The same as the signs, so a screen looks like one hand made it:

```
<svg viewBox='0 0 400 240'><style>.l{stroke:#475569;stroke-width:3;fill:none;stroke-linejoin:round;stroke-linecap:round}.f{fill:#e2e8f0}.a{fill:#3d6aff}.g{fill:#30a46c}.w{fill:#f5a524}.x{fill:#e5484d}.t{fill:#1e293b;font:700 15px sans-serif;text-anchor:middle}.s{fill:#64748b;font:12px sans-serif;text-anchor:middle}@media (prefers-color-scheme:dark){.l{stroke:#a3b1c6}.f{fill:#334155}.t{fill:#f1f5f9}.s{fill:#94a3b8}}</style>…</svg>
```

`l` line, `f` soft fill (`class='f l'` for a part), `a` the accent, `g` good, `w`
caution, `x` bad, `t` a name, `s` a side note. Leave the background transparent;
write white text only on `a`, `g`, `x` fills and dark text (`fill:#1e293b`, not
`t`, which turns light in the dark theme) on `w`.

Example, "before and after" for a 4×6 block:

```
<path class='l' d='M70 20v170h310'/><rect class='x' x='110' y='30' width='90' height='160' rx='4'/><rect class='g' x='250' y='182' width='90' height='8' rx='2'/><text class='t' x='295' y='168' style='font-size:22px'>&lt; 10 min</text><text class='t' x='155' y='216'>before</text><text class='t' x='295' y='216'>after</text>
```

**Strict XML**, or the drawing shows nothing: close every tag, quote every
attribute (single quotes save escaping in JSON), `&amp;` and `&lt;` in text. No
scripts, `on…` handlers, links or outside files; at most 16,384 characters.

## Motion

**If the point is that something moves, changes or happens in turns, you must
show it moving.** A request through a system, a retry, a lock, a state machine,
a mechanism, growth, a before that becomes an after. Words like "then",
"until", "while", "again" in your description are the sign.

Simple, schematic, geometric: a dot runs along a line, a bar grows, a block
changes colour. The scene stands still; one to three things move.

**In the card: an animated SVG.** CSS `@keyframes` inside its `<style>`, a
loop of 4 to 10 seconds:

```
<svg viewBox='0 0 400 160'><style>….m{animation:go 6s ease-in-out infinite}@keyframes go{0%,15%{transform:translate(110px,80px)}60%,to{transform:translate(290px,80px)}}</style>…<path class='l' d='M110 80h180'/><circle class='a m' r='9'/></svg>
```

- The first frame of a card must make sense on its own (a printout, a reader
  with motion turned off): start from the finished picture and hold it a moment (a dot on its way: all
  of the way drawn, the dot anywhere).
  A video starts at its beginning instead.
- Place moving parts at `0 0` and move them with `transform`.
- One animation a screen. Nothing blinks.

**A story with a beginning and an end: a video.** Assembly, a scenario, a
change over weeks; above all in a presentation. 5 to 20 seconds. Write it as a
longer animated SVG in a file, `viewBox='0 0 640 300'` or wider, with the words on top: the player's controls cover
the bottom quarter. Then record it:

```bash
node <this-skill-dir>/scripts/takesix.mjs video media/queue.svg -o media/queue.mp4 --seconds 10
```

and show it on a line of its own in the block's `details`, with what to notice
as the caption: `![Two workers never take the same row](./media/queue.mp4)`. The
card in front of it gets a still or animated `figure` of the same scene.
`render` puts the file into the page.

If the script says that a browser or ffmpeg is missing (exit code 3), keep the
animated drawing and tell the user that no video was made. Never link a video
that does not exist.

## Pictures and videos the user has

A photo of the board, a screen recording, a demo: use the same line in
`details`, with a path relative to the document, an `https:` link, or a
YouTube, Vimeo or Loom page. Link only media that the user gave you or that you
saw exist.
