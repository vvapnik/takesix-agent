import { readFileSync, statSync } from 'node:fs'
import { extname, isAbsolute, relative, resolve } from 'node:path'
import type { Block, TakeSixDocument } from '@takesix/core'

const TYPES: Record<string, string> = {
  '.mp4': 'video/mp4', '.webm': 'video/webm', '.mov': 'video/quicktime', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp', '.svg': 'image/svg+xml',
}
/** Largest file put into the page. */
export const MAX_INLINE_MB = 10

/**
 * The document with its local videos and pictures (`![caption](./media/a.mp4)`
 * lines in details) written into it, so the page stays one file. Files
 * outside the document's folder are left alone, with a warning.
 */
export function inlineMedia(doc: TakeSixDocument, folder: string): { document: TakeSixDocument; warnings: string[] } {
  const warnings: string[] = []
  const text = (details: string, id: string) => {
    let code = false
    return details.split('\n').map(line => {
      if (/^\s*```/.test(line)) code = !code
      const m = code ? null : /^(\s*!\[[^\]]*\]\()([^()\s]+)(\)\s*)$/.exec(line)
      if (!m || /^[a-z][a-z\d+.-]*:|^\/\//i.test(m[2]!)) return line
      const file = resolve(folder, decodeURIComponent(m[2]!.replace(/[?#].*$/, '')))
      const inside = relative(folder, file)
      const type = TYPES[extname(file).toLowerCase()]
      const skip = (why: string) => { warnings.push(`warning "${id}": ${m[2]} ${why}`); return line }
      if (inside.startsWith('..') || isAbsolute(inside)) return skip('is outside the document\'s folder, so the page will not show it')
      if (!type) return skip('is not a video or a picture')
      try {
        if (statSync(file).size > MAX_INLINE_MB * 1024 * 1024) return skip(`is larger than ${MAX_INLINE_MB} MB: keep it next to the page at the same path`)
        return `${m[1]}data:${type};base64,${readFileSync(file).toString('base64')}${m[3]}`
      } catch {
        return skip('not found')
      }
    }).join('\n')
  }
  const walk = (blocks: Block[]): Block[] => blocks.map(b => ({
    ...b,
    ...(b.details !== undefined ? { details: text(b.details, b.id) } : {}),
    ...(b.children ? { children: walk(b.children) } : {}),
  }))
  return { document: { ...doc, blocks: walk(doc.blocks) }, warnings }
}
