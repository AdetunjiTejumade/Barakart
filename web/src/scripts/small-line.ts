/**
 * The pencil line on phones and tablets (below 1100 px).
 *
 * The desktop line follows the Figma composition, which doesn't exist on small screens, so here
 * the line is drawn to fit each section's real size, in real pixels (no stretching):
 *  - it runs down the outer margin with a slight hand wobble, switching sides between sections
 *    by crossing in the section's bottom padding (where there's no content);
 *  - it circles the word “presence”, loops the corner of the first work on the wall,
 *    traces round the artist's head in the portrait;
 *  - and at the very end it signs “Mubarak” (the desktop signature, scaled down).
 * Rebuilt whenever the layout changes (fonts, images, rotation).
 */
import {SIGNATURE, SIGNATURE_BOX} from '../data/home-lines'

type Pt = [number, number]
const f = (n: number) => n.toFixed(1)

/** Smooth path through points, keeping each segment's tangent vertical-ish (hand drawn). */
function through(pts: Pt[]): string {
  let d = ''
  for (let i = 1; i < pts.length; i++) {
    const [x0, y0] = pts[i - 1]
    const [x1, y1] = pts[i]
    const k = Math.max(12, Math.abs(y1 - y0) / 3)
    d += ` C ${f(x0)} ${f(y0 + k)} ${f(x1)} ${f(y1 - k)} ${f(x1)} ${f(y1)}`
  }
  return d
}

/** A full ellipse starting and ending at the point on its `from` side, as four cubic arcs. */
function loop(cx: number, cy: number, rx: number, ry: number, from: 'left' | 'right'): string {
  const c = 0.5523
  const s = from === 'left' ? -1 : 1 // start point x = cx + s*rx
  // Start at the side, go up over the top, round, and back to the start.
  const P = (x: number, y: number) => `${f(x)} ${f(y)}`
  return (
    ` C ${P(cx + s * rx, cy - c * ry)} ${P(cx + s * c * rx, cy - ry)} ${P(cx, cy - ry)}` +
    ` C ${P(cx - s * c * rx, cy - ry)} ${P(cx - s * rx, cy - c * ry)} ${P(cx - s * rx, cy)}` +
    ` C ${P(cx - s * rx, cy + c * ry)} ${P(cx - s * c * rx, cy + ry)} ${P(cx, cy + ry)}` +
    ` C ${P(cx + s * c * rx, cy + ry)} ${P(cx + s * rx, cy + c * ry)} ${P(cx + s * rx, cy)}`
  )
}

/** The desktop signature moved so its first point sits at (ox, oy), scaled by k. */
function signature(ox: number, oy: number, k: number): string {
  let i = 0
  return SIGNATURE.replace(/^M [\d.]+ [\d.]+/, '').replace(/-?\d+(\.\d+)?/g, (n) => {
    const v = Number(n)
    const out = i % 2 === 0 ? ox + (v - SIGNATURE_BOX.x) * k : oy + (v - SIGNATURE_BOX.y) * k
    i++
    return f(out)
  })
}

