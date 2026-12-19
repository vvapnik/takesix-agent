import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { delimiter, join } from 'node:path'

// A headless browser over the DevTools protocol, without a dependency: the
// skill's script is one file. Only for looking at our own pages and drawings.

const CANDIDATES = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
  'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
]
const NAMES = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser', 'chrome', 'microsoft-edge']

/** A program on the PATH. */
export function which(name: string): string | undefined {
  for (const dir of (process.env.PATH ?? '').split(delimiter)) {
    for (const ext of process.platform === 'win32' ? ['.exe', ''] : ['']) {
      if (dir && existsSync(join(dir, name + ext))) return join(dir, name + ext)
    }
  }
  return undefined
}

/** Chrome, Chromium or Edge: `TAKESIX_BROWSER`, the usual places, the PATH. */
export function findBrowser(): string | undefined {
  const own = process.env.TAKESIX_BROWSER
  if (own) return existsSync(own) ? own : which(own)
  return CANDIDATES.find(p => existsSync(p)) ?? NAMES.map(which).find(Boolean)
}

export interface Page {
  send: (method: string, params?: object) => Promise<any>
  /** Runs an expression in the page and awaits it. */
  evaluate: (expression: string) => Promise<any>
  /** The page as a picture, base64. */
  shot: (format?: 'png' | 'jpeg') => Promise<string>
}

/** Longest wait for one answer of the browser. */
const ANSWER_MS = 30_000

const sleep = (ms: number) => new Promise(r => setTimeout(r, ms))

/** Opens a browser with one page of this size, runs `work`, closes it. */
export async function withPage<T>(browser: string, size: { width: number; height: number; scale?: number }, work: (page: Page) => Promise<T>): Promise<T> {
  const profile = mkdtempSync(join(tmpdir(), 'takesix-'))
  const sandbox = process.platform === 'linux' && process.getuid?.() === 0 ? ['--no-sandbox'] : []
  const child = spawn(browser, [
    '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run',
    '--no-default-browser-check', '--hide-scrollbars', '--mute-audio', ...sandbox, 'about:blank',
  ], { stdio: 'ignore' })
  let failed: Error | undefined
  child.on('error', e => { failed = e })
  child.on('exit', code => { failed ??= new Error(`the browser stopped (code ${code})`) })
  try {
    const portFile = join(profile, 'DevToolsActivePort')
    let port = ''
    for (let i = 0; i < 150 && !port; i++) {
      if (failed) throw failed
      await sleep(100)
      if (existsSync(portFile)) port = readFileSync(portFile, 'utf8').split('\n')[0]!.trim()
    }
    if (!port) throw new Error('the browser did not start')
    const targets = await (await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(ANSWER_MS) })).json() as { type: string; webSocketDebuggerUrl: string }[]
    const socket = new WebSocket(targets.find(t => t.type === 'page')!.webSocketDebuggerUrl)
    await new Promise((ok, bad) => { socket.onopen = ok; socket.onerror = () => bad(new Error('no connection to the browser')) })
    let id = 0
    const waiting = new Map<number, { ok: (v: any) => void; bad: (e: Error) => void }>()
    socket.onmessage = e => {
      const m = JSON.parse(String(e.data))
      const w = waiting.get(m.id)
      if (!w) return
      waiting.delete(m.id)
      if (m.error) w.bad(new Error(m.error.message)); else w.ok(m.result)
    }
    socket.onclose = () => { for (const w of waiting.values()) w.bad(new Error('the browser closed')) }
    const send: Page['send'] = (method, params = {}) => new Promise((ok, bad) => {
      const call = ++id
      // A page that stopped answering must not stop the agent too
      const timer = setTimeout(() => { waiting.delete(call); bad(new Error(`the browser did not answer (${method}); run the command again`)) }, ANSWER_MS)
      waiting.set(call, {
        ok: v => { clearTimeout(timer); ok(v) },
        bad: e => { clearTimeout(timer); bad(e) },
      })
      socket.send(JSON.stringify({ id: call, method, params }))
    })
    await send('Emulation.setDeviceMetricsOverride', { width: size.width, height: size.height, deviceScaleFactor: size.scale ?? 1, mobile: false })
    const page: Page = {
      send,
      evaluate: async expression => {
        const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true })
        if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
        return r.result.value
      },
      shot: async (format = 'png') => (await send('Page.captureScreenshot', { format, ...(format === 'jpeg' ? { quality: 95 } : {}) })).data,
    }
    const result = await work(page)
    await send('Browser.close').catch(() => {})
    socket.close()
    return result
  } finally {
    child.kill()
    await sleep(200)
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 }) } catch { /* left in the temp folder */ }
  }
}
