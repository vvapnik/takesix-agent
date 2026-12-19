import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'
import { formatIssues, parseDocument, type TakeSixDocument } from '@takesix/core'
import { layoutHints, sketch } from './layout.js'
import { standaloneHtml } from '@takesix/react/standalone'
import { summarize } from './summary.js'
import { creditFromEnv, withCredit } from './credit.js'
import { findBrowser, which } from './chrome.js'
import { drawFigures } from './kit.js'
import { inlineMedia } from './media.js'
import { preview, screens } from './preview.js'
import { recordVideo } from './video.js'

const USAGE = `Usage:
  takesix validate <file.json>              check a document, list problems with paths
  takesix sketch <file.json>                print every level's 6×6 grid as text
  takesix render <file.json> [-o out.html] [--no-credit]
                                            validate, then write one self-contained HTML page
                                            (--no-credit: without the small "Made with TakeSix" link)
  takesix preview <file.json> [-o folder] [--dark] [--only id,id]
                                            a PNG of every screen, to check the drawings by eye
                                            (needs Chrome, Chromium or Edge)
  takesix video <drawing.svg> [-o out.mp4] [--seconds 8] [--fps 25] [--width 1280] [--dark]
                                            an animated SVG as a video (needs a browser and ffmpeg)`

function load(file: string) {
  let text: string
  try {
    text = readFileSync(file, 'utf8')
  } catch (e) {
    console.error(`Cannot read ${file}: ${(e as Error).message}`)
    process.exit(2)
  }
  // Short forms of drawings (kit:…, file:…) become SVG, in the file too
  try {
    const raw = JSON.parse(text)
    const { drawn, problems } = drawFigures(raw, dirname(resolve(file)))
    if (problems.length) {
      console.error(`${file}: some drawings are missing. Fix these and run again:\n${problems.join('\n')}`)
      process.exit(1)
    }
    if (drawn) {
      text = JSON.stringify(raw, null, 2) + '\n'
      writeFileSync(file, text)
      console.error(`Drew ${drawn} figure${drawn === 1 ? '' : 's'} into ${file}`)
    }
  } catch { /* not JSON: parseDocument says what is wrong */ }
  const result = parseDocument(text)
  if (!result.ok) {
    console.error(`${file}: invalid takesix document. Fix these and run again:`)
    console.error(formatIssues(result.issues))
    process.exit(1)
  }
  if (result.issues.length) console.error(formatIssues(result.issues))
  // Advice belongs to the checking step; repeating it at every step is noise
  const hints = command === 'validate' ? layoutHints(result.document) : ''
  if (hints) console.error(hints.trimEnd())
  return result.document
}

const [command, file, ...rest] = process.argv.slice(2)
if (command === '--help' || command === '-h' || command === 'help') {
  console.log(USAGE)
  process.exit(0)
}
if (!command || !file || !['validate', 'sketch', 'render', 'preview', 'video'].includes(command)) {
  console.error(USAGE)
  process.exit(2)
}

/** The value after an option, e.g. `-o out.html`. */
function option(name: string): string | undefined {
  const i = rest.indexOf(name)
  return i >= 0 ? rest[i + 1] : undefined
}
/** Exit code 3: this machine lacks a program; the caller can go on without. */
function needs(program: string | undefined, what: string, instead: string): string {
  if (program) return program
  console.error(`${what} not found on this machine. ${instead}`)
  process.exit(3)
}
function page(doc: TakeSixDocument): string {
  const { document, warnings } = inlineMedia(doc, dirname(resolve(file!)))
  if (warnings.length) console.error(warnings.join('\n'))
  return withCredit(standaloneHtml(document), !rest.includes('--no-credit') && creditFromEnv())
}

if (command === 'video') {
  const instead = 'Keep the animated SVG as the block\'s "figure" and tell the user that no video was made.'
  const browser = needs(findBrowser(), 'Chrome, Chromium or Edge', instead)
  const ffmpeg = needs(which('ffmpeg'), 'ffmpeg', instead)
  const number = (name: string, fallback: number, max: number) => {
    const n = Number(option(name) ?? fallback)
    if (n > 0 && n <= max) return n
    console.error(`${name} must be a number from 1 to ${max}`)
    process.exit(2)
  }
  const seconds = number('--seconds', 8, 60)
  const out = resolve(option('-o') ?? file.replace(/\.svg$/, '') + '.mp4')
  try {
    mkdirSync(dirname(out), { recursive: true })
    const frames = await recordVideo(readFileSync(file, 'utf8'), out, browser, ffmpeg,
      { seconds, fps: number('--fps', 25, 60), width: number('--width', 1280, 1920), dark: rest.includes('--dark') })
    console.log(`OK: ${frames} frames, ${seconds} s, ${Math.ceil(statSync(out).size / 1024)} KB\nWrote ${out}`)
  } catch (e) {
    console.error((e as Error).message)
    process.exit(1)
  }
  process.exit(0)
}

const doc = load(file)
const base = join(dirname(file), basename(file).replace(/(\.takesix)?\.json$/, ''))
if (command === 'validate') {
  console.log(`OK: ${summarize(doc)}`)
} else if (command === 'sketch') {
  process.stdout.write(sketch(doc))
} else if (command === 'preview') {
  const browser = needs(findBrowser(), 'Chrome, Chromium or Edge', 'Check the drawings by their numbers instead.')
  const temp = mkdtempSync(join(tmpdir(), 'takesix-page-'))
  try {
    const html = join(temp, 'page.html')
    writeFileSync(html, page(doc))
    const files = await preview(html, screens(doc), resolve(option('-o') ?? base + '-preview'), browser, rest.includes('--dark'), option('--only')?.split(','))
    console.log(`Wrote ${files.length} pictures:\n${files.join('\n')}`)
  } catch (e) {
    console.error((e as Error).message)
    process.exitCode = 1
  } finally {
    rmSync(temp, { recursive: true, force: true })
  }
} else {
  const out = resolve(option('-o') ?? base + '.html')
  writeFileSync(out, page(doc))
  console.log(`OK: ${summarize(doc)}\nWrote ${out}`)
}
