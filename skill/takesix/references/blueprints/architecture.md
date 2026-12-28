# Blueprint: architecture

Use it for a system, a codebase, an infrastructure, a data model: what it consists of and
how data moves between the parts. Think of the levels of C4: the top level is
the system in its context (users, the system, the systems it talks to) or
its main layers; each level below opens one container or layer into its
components.

## The level

**Layers top to bottom, along the path of a request.** The thing that starts
the flow (users, clients) on top, then the layers it passes through, storage
at the bottom, with an empty row between layers so each arrow has room for
its label. Every hop of the request is a layer of its own, one below the
other: a gateway in front of the API goes under the clients, not beside them.
A cross-cutting concern (operations, security, observability)
stands beside the column, unlinked.

```
Layers with a concern beside            Hub: one centre, its neighbours
   A  B  C  D  E  F                        A  B  C  D  E  F
1  ·  cl cl ·  ·  ·                     1  n1 n1 ·  ·  n2 n2
2  ·  ·  ·  ·  ·  ·                     2  ·  ·  ·  ·  ·  ·
3  ·  pl pl ·  op op                    3  ·  h  h  h  h  ·
4  ·  ·  ·  ·  ·  ·                     4  ·  h  h  h  h  ·
5  ·  db db ·  ·  ·                     5  ·  ·  ·  ·  ·  ·
                                        6  n3 n3 ·  ·  n4 n4

Main block with helpers                 Tree: one part fans out
   A  B  C  D  E  F                        A  B  C  D  E  F
1  m  m  m  m  ·  h1                    1  ·  ·  ·  ·  c1 c1
2  m  m  m  m  ·  ·                     2  ·  ·  ·  ·  ·  ·
3  m  m  m  m  ·  h2                    3  r  r  ·  ·  c2 c2
4  ·  ·  ·  ·  ·  ·                     4  ·  ·  ·  ·  ·  ·
5  ·  ·  ·  ·  ·  h3                    5  ·  ·  ·  ·  c3 c3
```

- **Layers** suit services and web apps (the request path).
- **Hub** suits one central service, database or table with its neighbours
  around it.
- **Main block with helpers**: a tall or wide block draws the eye first; give
  it to the part the level is about, the helpers stay small beside it.
- **Tree** suits a gateway or a router that dispatches to several parts.

## Dividing into levels

Nesting is "consists of": a service holds its modules, a database its tables,
a layer its services. Parts never sit beside their whole on one level. Inside
a layer the parts are usually peers: lay them out as basic blocks, centred,
with room between. A chain inside a part (a queue between a scheduler and
workers) runs as a staircase, down and to the right.

## Arrows

Arrows are data flows, labelled with what travels or how: `HTTPS`, `SQL`,
`events`, `jobs`. A link joins two blocks of one level only: to show that a
module deep in the API writes to the database, link **API → Database** on the
level where both stand, and name the module in the API's description or
details. Keep about as many arrows as blocks; dependencies everyone knows
("everything logs") stay unlinked.

## Nodes

**Every node is a drawing with its name on it**, two columns by two rows, or one
row where arrows need the space (`"meta": { "takesix.mode": "show" }` on the document, see `drawing.md`): the
technology or product on the drawing, its role in the caption. `kit:…` signs
cover most of them. One sign per kind of part, the same on every level.

- A group of alike parts is one block whose drawing shows them together (six
  small signs with their names); it opens into one node each. Parts of different
  kinds are not drawn on their parent's card: it gets the sign of what it is.
- **The path of a request is motion.** Draw it once, animated, where the reader
  asks "how does it work?": as a wide block on the level where it happens, not
  over the whole architecture.
- Never draw the architecture itself inside one block: nodes are blocks and
  calls are links, so that a reader can open them.
- A leaf that is a board, a rack, a screen or a message gets a drawing of its
  own. Configuration, endpoints, schemas and code go to `details`.

## A data model

A hub: the central table (or a group, "Order and its lines", when it has more
tables of its own) in the middle, its neighbours around. A table is a sign with
its name (`person`, `card`, `truck` for what it holds, `table` when nothing
fits); the arrow runs the way its verb reads (customer "places" order, payment
"pays" order), dashed when optional. The columns are in the table's
`details`: name, type, key.

## A large system

Do the inventory on paper first (SKILL.md). With thirty services, the top level
is not the six most important ones but four to six **groups** everything
belongs to: by layer ("Edge", "Services", "Data"), by domain, or by who runs
them. Then mark each object: nested in which group, drawn as what, and which
two or three deserve more: a process worth an animation, a part complex enough
for a diagram of its own. The rest are signs with a line of text inside.

## Example

```json
{
  "takesix": "1.3",
  "title": "Online shop",
  "description": "Web and mobile apps, one API, one database",
  "meta": { "takesix.mode": "show" },
  "blocks": [
    { "id": "clients", "at": "B1:C2", "title": "Shoppers", "figure": "kit:phone Web and mobile" },
    { "id": "api", "at": "B3:C4", "title": "Orders, login", "figure": "kit:server REST API" },
    { "id": "db", "at": "B5:C6", "title": "Orders, stock", "figure": "kit:database PostgreSQL" },
    { "id": "ops", "at": "E3:F4", "title": "Watches it all", "figure": "kit:curve Grafana" }
  ],
  "links": []
}
```

Nodes two rows tall leave no free row for arrows between three layers, and a
longer path does not fit at all. Then turn right at the bottom, one-row nodes
with a wide drawing (a sign, the name and a side note next to it) above:

```
Four hops, then what the last one uses
   A  B  C  D  E  F
1  cl cl cl ·  op op     clients; operations beside, unlinked
2  ·  ·  ·  ·  ·  ·
3  gw gw gw ·  db db     gateway
4  ·  ·  ·  ·  db db
5  ap ap ap ·  q  q      API → database, API → queue
6  ap ap ap ·  q  q
```

**An external service used by one part only** (Stripe by billing, S3 by the
export worker) stands inside that part's parent, beside its user, with
"external" in the caption. One that several parts use stands on their level.

## Avoid

- A link from a nested module to a block of another level: it is never
  drawn. Link the blocks that contain them.
- One giant level with every service: group by layer or domain.
- An "External" or "Cloud services" block that lumps together parts of
  different layers (a payment API, object storage, monitoring): put each where
  it acts, object storage with storage at the bottom, monitoring beside.
- Infrastructure details (ports, env vars) on cards: they go to `details`.
- Arrows that point back up for responses: one arrow per flow, in the
  direction of the request.
