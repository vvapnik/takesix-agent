import { GRID_SIZE, formatIssues, levelAreas, lintLayout, type Area, type Block, type TakeSixDocument } from '@takesix/core'

/**
 * Layout advice for a valid document, one line each (arrows with a block in
 * their way, arrows that cross), with a heading; empty when there is none.
 */
export function layoutHints(doc: TakeSixDocument): string {
  const issues = formatIssues(lintLayout(doc))
  const text = [...gapHints(doc), ...textHints(doc), ...pictureHints(doc), ...busyHints(doc)]
  if (!issues && !text.length) return ''
  return `Layout hints (the document is valid, but these screens read worse):\n${[issues, ...text].filter(Boolean).join('\n')}\n`
}

// How much text a card shows on the reference screen, by the block's width
// in columns: characters on a line of the title and of the description. The
// reference is the narrowest place a diagram is shown in: embedded in a chat
// column, 720px wide, where the grid's cells are square. A laptop screen
// stretches the grid (up to 2:1) and fits more. Measured in the viewer with
// an icon beside the text, Cyrillic (a little wider than Latin) rounded down.
// A one-column block shows its icon only (index 0: no text).
const TITLE_CHARS = [0, 12, 23, 35, 47, 44]
const DESCRIPTION_CHARS = [0, 15, 30, 45, 57, 57]

// A drawing's caption is one line: the title, then what fits of the description
const CAPTION_CHARS = [0, 18, 28, 38, 52, 66]

/** Description lines a card of this size shows: one on a one-row card, about five more per extra row. */
const descriptionLines = (height: number) => 1 + 5 * (height - 1)

/**
 * Blocks whose title or description is longer than their card shows: the
 * viewer ends the description with "…". One `warning path: message` line each.
 */
export function textHints(doc: TakeSixDocument): string[] {
  const out: string[] = []
  const level = (blocks: Block[], path: string) => {
    const areas = levelAreas(blocks)
    blocks.forEach((block, i) => {
      const a = areas.get(block.id)
      if (a) {
        const size = `${a.width}×${a.height}`
        if (block.figure) {
          // One column or one row: the drawing alone, the text is a tooltip
          const fits = CAPTION_CHARS[a.width - 1]!
          // A description over children is also their screen's header, and cannot move to details
          const length = block.title.length + (block.children?.length ? 0 : block.description?.length ?? 0)
          if (a.width > 1 && a.height > 1 && length > fits) {
            out.push(`warning ${path}/${i}: The caption of "${block.id}" (${size}), ${block.children?.length ? 'its title,' : 'title and description together,'} has ${length} characters, about ${fits} fit under its drawing; shorten it or move the rest to details`)
          }
          if (block.children?.length) level(block.children, `${path}/${i}/children`)
          return
        }
        if (a.width === 1) {
          // Icon only: the title shows as a tooltip, the description not at all
          if (!block.icon) out.push(`warning ${path}/${i}/icon: "${block.id}" is one column wide and shows only its icon, but has none; give it an icon (an emoji or an SVG) or widen the block`)
          if (block.children?.length) level(block.children, `${path}/${i}/children`)
          return
        }
        const titleFits = TITLE_CHARS[a.width - 1]! * (a.height === 1 ? 1 : 2)
        if (block.title.length > titleFits) {
          out.push(`warning ${path}/${i}/title: Title of "${block.id}" (${size}) has ${block.title.length} characters, about ${titleFits} fit; shorten it or widen the block`)
        }
        const descriptionFits = DESCRIPTION_CHARS[a.width - 1]! * descriptionLines(a.height)
        const length = block.description?.length ?? 0
        if (length > descriptionFits) {
          out.push(`warning ${path}/${i}/description: Description of "${block.id}" (${size}) has ${length} characters, about ${descriptionFits} fit and the rest ends in "…"; shorten it${block.children ? '' : ', move the rest to details'} or widen the block`)
        }
      }
      if (block.children?.length) level(block.children, `${path}/${i}/children`)
    })
  }
  level(doc.blocks, '/blocks')
  return out
}

/** `meta` key that says how a document, or a block's inside, is meant: to be looked at or read. */
export const MODE_KEY = 'takesix.mode'
/** Most characters of titles and descriptions on one screen that is looked at. */
const SHOW_CHARS = 240

/**
 * Screens meant to be looked at (`meta: {"takesix.mode": "show"}` on the
 * document or a block, inherited downwards) that are text after all.
 */
export function pictureHints(doc: TakeSixDocument): string[] {
  const out: string[] = []
  const modeOf = (meta: Record<string, unknown> | undefined, inherited: unknown) => meta?.[MODE_KEY] ?? inherited
  const level = (blocks: Block[], path: string, name: string, mode: unknown) => {
    // A flowchart's shapes are its picture
    if (mode === 'show' && !blocks.some(b => b.shape)) {
      const drawn = blocks.filter(b => b.figure || b.icon?.trim().startsWith('<svg')).length
      if (drawn * 2 < blocks.length) {
        out.push(`warning ${path}: ${name} is meant to be looked at, but ${drawn} of its ${blocks.length} blocks have a drawing; give them a "figure" (kit:… or your own SVG), or mark the block "${MODE_KEY}": "explain" if its inside is for reading`)
      }
      const chars = blocks.reduce((n, b) => n + b.title.length + (b.description?.length ?? 0), 0)
      if (chars > SHOW_CHARS) out.push(`warning ${path}: ${name} has ${chars} characters on its cards, about ${SHOW_CHARS} is enough to look at; move text into details or into blocks inside`)
    }
    blocks.forEach((b, i) => {
      if (b.children?.length) level(b.children, `${path}/${i}/children`, `The screen "${b.title}"`, modeOf(b.meta, mode))
    })
  }
  level(doc.blocks, '/blocks', 'The top level', modeOf(doc.meta, undefined))
  return out
}

