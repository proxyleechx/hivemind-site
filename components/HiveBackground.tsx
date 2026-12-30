'use client'

import { useEffect, useRef } from 'react'

const R = 34
const W = Math.sqrt(3) * R

/** Honeycomb that lights up around the cursor and pulses on its own. */
export default function HiveBackground() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let cells: { x: number; y: number; glow: number; violet: boolean }[] = []
    let mouse = { x: -999, y: -999 }
    let raf = 0
    let frame = 0

    const hex = (x: number, y: number) => {
      ctx.beginPath()
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i + Math.PI / 6
        ctx.lineTo(x + (R - 2) * Math.cos(a), y + (R - 2) * Math.sin(a))
      }
      ctx.closePath()
    }

    const draw = () => {
      if (!still && ++frame % 18 === 0 && cells.length) {
        cells[Math.floor(Math.random() * cells.length)].glow = 1
      }
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      for (const c of cells) {
        const near = Math.max(0, 1 - Math.hypot(c.x - mouse.x, c.y - mouse.y) / 170)
        c.glow = Math.max(c.glow * 0.975, near)
        const rgb = c.violet ? '153,69,255' : '20,241,149'
        hex(c.x, c.y)
        ctx.strokeStyle = 'rgba(255,255,255,0.035)'
        ctx.stroke()
        if (c.glow > 0.02) {
          ctx.strokeStyle = `rgba(${rgb},${c.glow * 0.45})`
          ctx.stroke()
          ctx.fillStyle = `rgba(${rgb},${c.glow * 0.07})`
          ctx.fill()
        }
      }
      if (!still) raf = requestAnimationFrame(draw)
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = window.innerWidth * dpr
      canvas.height = window.innerHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      cells = []
      for (let row = 0; row * R * 1.5 < window.innerHeight + R; row++) {
        for (let col = 0; col * W < window.innerWidth + W; col++) {
          const x = col * W + (row % 2 ? W / 2 : 0)
          cells.push({ x, y: row * R * 1.5, glow: 0, violet: x < window.innerWidth / 2 })
        }
      }
      if (still) draw()
    }
    const move = (e: PointerEvent) => { mouse = { x: e.clientX, y: e.clientY } }

    resize()
    if (!still) draw()
    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', move)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', move)
    }
  }, [])

  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 h-full w-full" />
}
