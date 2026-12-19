import { readFileSync } from 'node:fs'
import { isAbsolute, relative, resolve } from 'node:path'

// Ready signs in one style, for light and dark themes. A document under work
// may say `"figure": "kit:database PostgreSQL"`; drawFigures() puts the SVG in
// its place, so a drawn node costs an agent no more than an emoji.

/** Classes a drawing can use: lines, soft fill, accent, good, caution, bad, name, side note. */
export const KIT_STYLE =
  "<style>.l{stroke:#475569;stroke-width:3;fill:none;stroke-linejoin:round;stroke-linecap:round}.f{fill:#e2e8f0}.a{fill:#3d6aff}.g{fill:#30a46c}.w{fill:#f5a524}.x{fill:#e5484d}.t{fill:#1e293b;font:700 15px sans-serif;text-anchor:middle}.s{fill:#64748b;font:12px sans-serif;text-anchor:middle}@media (prefers-color-scheme:dark){.l{stroke:#a3b1c6}.f{fill:#334155}.t{fill:#f1f5f9}.s{fill:#94a3b8}}</style>"

/** Each sign in a box of 64 × 56. */
export const KIT: Record<string, string> = {
  server: "<rect class='f l' x='10' y='4' width='44' height='20' rx='4'/><rect class='f l' x='10' y='30' width='44' height='20' rx='4'/><circle class='g' cx='20' cy='14' r='3.5'/><circle class='g' cx='20' cy='40' r='3.5'/><path class='l' d='M32 14h13M32 40h13'/>",
  database: "<path class='f l' d='M12 12v32c0 5 9 8 20 8s20-3 20-8V12'/><ellipse class='f l' cx='32' cy='12' rx='20' ry='8'/><path class='l' d='M12 28c0 5 9 8 20 8s20-3 20-8'/>",
  queue: "<rect class='f l' x='2' y='14' width='60' height='28' rx='14'/><circle class='a' cx='18' cy='28' r='6'/><circle class='a' cx='33' cy='28' r='6'/><circle class='a' cx='48' cy='28' r='6'/>",
  browser: "<rect class='f l' x='4' y='6' width='56' height='44' rx='5'/><path class='l' d='M4 18h56'/><circle class='x' cx='12' cy='12' r='2.5'/><circle class='w' cx='20' cy='12' r='2.5'/><circle class='g' cx='28' cy='12' r='2.5'/>",
  phone: "<rect class='f l' x='19' y='2' width='26' height='52' rx='6'/><path class='l' d='M29 46h6'/>",
  laptop: "<rect class='f l' x='12' y='8' width='40' height='30' rx='4'/><path class='l' d='M4 46h56'/>",
  person: "<circle class='f l' cx='32' cy='16' r='11'/><path class='f l' d='M10 53c0-14 9-21 22-21s22 7 22 21'/>",
  robot: "<rect class='f l' x='12' y='16' width='40' height='32' rx='8'/><path class='l' d='M32 16V7M4 28v10M60 28v10'/><circle class='a' cx='32' cy='5' r='4'/><circle class='a' cx='24' cy='29' r='4'/><circle class='a' cx='40' cy='29' r='4'/><path class='l' d='M25 40h14'/>",
  cloud: "<path class='f l' d='M18 46a12 12 0 0 1-1-24 16 16 0 0 1 30-3 13.5 13.5 0 0 1 0 27z'/>",
  document: "<path class='f l' d='M16 3h22l12 12v38H16z'/><path class='l' d='M38 3v12h12M24 27h18M24 36h18M24 45h10'/>",
  json: "<path class='f l' d='M16 3h22l12 12v38H16z'/><path class='l' d='M38 3v12h12'/><path class='l' d='M29 24c-5 0-2 9-7 9 5 0 2 9 7 9M37 24c5 0 2 9 7 9-5 0-2 9-7 9'/>",
  package: "<path class='f l' d='M32 3l24 12v26L32 53 8 41V15z'/><path class='l' d='M8 15l24 12 24-12M32 27v26'/>",
  folder: "<path class='f l' d='M6 12h18l6 7h28v31H6z'/>",
  lock: "<path class='l' d='M20 26V17a12 12 0 0 1 24 0v9'/><rect class='f l' x='12' y='26' width='40' height='27' rx='5'/><circle class='a' cx='32' cy='39' r='4.5'/>",
  shield: "<path class='f l' d='M32 3l22 8v16c0 14-9 22-22 27C19 49 10 41 10 27V11z'/><path d='M22 28l8 8 13-15' stroke='#30a46c' stroke-width='5' fill='none' stroke-linecap='round' stroke-linejoin='round'/>",
  gear: "<circle cx='32' cy='28' r='19' fill='none' stroke='#8e8e93' stroke-width='9' stroke-dasharray='9 5.92'/><circle class='f l' cx='32' cy='28' r='16'/><circle class='a' cx='32' cy='28' r='6'/>",
  bell: "<path class='f l' d='M12 42c6-5 5-12 6-20a14 14 0 0 1 28 0c1 8 0 15 6 20z'/><path class='l' d='M27 49c2 4 8 4 10 0'/><circle class='x' cx='46' cy='11' r='7'/>",
  mail: "<rect class='f l' x='5' y='9' width='54' height='38' rx='4'/><path class='l' d='M6 13l26 20 26-20'/>",
  card: "<rect class='f l' x='4' y='9' width='56' height='38' rx='5'/><path d='M4 21h56' stroke='#3d6aff' stroke-width='7'/><path class='l' d='M12 37h14'/>",
  bars: "<rect class='a' x='10' y='30' width='11' height='20'/><rect class='a' x='27' y='19' width='11' height='31'/><rect class='a' x='44' y='6' width='11' height='44'/><path class='l' d='M3 52h58'/>",
  curve: "<path class='l' d='M6 4v48h54'/><path d='M12 42l12-12 11 7L56 10' stroke='#3d6aff' stroke-width='4' fill='none' stroke-linecap='round' stroke-linejoin='round'/>",
  clock: "<circle class='f l' cx='32' cy='28' r='24'/><path class='l' d='M32 13v15l10 7'/>",
  search: "<circle class='f l' cx='27' cy='23' r='18'/><path class='l' d='M40 37l15 15' stroke-width='5'/>",
  chip: "<path class='l' d='M22 2v10M32 2v10M42 2v10M22 44v10M32 44v10M42 44v10M6 20h8M6 36h8M50 20h8M50 36h8'/><rect class='f l' x='14' y='11' width='36' height='34' rx='4'/><rect class='a' x='25' y='21' width='14' height='14' rx='2'/>",
  react: "<g fill='none' stroke='#149eca' stroke-width='3'><ellipse cx='32' cy='28' rx='28' ry='11'/><ellipse cx='32' cy='28' rx='28' ry='11' transform='rotate(60 32 28)'/><ellipse cx='32' cy='28' rx='28' ry='11' transform='rotate(120 32 28)'/></g><circle cx='32' cy='28' r='5' fill='#149eca'/>",
  terminal: "<rect x='4' y='6' width='56' height='44' rx='5' fill='#1e293b' stroke='#64748b' stroke-width='3'/><path d='M14 19l9 8-9 8M30 37h16' stroke='#86efac' stroke-width='3.5' fill='none' stroke-linecap='round' stroke-linejoin='round'/>",
  book: "<path class='f l' d='M32 12C24 6 14 5 5 7v40c9-2 19-1 27 5 8-6 18-7 27-5V7c-9-2-19-1-27 5z'/><path class='l' d='M32 12v40'/>",
  chat: "<path class='f l' d='M10 6h44a5 5 0 0 1 5 5v24a5 5 0 0 1-5 5H30L17 52V40h-7a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5z'/><circle class='a' cx='20' cy='23' r='3.5'/><circle class='a' cx='32' cy='23' r='3.5'/><circle class='a' cx='44' cy='23' r='3.5'/>",
  globe: "<circle class='f l' cx='32' cy='28' r='24'/><ellipse class='l' cx='32' cy='28' rx='10' ry='24'/><path class='l' d='M8 28h48'/>",
  bucket: "<path class='f l' d='M9 14l7 36c8 4 24 4 32 0l7-36'/><ellipse class='f l' cx='32' cy='13' rx='23' ry='8'/>",
  table: "<rect class='f l' x='5' y='6' width='54' height='44' rx='4'/><path d='M6 10a3 3 0 0 1 3-3h46a3 3 0 0 1 3 3v9H6z' fill='#3d6aff'/><path class='l' d='M5 20h54M5 35h54M24 20v30'/>",
  tag: "<path class='f l' d='M22 10h34a4 4 0 0 1 4 4v28a4 4 0 0 1-4 4H22L4 28z'/><circle class='a' cx='20' cy='28' r='4'/>",
  truck: "<path class='f l' d='M3 10h34v30H3zM37 20h12l11 10v10H37z'/><circle class='a' cx='16' cy='43' r='6'/><circle class='a' cx='48' cy='43' r='6'/>",
  tick: "<circle class='g' cx='32' cy='28' r='23'/><path d='M21 28l8 9 15-17' stroke='#fff' stroke-width='6' fill='none' stroke-linecap='round' stroke-linejoin='round'/>",
  cross: "<circle class='x' cx='32' cy='28' r='23'/><path d='M23 19l18 18M41 19L23 37' stroke='#fff' stroke-width='6' stroke-linecap='round'/>",
}

