/**
 * The pencil line: one SVG path per section, drawn with stroke-dashoffset as the visitor scrolls.
 * Reference build: the “pencil line” motion study. Numbers carried over from it:
 *  - the pen follows a point 62% down the screen (70% on phones)
 *  - drawn += (target − drawn) · (1 − 0.78^(dt/16.7)); the target never goes back
 *    (0.86 in the study felt laggy on real devices, so the pen catches up faster)
 *  - no SVG filter on the stroke: the graphite texture forced a full repaint of each
 *    section on every frame, which made scrolling slow and the edge jagged
 *  - a running maximum of y lets loops draw whole
 *  - the signature (“Mubarak”) writes at no more than 0.75 px per ms
 *  - reduced motion: the line is simply there, complete, with no pen tip
 */
type Line = {
  p: SVGPathElement
  len: number
  rm: number[] // running max of page y at N+1 samples
  N: number
  drawn: number
  target: number
  shown: number // last dashoffset written, to skip needless style writes
  sig?: number // length where the signature starts
  pageXY: (l: number) => [number, number]
}

import {buildSmallLines} from './small-line'

const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const NS = 'http://www.w3.org/2000/svg'
let lines: Line[] = []
const nib = document.createElement('div')
nib.className = 'nib'
nib.setAttribute('aria-hidden', 'true')
document.body.append(nib)

function visible(p: SVGPathElement) {
  return (p.closest('svg') as SVGSVGElement).getBoundingClientRect().width > 0
}

function measure() {
  buildSmallLines()
  const old = new Map(lines.map((o) => [o.p, o]))
  lines = [...document.querySelectorAll<SVGPathElement>('svg.pencil path')].filter(visible).map((p) => {
    const len = p.getTotalLength()
    const N = Math.max(60, Math.min(600, Math.round(len / 4)))
    const ctm = () => p.getScreenCTM()!
    const pageXY = (l: number): [number, number] => {
      const pt = p.getPointAtLength(l)
      const m = ctm()
      return [m.a * pt.x + m.c * pt.y + m.e + scrollX, m.b * pt.x + m.d * pt.y + m.f + scrollY]
    }
    const rm: number[] = []
    let mx = -Infinity
    for (let i = 0; i <= N; i++) {
      mx = Math.max(mx, pageXY((len * i) / N)[1])
      rm.push(mx)
    }
    p.style.strokeDasharray = String(len)
    // Keep the stroke the same on-screen width whatever the SVG's scale.
    const sc = Math.hypot(ctm().a, ctm().b) || 1
    p.style.strokeWidth = ((innerWidth < 700 ? 2 : 2.4) / sc).toFixed(2)
    let sig: number | undefined
    const prefix = p.dataset.sigPrefix
    if (prefix) {
      const tmp = document.createElementNS(NS, 'path')
      tmp.setAttribute('d', prefix)
      p.parentNode!.appendChild(tmp)
      sig = tmp.getTotalLength()
      tmp.remove()
    }
    const prev = old.get(p)
    const keep = prev ? Math.min(1, prev.drawn / prev.len) : 0
    return {p, len, rm, N, drawn: keep * len, target: keep * len, shown: -1, sig, pageXY}
  })
}

function lenAt(o: Line, anchor: number) {
  if (anchor < o.rm[0]) return 0
  let lo = 0, hi = o.N
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1
    if (o.rm[mid] <= anchor) lo = mid
    else hi = mid - 1
  }
  return (o.len * lo) / o.N
}

/**
 * Where the pen should be, in page px. Normally a point 62% down the screen (70% on phones).
 * Near the bottom of the page that point can never reach the last section, so over the final
 * stretch of scrolling it slides down past the end, letting the line finish and sign “Mubarak”.
 */
function anchorY() {
  const frac = innerWidth < 600 ? 0.7 : 0.62
  const maxScroll = document.documentElement.scrollHeight - innerHeight
  const ramp = Math.min(1, Math.max(0, 1 - (maxScroll - scrollY) / (innerHeight * 0.6)))
  return scrollY + innerHeight * (frac + (1.1 - frac) * ramp)
}

let last = performance.now()
let idle = 0
function tick(now: number) {
  const dt = Math.min(64, now - last)
  last = now
  const anchor = anchorY()
  let tip: Line | undefined
  for (const o of lines) {
    if (reduce.matches) {
      o.drawn = o.target = o.len
    } else {
      o.target = Math.max(o.target, lenAt(o, anchor))
      const d = o.target - o.drawn
      if (d > 0.3) {
        let step = d * (1 - Math.pow(0.78, dt / 16.7))
        if (o.sig != null && o.drawn >= o.sig - 1) step = Math.min(step, 0.75 * dt)
        o.drawn += step
        tip = o
      } else o.drawn = o.target
    }
    const off = Math.max(0, o.len - o.drawn)
    if (Math.abs(off - o.shown) > 0.25) {
      o.p.style.strokeDashoffset = off.toFixed(1)
      o.shown = off
    }
  }
  if (tip && !reduce.matches) {
    const [x, y] = tip.pageXY(tip.drawn)
    nib.style.translate = `${x - scrollX}px ${y - scrollY}px`
    nib.style.opacity = '1'
    idle = 0
  } else {
    idle += dt
    if (idle > 120) nib.style.opacity = '0'
  }
  requestAnimationFrame(tick)
}

// Arriving mid-page (a link, a refresh) shows everything above already drawn — no replay.
function start() {
  measure()
  const anchor = anchorY()
  for (const o of lines) {
    if (o.rm[o.N] < scrollY) o.drawn = o.target = o.len
    else o.drawn = o.target = Math.min(lenAt(o, anchor), lenAt(o, scrollY))
  }
  requestAnimationFrame(tick)
}

let t: number | undefined
let lastW = innerWidth
addEventListener('resize', () => {
  clearTimeout(t)
  t = window.setTimeout(() => {
    // Phones fire resize as the address bar shows and hides; only re-measure on a real change.
    if (innerWidth === lastW && innerWidth < 1100) return
    lastW = innerWidth
    measure()
  }, 150)
})
// Images and fonts change section heights after load.
new ResizeObserver(() => { clearTimeout(t); t = window.setTimeout(measure, 150) }).observe(document.querySelector('.home') ?? document.body)
document.fonts?.ready.then(() => measure())
addEventListener('load', () => measure())
start()
