'use client'

import { useEffect, useRef } from 'react'

const R = 34
const W = Math.sqrt(3) * R

type Cell = { x: number; y: number; glow: number; violet: boolean }

/**
 * Honeycomb that lights up around the cursor. The grid is painted once; only lit
 * cells are redrawn, at 30fps, and nothing runs while the page is scrolling.
 */
export default function HiveBackground() {
  const gridRef = useRef<HTMLCanvasElement>(null)
  const glowRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const grid = gridRef.current!
    const glow = glowRef.current!
    const gridCtx = grid.getContext('2d')!
    const ctx = glow.getContext('2d')!
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let cells: Cell[] = []
    const lit = new Set<Cell>()
    let timer: ReturnType<typeof setInterval> | undefined
    let scrolledAt = 0
    let ticks = 0

    const hex = (c: CanvasRenderingContext2D, x: number, y: number) => {
      c.beginPath()
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i + Math.PI / 6
        c.lineTo(x + (R - 2) * Math.cos(a), y + (R - 2) * Math.sin(a))
      }
      c.closePath()
    }

    const resize = () => {
      grid.width = glow.width = window.innerWidth
      grid.height = glow.height = window.innerHeight
      cells = []
      lit.clear()
      gridCtx.strokeStyle = 'rgba(255,255,255,0.035)'
      for (let row = 0; row * R * 1.5 < window.innerHeight + R; row++) {
        for (let col = 0; col * W < window.innerWidth + W; col++) {
          const x = col * W + (row % 2 ? W / 2 : 0)
          const cell = { x, y: row * R * 1.5, glow: 0, violet: x < window.innerWidth / 2 }
          cells.push(cell)
          hex(gridCtx, cell.x, cell.y)
          gridCtx.stroke()
        }
      }
    }

    const draw = () => {
      if (document.hidden || performance.now() - scrolledAt < 200) return
      if (++ticks % 12 === 0 && cells.length) {
        const cell = cells[Math.floor(Math.random() * cells.length)]
        cell.glow = 1
        lit.add(cell)
      }
      ctx.clearRect(0, 0, glow.width, glow.height)
      for (const c of lit) {
        c.glow *= 0.95
        if (c.glow < 0.03) {
          lit.delete(c)
          continue
        }
        const rgb = c.violet ? '153,69,255' : '20,241,149'
        hex(ctx, c.x, c.y)
        ctx.strokeStyle = `rgba(${rgb},${c.glow * 0.45})`
        ctx.fillStyle = `rgba(${rgb},${c.glow * 0.07})`
        ctx.stroke()
        ctx.fill()
      }
    }

    const move = (e: PointerEvent) => {
      for (const c of cells) {
        const near = 1 - Math.hypot(c.x - e.clientX, c.y - e.clientY) / 130
        if (near > c.glow) {
          c.glow = near
          lit.add(c)
        }
      }
    }
    const scroll = () => { scrolledAt = performance.now() }

    resize()
    window.addEventListener('resize', resize)
    if (!still) {
      timer = setInterval(draw, 33)
      window.addEventListener('pointermove', move, { passive: true })
      window.addEventListener('scroll', scroll, { passive: true })
    }
    return () => {
      clearInterval(timer)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
      window.removeEventListener('scroll', scroll)
    }
  }, [])

  const cls = 'pointer-events-none fixed inset-0 h-full w-full'
  return (
    <>
      <canvas ref={gridRef} aria-hidden className={cls} />
      <canvas ref={glowRef} aria-hidden className={cls} />
    </>
  )
}