const escape = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;')

/** A sign with a name under it, or alone. Long names get a smaller type. */
export function sign(piece: string, name = ''): string {
  const size = name.length > 22 ? 11 : name.length > 16 ? 13 : 15
  const label = name && `<text class='t' x='80' y='84'${size === 15 ? '' : ` style='font-size:${size}px'`}>${escape(name)}</text>`
  return `<svg viewBox='0 0 160 ${name ? 96 : 68}'>${KIT_STYLE}<g transform='translate(48 6)'>${KIT[piece]}</g>${label}</svg>`
}

/**
 * Puts drawings in place of their short forms, anywhere in a parsed document:
 * `kit:<sign> <name>` and `file:<path>.svg` (relative to `folder`, inside it;
 * not read when there is no folder). Changes `input`; says what it could not do.
 */
export function drawFigures(input: unknown, folder?: string): { drawn: number; problems: string[] } {
  const problems: string[] = []
  let drawn = 0
  const one = (figure: string, path: string): string => {
    const kit = /^kit:\s*(\S+)\s*([\s\S]*)$/.exec(figure.trim())
    if (kit) {
      if (Object.hasOwn(KIT, kit[1]!)) { drawn++; return sign(kit[1]!, kit[2]!.trim()) }
      problems.push(`error ${path}: no sign "${kit[1]}" in the kit; there are ${Object.keys(KIT).join(', ')}, or draw your own SVG`)
    }
    const file = /^file:\s*(.+\.svg)$/i.exec(figure.trim())
    if (file) {
      const full = folder === undefined ? undefined : resolve(folder, file[1]!)
      const inside = full && relative(folder!, full)
      if (!full || inside!.startsWith('..') || isAbsolute(inside!)) problems.push(`error ${path}: "${file[1]}" must be an SVG file next to the document`)
      else try { const svg = readFileSync(full, 'utf8').trim(); drawn++; return svg } catch { problems.push(`error ${path}: cannot read ${full}`) }
    }
    return figure
  }
  const walk = (blocks: unknown, path: string) => {
    if (!Array.isArray(blocks)) return
    blocks.forEach((block, i) => {
      if (!block || typeof block !== 'object') return
      if (typeof block.figure === 'string') block.figure = one(block.figure, `${path}/${i}/figure`)
      walk(block.children, `${path}/${i}/children`)
    })
  }
  walk((input as { blocks?: unknown } | null)?.blocks, '/blocks')
  return { drawn, problems }
}