export function buildSmallLines() {
  if (innerWidth >= 1100) return
  const sections = [...document.querySelectorAll<HTMLElement>('.home .h-sec')]
  sections.forEach((sec, i) => {
    const svg = sec.querySelector<SVGSVGElement>('svg.pencil.m')
    const path = svg?.querySelector<SVGPathElement>('path')
    const stage = sec.querySelector<HTMLElement>('.h-stage')
    if (!svg || !path || !stage) return
    const box = sec.getBoundingClientRect()
    const W = box.width
    const H = box.height
    const rel = (el: Element) => {
      const r = el.getBoundingClientRect()
      return {x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height}
    }
    const st = rel(stage)
    const pad = parseFloat(getComputedStyle(stage).paddingLeft) || 20
    // Phones: halfway into the side margin. Tablets: halfway into Figma's 137 px margin.
    const gutter = innerWidth >= 700 ? (W * 137) / 834 / 2 : Math.max(st.x + pad / 2, 9)
    const side = (n: number) => (n % 2 === 0 ? 'left' : 'right')
    const xAt = (s: 'left' | 'right') => (s === 'left' ? gutter : W - gutter)
    const s = side(i)
    const x = xAt(s)
    const wob = (n: number) => x + (n % 2 ? 3 : -3) * (s === 'left' ? 1 : -1)

    // Waypoints down the margin, with features spliced in where they sit.
    type Feature = {y: number; d: (from: Pt) => {d: string; end: Pt}}
    const features: Feature[] = []

    const presence = sec.querySelector('[data-line="presence"]')
    if (presence) {
      const r = rel(presence)
      const cx = r.x + r.w / 2, cy = r.y + r.h * 0.55, rx = r.w / 2 + 12, ry = r.h * 0.42 + 8
      features.push({y: cy, d: ([px, py]) => {
        const start: Pt = [cx - rx, cy]
        return {d: through([[px, py], start]) + loop(cx, cy, rx, ry, 'left'), end: start}
      }})
    }
    const first = sec.querySelector('[data-line="first-work"]')
    if (first) {
      const r = rel(first)
      const cx = s === 'left' ? r.x : r.x + r.w, cy = r.y, rad = 16
      const start: Pt = [cx + (s === 'left' ? -rad : rad), cy]
      features.push({y: cy, d: ([px, py]) => ({d: through([[px, py], start]) + loop(cx, cy, rad, rad, s), end: start})})
    }
    const portrait = sec.querySelector('[data-line="portrait"]')
    if (portrait) {
      const r = rel(portrait)
      // His head sits a little above the middle of the square portrait.
      const cx = r.x + r.w * 0.5, cy = r.y + r.h * 0.3, rx = r.w * 0.17, ry = r.h * 0.2
      const start: Pt = [s === 'left' ? cx - rx : cx + rx, cy]
      features.push({y: cy, d: ([px, py]) => ({d: through([[px, py], start]) + loop(cx, cy, rx, ry, s), end: start})})
    }

    const last = i === sections.length - 1
    const sigSpace = last ? sec.querySelector('[data-line="signature"]') : null
    features.sort((a, b) => a.y - b.y)

    let d = `M ${f(x)} 0`
    let at: Pt = [x, 0]
    let n = 0
    const walkTo = (y: number) => {
      const pts: Pt[] = [at]
      for (let yy = at[1] + 220; yy < y - 60; yy += 220) pts.push([wob(n++), yy])
      pts.push([x, y])
      if (pts.length > 1 && y > at[1]) d += through(pts)
      at = [x, y]
    }
    for (const ft of features) {
      walkTo(Math.max(at[1], ft.y - 70))
      const r = ft.d(at)
      d += r.d
      at = r.end
      // back out to the margin below the feature
      const back: Pt = [x, at[1] + 70]
      d += through([at, back])
      at = back
    }

    if (sigSpace) {
      const r = rel(sigSpace)
      const k = Math.min(0.8, (r.w * 0.85) / SIGNATURE_BOX.w)
      const sigW = SIGNATURE_BOX.w * k
      const ox = r.x + (r.w - sigW) / 2
      const oy = r.y + r.h - 16
      walkTo(Math.max(at[1], oy - 90))
      d += through([at, [ox, oy]])
      path.dataset.sigPrefix = d
      d += signature(ox, oy, k)
    } else {
      // cross to the other side in the bottom padding
      const nx = xAt(side(i + 1))
      walkTo(H - 70)
      d += ` C ${f(x)} ${f(H - 30)} ${f(nx)} ${f(H - 40)} ${f(nx)} ${f(H)}`
      delete path.dataset.sigPrefix
    }

    svg.setAttribute('viewBox', `0 0 ${f(W)} ${f(H)}`)
    path.setAttribute('d', d)
  })
}
