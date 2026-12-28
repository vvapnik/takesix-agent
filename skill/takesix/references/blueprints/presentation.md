# Blueprint: presentation

Use it for a talk, slides, a pitch, a demo: somebody speaks, the others look.
Nobody reads sentences while listening, so the screen shows and the speaker
tells. `"meta": { "takesix.mode": "show" }`. An agenda or a handout to read
later is a plan or plain text, not this.

## Inventory for a talk

Write the thoughts as one sentence each, in order. For every thought ask:
**what picture proves it, and does something happen in it?** Numbers become
a chart, a comparison becomes things side by side in one scale, a failure is
shown failing, "then" and "until" move (see "Motion" in `drawing.md`). A
thought with no picture is a sentence for the speaker's notes. The card shows
what the thought comes to ("nine days late"); how you got there is said by the
speaker, or is a screen inside.

## The levels

- **Top level: the talk at a glance.** Three to six parts, each 3×3 or 2×3 with
  a drawing of its one thought; "1 · The problem" as the caption. No arrows.
- **A part: one large drawing and up to two or three small ones.** Large means
  seen from the back row, not holding more: a second thought is a second screen.
  Not six equal cards. A part that shows a system (nodes and arrows) takes the
  architecture blueprint instead.

```
One thought, two supports               A comparison
   A  B  C  D  E  F                        A  B  C  D  E  F
1  m  m  m  m  s1 s1                    1  ·  ·  ·  ·  ·  ·
2  m  m  m  m  s1 s1                    2  o1 o1 o2 o2 o3 o3
3  m  m  m  m  s1 s1                    3  o1 o1 o2 o2 o3 o3
4  m  m  m  m  s2 s2                    4  o1 o1 o2 o2 o3 o3
5  m  m  m  m  s2 s2                    5  o1 o1 o2 o2 o3 o3
6  m  m  m  m  s2 s2                    6  ·  ·  ·  ·  ·  ·
```

- **Options to compare** look alike: the same drawing plan, the same size, the
  same place for pros and cons; the winner gets a green frame in its drawing.
- What a listener may ask for later (the query, the sources, the exact
  figures) is in `details`.

## The key moment moves

A talk has one moment the whole thing turns on: how it works, or what changed.
Make it an animated drawing on the card and a video of 5 to 20 seconds in its
`details`, which the speaker can pause.

## The words

The caption is the thought, in up to 18 characters on two columns, 28 on
three, 38 on four: "Nine days late", not "Failures". What the speaker says goes
to a **journey**, always: one step a screen (several
`at` steps only where the speaker stops at single cards; they outline a card,
they do not enlarge it), `notes` with what to say. The speaker moves with Space
or the arrow keys; nothing moves on by itself. The page keeps `notes` hidden until the speaker presses
N or the notes button of the journey's bar: tell the user. A video does not
start by itself: say so in the notes.

## Example

A part of "From cron jobs to a job queue":

```json
{
  "id": "problem", "at": "A1:C3", "title": "1 · The problem", "figure": "<svg …a clock, a red cross, 'cron fails without a sound'…>",
  "children": [
    { "id": "silent", "at": "A1:D6", "title": "Nine days late", "figure": "<svg …nine nights in a row, each with a cross; on the ninth a customer finds it…>", "details": "The nightly export to our biggest customer failed for nine days before they asked." },
    { "id": "crontab", "at": "E1:F3", "title": "Nobody owns it", "figure": "<svg …a long list, '40 jobs', hanging on '1 server'…>" },
    { "id": "overlap", "at": "E4:F6", "title": "Runs overlap", "figure": "<svg …animated: run 2 starts before run 1 ends, the overlap turns red…>" }
  ]
}
```

## Avoid

- Bullet points turned into cards. If the cards could be read aloud as the talk,
  nothing is shown.
- A slide drawn into a card: a heading, two panels, rows and a verdict in one
  `figure`. That is a screen with blocks.
- A sign where the thought needs a picture: a clock does not say "nine days".
- Six equal tiles on every screen (the top level may have them).
