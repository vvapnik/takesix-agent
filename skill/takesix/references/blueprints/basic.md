# Blueprint: basic blocks

The default. Use it when the parts of the subject are peers and no order or
flow between them is the point: the parts of a document, the domains of a
business, the options of a comparison, the subtasks of a milestone. When
something flows (requests, steps, a plan), take another blueprint.

## The level

**Blocks gather around the middle of the grid, with room between them.** The
screen should look composed, not packed into a corner:

- about as much free space to the left as to the right, above as below;
- an empty row between rows of blocks, so the eye separates them;
- blocks as big as their text: a name alone takes two columns by one row; a
  name with a line, the usual case, three columns by one row: shorten the line
  to about 30 characters; only text that needs three lines or more two columns
  by two rows. A tall card with a line or two is an empty box. The text budget is in `text.md`.

Places by number of blocks (`·` is an empty cell):

```
3 blocks: one row in the middle      4 blocks: two by two
   A  B  C  D  E  F                     A  B  C  D  E  F
1  ·  ·  ·  ·  ·  ·                  1  ·  ·  ·  ·  ·  ·
2  ·  ·  ·  ·  ·  ·                  2  ·  a  a  b  b  ·
3  a  a  b  b  c  c                  3  ·  ·  ·  ·  ·  ·
4  ·  ·  ·  ·  ·  ·                  4  ·  c  c  d  d  ·

5 blocks: three over two             6 blocks: three by two
   A  B  C  D  E  F                     A  B  C  D  E  F
1  ·  ·  ·  ·  ·  ·                  1  ·  ·  ·  ·  ·  ·
2  a  a  b  b  c  c                  2  a  a  b  b  c  c
3  ·  ·  ·  ·  ·  ·                  3  ·  ·  ·  ·  ·  ·
4  ·  d  d  e  e  ·                  4  d  d  e  e  f  f
```

The places above are for names alone. With a line of text:

| Blocks | A line: 3×1 | Three lines and more: 2×2 |
|---|---|---|
| 3 | `B1:E1`, `B3:E3`, `B5:E5` | `A3:B4`, `C3:D4`, `E3:F4` |
| 4 | `A2:C2`, `D2:F2`, `A4:C4`, `D4:F4` | `B1:C2`, `D1:E2`, `B4:C5`, `D4:E5` |
| 5 | `A1:C1`, `D1:F1`, `A3:C3`, `D3:F3`, `B5:E5` | `A1:B2`, `C1:D2`, `E1:F2`, `B4:C5`, `D4:E5` |
| 6 | `A1:C1`, `D1:F1`, `A3:C3`, `D3:F3`, `A5:C5`, `D5:F5` | `A1:B2`, `C1:D2`, `E1:F2`, `A4:B5`, `C4:D5`, `E4:F5` |

Two blocks: `"B3:C3"` and `"D3:E3"`, or one above the other in `B:E`,
rows 2 and 4. One block alone means the level is not needed: fold it into
its parent.

## Dividing into levels

One principle per level: by kind, by domain, by part. A child level of a
basic block is basic too when it only groups more of the same (see nesting
in SKILL.md). Six is a ceiling, not a target: three blocks that each mean one
thing beat six where some are leftovers.

## Arrows

Few or none: peers are related by being on one screen. Draw an arrow only
when one block really uses or produces another, and then put an empty column
or row between the two blocks so the arrow and its label have room.

## Icons and text

An icon per kind of thing, the same icon for the same kind across levels.
Titles name the part; descriptions say what is in it, since children are not
previewed. Long text goes to `details` at the bottom of a branch.

## Drawings

Peers with a look (the parts of a device, rooms, screens, products, options to
compare) are a `show` screen: a `figure` each, drawn alike, with the same
`viewBox`, scale and line width, so the reader sees the differences (see
`drawing.md`). Topics of a document are an `explain` screen and stay text: tiles
when a reader picks any of them, full-width rows when the order of the document
matters (chapters).

## Example

```json
{
  "takesix": "1.3",
  "title": "Online shop data",
  "description": "Four domains; open one for its tables",
  "blocks": [
    { "id": "catalog", "at": "A2:C2", "icon": "◫", "title": "Catalog", "description": "Products, prices, stock" },
    { "id": "orders", "at": "D2:F2", "icon": "◫", "title": "Orders", "description": "Carts, orders, payments" },
    { "id": "people", "at": "A4:C4", "icon": "◫", "title": "Customers", "description": "Accounts and addresses" },
    { "id": "ship", "at": "D4:F4", "icon": "◫", "title": "Shipping", "description": "Parcels and carriers" }
  ]
}
```

## Avoid

- Blocks packed into the top-left corner, or one row of blocks in row 1.
- Every block as wide as its row: the screen reads as a list, not as parts.
- Arrows between every pair "because they are related".
- A seventh thing squeezed in as a one-column block: group instead.
