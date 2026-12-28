import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, describe, expect, it } from 'vitest'
import { parseDocument, type TakeSixDocument } from '@takesix/core'
import { findBrowser, which } from '../src/chrome.js'
import { KIT, drawFigures, sign } from '../src/kit.js'
import { busyHints, pictureHints } from '../src/layout.js'
import { inlineMedia } from '../src/media.js'
import { screens } from '../src/preview.js'
import { recordVideo, videoSize } from '../src/video.js'

const dir = mkdtempSync(join(tmpdir(), 'takesix-drawings-'))
afterAll(() => rmSync(dir, { recursive: true, force: true }))

const doc = (blocks: unknown[], meta?: unknown) => ({ takesix: '1.3', title: 'T', blocks, ...(meta ? { meta } : {}) }) as unknown as TakeSixDocument

describe('the kit', () => {
  it('draws signs the format accepts, with the name escaped', () => {
    const names = Object.keys(KIT)
    for (const name of names) {
      const result = parseDocument(doc([{ id: 'a', at: 'A1:B2', title: 'A', figure: sign(name, 'R&D <x>') }]))
      expect(result.ok && result.issues, name).toEqual([])
    }
    expect(sign('server', 'R&D <x>')).toContain('R&amp;D &lt;x>')
  })

  it('is listed whole in the drawing guide', () => {
    const guide = readFileSync('skill/takesix/references/drawing.md', 'utf8')
    const list = /The signs:\n\n([\s\S]*?)\n\n/.exec(guide)![1]!
    expect(list.split(/,\s+/).map(s => s.trim()).sort()).toEqual(Object.keys(KIT).sort())
  })

  it('replaces the short forms at any depth', () => {
    writeFileSync(join(dir, 'own.svg'), "<svg viewBox='0 0 1 1'></svg>\n")
    const input = { blocks: [{ figure: 'kit:react React', children: [{ figure: 'file:./own.svg' }, { figure: '<svg/>' }] }] }
    expect(drawFigures(input, dir)).toEqual({ drawn: 2, problems: [] })
    expect(input.blocks[0]!.figure).toBe(sign('react', 'React'))
    expect(input.blocks[0]!.children[0]!.figure).toBe("<svg viewBox='0 0 1 1'></svg>")
  })

  it('says what it cannot draw', () => {
    const input = { blocks: [{ figure: 'kit:unicorn X' }, { figure: 'file:../out.svg' }, { figure: 'file:./none.svg' }] }
    const { drawn, problems } = drawFigures(input, dir)
    expect(drawn).toBe(0)
    expect(problems).toHaveLength(3)
    expect(problems[0]).toContain('/blocks/0/figure: no sign "unicorn"')
    expect(problems[1]).toContain('next to the document')
    expect(problems[2]).toContain('cannot read')
    // Without a folder nothing is read
    expect(drawFigures({ blocks: [{ figure: 'file:./own.svg' }] }).problems).toHaveLength(1)
  })
})

describe('pictureHints', () => {
  const text = (id: string, at: string) => ({ id, at, title: id })
  it('warns only about screens meant to be looked at', () => {
    const blocks = [text('a', 'A1:B2'), text('b', 'D1:E2')]
    expect(pictureHints(doc(blocks))).toEqual([])
    expect(pictureHints(doc(blocks, { 'takesix.mode': 'explain' }))).toEqual([])
    expect(pictureHints(doc(blocks, { 'takesix.mode': 'show' }))).toHaveLength(1)
  })

  it('is inherited, and switched off for a part that is read', () => {
    const part = (meta?: unknown) => ({ id: 'p', at: 'A1:B2', title: 'Part', figure: sign('gear', 'P'), children: [text('c', 'A1:B2')], ...(meta ? { meta } : {}) })
    expect(pictureHints(doc([part()], { 'takesix.mode': 'show' }))[0]).toContain('/blocks/0/children: The screen "Part"')
    expect(pictureHints(doc([part({ 'takesix.mode': 'explain' })], { 'takesix.mode': 'show' }))).toEqual([])
  })

  it('warns about long texts beside the drawings, and leaves flowcharts alone', () => {
    const show = { 'takesix.mode': 'show' }
    const long = { id: 'a', at: 'A1:F6', title: 'A', figure: sign('gear'), description: 'x'.repeat(260) }
    expect(pictureHints(doc([long], show))[0]).toContain('characters on its cards')
    expect(pictureHints(doc([{ id: 'a', at: 'A1:B1', title: 'Start', shape: 'terminator' }], show))).toEqual([])
  })
})

