import { spawn } from 'node:child_process'
import { figureProblems } from '@takesix/core'
import { withPage } from './chrome.js'

export interface VideoOptions { seconds: number; fps: number; width: number; dark: boolean }

/** Width and height of the video for a drawing's viewBox; even numbers, as the encoder wants. */
export function videoSize(svg: string, width: number): { width: number; height: number } {
  const box = /\sviewBox\s*=\s*["']([^"']+)["']/.exec(svg)![1]!.trim().split(/[\s,]+/).map(Number)
  const even = (n: number) => Math.max(2, 2 * Math.round(n / 2))
  return { width: even(width), height: even((width * box[3]!) / box[2]!) }
}

/**
 * An animated SVG (CSS or SMIL) as an mp4: the page stands still at every
 * frame's time, so a slow machine still gives a smooth video.
 */
export async function recordVideo(svg: string, out: string, browser: string, ffmpeg: string, options: VideoOptions): Promise<number> {
  const problems = figureProblems(svg)
  // A video is not carried in the document: its source may be longer
  const real = problems.filter(p => !/characters, at most/.test(p))
  if (real.length) throw new Error(`The SVG ${real.join('; ')}`)
  const size = videoSize(svg, options.width)
  const markup = svg.trim().replace('<svg', `<svg width="${size.width}" height="${size.height}"`)
  const html = `<!doctype html><meta name="color-scheme" content="${options.dark ? 'dark' : 'light'}"><style>html,body{margin:0;background:${options.dark ? '#1a222c' : '#fff'}}svg{display:block}</style>${markup}`
  return withPage(browser, size, async page => {
    await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: options.dark ? 'dark' : 'light' }] })
    const { frameTree } = await page.send('Page.getFrameTree')
    await page.send('Page.setDocumentContent', { frameId: frameTree.frame.id, html })
    const moving = await page.evaluate(`document.fonts.ready.then(()=>{const s=document.querySelector('svg');s.pauseAnimations();window.__a=document.getAnimations();__a.forEach(a=>a.pause());return __a.length+s.querySelectorAll('animate,animateTransform,animateMotion,set').length})`)
    if (!moving) throw new Error('Nothing moves in this SVG: add CSS @keyframes or <animate>')
    const encoder = spawn(ffmpeg, ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(options.fps), '-c:v', 'mjpeg', '-i', '-',
      '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', out], { stdio: ['pipe', 'ignore', 'pipe'] })
    let complaint = ''
    encoder.stderr.on('data', d => { complaint += d })
    encoder.stdin.on('error', () => { /* reported by the exit code */ })
    const done = new Promise<number | null>((ok, bad) => { encoder.on('close', ok); encoder.on('error', bad) })
    const frames = Math.round(options.seconds * options.fps)
    for (let i = 0; i < frames; i++) {
      const t = i / options.fps
      await page.evaluate(`(()=>{__a.forEach(a=>{a.currentTime=${t * 1000}});document.querySelector('svg').setCurrentTime(${t})})()`)
      const picture = Buffer.from(await page.shot('jpeg'), 'base64')
      if (!encoder.stdin.write(picture)) await Promise.race([new Promise(r => encoder.stdin.once('drain', r)), done])
    }
    encoder.stdin.end()
    if (await done !== 0) throw new Error(`ffmpeg: ${complaint.trim() || 'failed'}`)
    return frames
  })
}