// Most labels (`<text>`) in one drawing, and in all drawings of one screen.
// Set between the approved examples and the first diagrams that were too full:
// a group of six alike signs with their names still passes.
const FIGURE_LABELS = 6
const LARGE_FIGURE_LABELS = 10
const LARGE_FIGURE_CELLS = 12
const SCREEN_LABELS = 20

/** Labels in a drawing: its `<text>` elements. Letters on chips and numbers on bars count too. */
const labels = (figure: string | undefined) => figure?.match(/<text[\s>]/g)?.length ?? 0

/**
 * Drawings that hold a diagram of their own instead of one thought, and
 * screens whose drawings together have too much to read.
 */
export function busyHints(doc: TakeSixDocument): string[] {
  const out: string[] = []
  const level = (blocks: Block[], path: string, name: string) => {
    const areas = levelAreas(blocks)
    let total = 0
    blocks.forEach((b, i) => {
      const n = labels(b.figure)
      total += n
      const a = areas.get(b.id)
      const most = a && a.width * a.height >= LARGE_FIGURE_CELLS ? LARGE_FIGURE_LABELS : FIGURE_LABELS
      if (n > most) {
        out.push(`warning ${path}/${i}/figure: The drawing of "${b.id}" has ${n} labels, at most ${most} can be taken in; a card is a cover: keep its one thought and make the named parts ${b.children?.length ? 'visible only in the blocks inside' : 'blocks inside (children), or move them to details'}`)
      }
    })
    if (total > SCREEN_LABELS) out.push(`warning ${path}: The drawings of ${name} have ${total} labels together, at most ${SCREEN_LABELS} can be taken in at once; simplify the fullest cards`)
    blocks.forEach((b, i) => {
      if (b.children?.length) level(b.children, `${path}/${i}/children`, `the screen "${b.title}"`)
    })
  }
  level(doc.blocks, '/blocks', 'the top level')
  return out
}

/**
 * Linked blocks that touch: no free column or row between them, so the arrow
 * is a stub with no room for a label. One `warning` line each.
 */
export function gapHints(doc: TakeSixDocument): string[] {
  // Every block's area and level, by id (ids are unique in the document)
  const placed = new Map<string, { area: Area; level: Block[] }>()
  const walk = (blocks: Block[]) => {
    const areas = levelAreas(blocks)
    for (const b of blocks) {
      const area = areas.get(b.id)
      if (area) placed.set(b.id, { area, level: blocks })
      if (b.children?.length) walk(b.children)
    }
  }
  walk(doc.blocks)
  const spans = (a0: number, a1: number, b0: number, b1: number) => a0 < b1 && b0 < a1
  const out: string[] = []
  ;(doc.links ?? []).forEach((link, i) => {
    const a = placed.get(link.from)
    const b = placed.get(link.to)
    if (!a || !b || a.level !== b.level) return
    const x = a.area, y = b.area
    const side = spans(x.row, x.row + x.height, y.row, y.row + y.height) && (x.col + x.width === y.col || y.col + y.width === x.col)
    const above = spans(x.col, x.col + x.width, y.col, y.col + y.width) && (x.row + x.height === y.row || y.row + y.height === x.row)
    if (side || above) {
      out.push(`warning /links/${i}: Arrow "${link.from}" → "${link.to}" joins blocks that touch; leave a free ${side ? 'column' : 'row'} between them so the arrow has room`)
    }
  })
  return out
}

/** Width of a cell in the sketch. */
const CELL = 10

/**
 * Every level as a text grid: each cell shows the id of the block covering it,
 * `·` an empty cell. Lets an agent check its placement before rendering.
 */
export function sketch(doc: TakeSixDocument): string {
  const out: string[] = []
  const level = (blocks: Block[], title: string, depth: number) => {
    const indent = '  '.repeat(depth)
    const grid = Array.from({ length: GRID_SIZE }, () => Array<string>(GRID_SIZE).fill('·'))
    for (const [id, a] of levelAreas(blocks)) {
      for (let r = a.row; r < a.row + a.height; r++) {
        for (let c = a.col; c < a.col + a.width; c++) grid[r]![c] = id.slice(0, CELL - 1)
      }
    }
    out.push(`${indent}${title}`)
    out.push(`${indent}    ${'ABCDEF'.split('').map(c => c.padEnd(CELL)).join('').trimEnd()}`)
    grid.forEach((row, r) => out.push(`${indent} ${r + 1}  ${row.map(c => c.padEnd(CELL)).join('').trimEnd()}`))
    for (const block of blocks) if (block.children?.length) level(block.children, block.title, depth + 1)
  }
  level(doc.blocks, doc.title, 0)
  return out.join('\n') + '\n'
}