describe('busyHints', () => {
  const drawn = (id: string, at: string, labels: number, more = {}) => ({ id, at, title: id, figure: `<svg viewBox='0 0 160 96'>${"<text x='1' y='9'>A</text>".repeat(labels)}</svg>`, ...more })
  it('allows six labels in a drawing and ten in a large one', () => {
    expect(busyHints(doc([drawn('a', 'A1:B2', 6), drawn('b', 'A3:D5', 10)]))).toEqual([])
    const out = busyHints(doc([drawn('a', 'A1:B2', 7), drawn('b', 'A3:D5', 11)]))
    expect(out).toHaveLength(2)
    expect(out[0]).toContain('/blocks/0/figure: The drawing of "a" has 7 labels, at most 6')
    expect(out[1]).toContain('at most 10')
  })

  it('adds up a screen, not its levels', () => {
    const full = ['A1:B2', 'C1:D2', 'E1:F2', 'A3:B4'].map((at, i) => drawn(`b${i}`, at, 6))
    expect(busyHints(doc(full))[0]).toContain('24 labels together, at most 20')
    const inside = [drawn('p', 'A1:B2', 6, { children: full.slice(0, 3) })]
    expect(busyHints(doc(inside))).toEqual([])
    expect(busyHints(doc([drawn('p', 'A1:B2', 0, { children: full })]))[0]).toContain('/blocks/0/children: The drawings of the screen "p"')
  })
})

describe('inlineMedia', () => {
  it('writes local media into the page, and nothing else', () => {
    mkdirSync(join(dir, 'media'), { recursive: true })
    writeFileSync(join(dir, 'media/a.mp4'), 'film')
    const details = ['![A film](./media/a.mp4)', '![Out](../b.mp4)', '![Gone](./c.mp4)', '![Net](https://example.com/a.mp4)', '```', '![Code](./media/a.mp4)', '```'].join('\n')
    const { document, warnings } = inlineMedia(doc([{ id: 'a', at: 'A1:B2', title: 'A', details }]), dir)
    const lines = document.blocks[0]!.details!.split('\n')
    expect(lines[0]).toBe(`![A film](data:video/mp4;base64,${Buffer.from('film').toString('base64')})`)
    expect(lines.slice(1)).toEqual(details.split('\n').slice(1))
    expect(warnings).toHaveLength(2)
  })
})

describe('preview and video', () => {
  it('lists the screens worth a picture', () => {
    const ids = screens(doc([{ id: 'a', at: 'A1:B2', title: 'A', children: [{ id: 'b', at: 'A1:B2', title: 'B' }] }, { id: 'c', at: 'D1:E2', title: 'C' }]))
    expect(ids[0]).toBeNull()
    expect(ids).toContain('a')
    expect(ids).not.toContain('b')
  })

  it('keeps the proportions, in even numbers', () => {
    const size = videoSize("<svg viewBox='0 0 400 225'></svg>", 1280)
    expect(size).toEqual({ width: 1280, height: 720 })
  })

  const browser = findBrowser()
  const ffmpeg = which('ffmpeg')
  it.skipIf(!browser || !ffmpeg)('records what moves, and refuses what does not', async () => {
    const still = "<svg viewBox='0 0 40 20'><circle r='4'/></svg>"
    const moving = "<svg viewBox='0 0 40 20'><style>.m{animation:m 1s infinite}@keyframes m{to{transform:translate(30px,0)}}</style><circle class='m' r='4'/></svg>"
    const options = { seconds: 1, fps: 5, width: 320, dark: false }
    const out = join(dir, 'm.mp4')
    expect(await recordVideo(moving, out, browser!, ffmpeg!, options)).toBe(5)
    expect(statSync(out).size).toBeGreaterThan(500)
    await expect(recordVideo(still, join(dir, 's.mp4'), browser!, ffmpeg!, options)).rejects.toThrow('Nothing moves')
  }, 60_000)
})
