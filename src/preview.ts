import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import type { Block, TakeSixDocument } from '@takesix/core'
import { withPage } from './chrome.js'

/** The screens worth looking at: the top level and every block that opens, top down. */
export function screens(doc: TakeSixDocument): (string | null)[] {
  const out: (string | null)[] = [null]
  let level: Block[] = doc.blocks
  while (level.length) {
    const open = level.filter(b => b.children?.length || b.details)
    out.push(...open.map(b => b.id))
    level = level.flatMap(b => b.children ?? [])
  }
  return out
}

/** Pictures of a rendered page's screens (or `only` some of them, keeping their numbers); the files written, in order. */
export async function preview(page: string, ids: (string | null)[], folder: string, browser: string, dark: boolean, only?: string[]): Promise<string[]> {
  mkdirSync(folder, { recursive: true })
  return withPage(browser, { width: 1100, height: 760 }, async p => {
    await p.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' }, { name: 'prefers-reduced-motion', value: 'reduce' }] })
    const files: string[] = []
    for (const [i, id] of ids.entries()) {
      if (only && !only.includes(id ?? 'top')) continue
      // A new query each time: an address that differs only after # does not load the page again
      await p.send('Page.navigate', { url: `${pathToFileURL(page).href}?s=${i}${id === null ? '' : `#in=${encodeURIComponent(id)}`}` })
      await new Promise(r => setTimeout(r, 900))
      const file = join(folder, `${String(i).padStart(2, '0')}-${id === null ? 'top' : id.replace(/[^\w-]/g, '_')}.png`)
      writeFileSync(file, Buffer.from(await p.shot(), 'base64'))
      files.push(file)
    }
    return files
  })
}
