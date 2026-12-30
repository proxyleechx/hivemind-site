'use client'

import { PointerEvent, useCallback, useEffect, useRef } from 'react'

export type Bubble = { key: string; r: number; you?: unknown }
type Body = { x: number; y: number; vx: number; vy: number; r: number; phase: number }

export const CORE = 62 // radius of the logo bubble fixed in the middle
export const SIGNALS = 7
const round = (v: number) => Math.round(v * 10) / 10 // server and browser must render identical numbers

/** Deterministic golden-angle start, so the first paint is already spread out. */
export function seed(i: number, w: number, h: number) {
  const d = 0.3 + 0.62 * Math.sqrt((i + 1) / 24)
  const a = i * 2.39996
  return { x: round(w / 2 + Math.cos(a) * d * (w / 2 - 30)), y: round(h / 2 + Math.sin(a) * d * (h / 2 - 30)) }
}

/**
 * Small physics for floating, draggable bubbles. Positions are written straight to
 * the SVG groups, so React does not re-render on every frame.
 */
export function useBubbles(items: Bubble[], w: number, h: number) {
  const svg = useRef<SVGSVGElement>(null)
  const bodies = useRef(new Map<string, Body>())
  const els = useRef(new Map<string, SVGGElement>())
  const held = useRef<string | null>(null)
  const list = useRef(items)
  const near = useRef<SVGPathElement>(null)
  const far = useRef<SVGPathElement>(null)
  const spokes = useRef<SVGPathElement>(null)
  const mine = useRef<SVGPathElement>(null)
  const focus = useRef<SVGPathElement>(null)
  const signals = useRef<(SVGCircleElement | null)[]>([])
  const focused = useRef<string | null>(null) // bubble under the pointer or keyboard focus
  list.current = items

  const step = useCallback((time: number) => {
    const all = list.current.map((item, i) => {
      let b = bodies.current.get(item.key)
      if (!b) {
        b = { ...seed(i, w, h), vx: 0, vy: 0, r: item.r, phase: i * 1.7 }
        bodies.current.set(item.key, b)
      }
      b.r = item.r
      return [item.key, b] as const
    })
    for (const [key, b] of all) {
      if (key === held.current) continue
      // a weak pull to the middle plus a slow wander keeps them drifting
      b.vx += (w / 2 - b.x) * 0.000028 * (h / w) + Math.sin(time / 1900 + b.phase) * 0.012
      b.vy += (h / 2 - b.y) * 0.000028 * (w / h) + Math.cos(time / 2300 + b.phase) * 0.012
      b.vx *= 0.95
      b.vy *= 0.95
      b.x += b.vx
      b.y += b.vy
    }
    for (let i = 0; i < all.length; i++) {
      const [key, a] = all[i]
      const push = (dx: number, dy: number, gap: number, share: number) => {
        const d = Math.hypot(dx, dy) || 1
        if (d >= gap || key === held.current) return
        const f = ((gap - d) / d) * share
        a.x += dx * f
        a.y += dy * f
        a.vx += dx * f * 0.05
        a.vy += dy * f * 0.05
      }
      push(a.x - w / 2, a.y - h / 2, a.r + CORE + 10, 0.4)
      for (let j = 0; j < all.length; j++) {
        const [other, b] = all[j]
        if (i !== j) push(a.x - b.x, a.y - b.y, a.r + b.r + (w > 500 ? 46 : 14), other === held.current ? 0.5 : 0.2)
      }
      a.x = Math.max(a.r + 2, Math.min(w - a.r - 2, a.x))
      a.y = Math.max(a.r + 2, Math.min(h - a.r - 2, a.y))
      els.current.get(key)?.setAttribute('transform', `translate(${a.x.toFixed(1)} ${a.y.toFixed(1)})`)
    }
    // Threads stretch with the bubbles: close pairs are bright, further ones faint
    const xy = (p: { x: number; y: number }) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`
    const middle = `M${w / 2} ${h / 2}L`
    const reach = w > 500 ? 1 : 0.7
    let close = '', loose = '', core = '', you = ''
    all.forEach(([, a], i) => {
      if (list.current[i].you) you += middle + xy(a)
      else core += middle + xy(a)
      for (let j = i + 1; j < all.length; j++) {
        const b = all[j][1]
        const gap = Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r
        if (gap < 75 * reach) close += `M${xy(a)}L${xy(b)}`
        else if (gap < 150 * reach) loose += `M${xy(a)}L${xy(b)}`
      }
    })
    near.current?.setAttribute('d', close)
    far.current?.setAttribute('d', loose)
    spokes.current?.setAttribute('d', core)
    mine.current?.setAttribute('d', you)

    // the hovered bubble lights up its own connections
    let lit = ''
    const on = all.find(([key]) => key === focused.current)?.[1]
    if (on) {
      lit = middle + xy(on)
      for (const [, b] of all) {
        if (b !== on && Math.hypot(on.x - b.x, on.y - b.y) - on.r - b.r < 150 * reach) lit += `M${xy(on)}L${xy(b)}`
      }
    }
    focus.current?.setAttribute('d', lit)

    // signals: each one leaves a bubble, travels into the core, then picks the next bubble
    signals.current.forEach((dot, i) => {
      if (!dot || !all.length) return
      const t = time / 2600 + i / SIGNALS
      const a = all[(Math.floor(t) * 5 + i * 3) % all.length][1]
      const p = (t % 1) ** 1.6 // speeds up as the core pulls it in
      const d = Math.hypot(a.x - w / 2, a.y - h / 2) || 1
      const from = 1 - a.r / d, to = CORE / d
      const k = from + (to - from) * p
      dot.setAttribute('cx', (w / 2 + (a.x - w / 2) * k).toFixed(1))
      dot.setAttribute('cy', (h / 2 + (a.y - h / 2) * k).toFixed(1))
      dot.setAttribute('opacity', Math.sin(Math.PI * (t % 1)).toFixed(2))
    })
  }, [w, h])

  useEffect(() => {
    bodies.current.clear() // the box changed shape, lay the bubbles out again
    const el = svg.current!
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let visible = false
    const loop = (t: number) => {
      step(t)
      frame = requestAnimationFrame(loop)
    }
    const obs = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === visible) return
      visible = entry.isIntersecting
      if (visible) frame = requestAnimationFrame(loop)
      else cancelAnimationFrame(frame)
    })
    obs.observe(el)
    return () => {
      obs.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [step])

  // New data gets positions right away, also when motion is off
  useEffect(() => {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) return step(0)
    for (let i = 0; i < 200; i++) step(0)
  }, [items, step])

  const bind = (key: string) => ({
    ref: (el: SVGGElement | null) => {
      if (el) els.current.set(key, el)
      else els.current.delete(key)
    },
    onPointerDown: (e: PointerEvent<SVGGElement>) => {
      held.current = key
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e: PointerEvent<SVGGElement>) => {
      const b = bodies.current.get(key)
      const matrix = svg.current?.getScreenCTM()
      if (held.current !== key || !b || !matrix) return
      const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(matrix.inverse())
      b.x = p.x
      b.y = p.y
      b.vx = b.vy = 0
      e.currentTarget.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`)
    },
    onLostPointerCapture: () => { held.current = null },
  })

  return { svg, bodies, bind, focused, signals, links: { near, far, spokes, mine, focus } }
}
