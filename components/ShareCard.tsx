'use client'

import { useEffect, useRef, useState } from 'react'
import './share.css'

type Props = { address: string; balance: number | null; share: number | null }

const W = 1200
const H = 675
const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

const image = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })

function hex(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i - Math.PI / 2
    ctx.lineTo(x + r * Math.cos(a), y + r * Math.sin(a))
  }
  ctx.closePath()
}

/** Draws the card. Only numbers read from the chain go on it; before launch there are none. */
async function draw(canvas: HTMLCanvasElement, p: Props, mcap: number | null, rank: number | null) {
  const display = getComputedStyle(document.body).getPropertyValue('--font-display').trim() || 'sans-serif'
  const font = (weight: number, size: number) => `${weight} ${size}px ${display}`
  await Promise.all([document.fonts.load(font(700, 100)), document.fonts.load(font(500, 30))])
  const [cat, logo, solana] = await Promise.all([image('/mascot.png'), image('/logo.png'), image('/solana.png')])
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = '#07070d'
  ctx.fillRect(0, 0, W, H)
  const glow = (x: number, y: number, r: number, color: string) => {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'rgba(7,7,13,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
  }
  glow(900, 330, 520, 'rgba(153,69,255,0.42)')
  glow(60, 720, 460, 'rgba(20,241,149,0.16)')

  // honeycomb, fading out towards the text
  ctx.lineWidth = 1.5
  const r = 42
  for (let row = 0; row < 12; row++) {
    for (let col = 0; col < 18; col++) {
      const x = col * Math.sqrt(3) * r + (row % 2 ? (Math.sqrt(3) * r) / 2 : 0)
      ctx.strokeStyle = `rgba(185,138,255,${0.02 + 0.13 * Math.max(0, (x - 420) / W)})`
      hex(ctx, x, row * r * 1.5, r - 3)
      ctx.stroke()
    }
  }
  // two large cells frame the mascot
  for (const [size, color] of [[318, 'rgba(185,138,255,0.55)'], [352, 'rgba(20,241,149,0.22)']] as const) {
    ctx.strokeStyle = color
    ctx.lineWidth = 2
    hex(ctx, 895, 345, size)
    ctx.stroke()
  }

  const height = 640
  const width = (cat.width / cat.height) * height
  ctx.shadowColor = 'rgba(153,69,255,0.55)'
  ctx.shadowBlur = 50
  ctx.drawImage(cat, W - width - 24, H - height, width, height)
  ctx.shadowBlur = 0
  const floor = ctx.createLinearGradient(0, H - 90, 0, H)
  floor.addColorStop(0, 'rgba(7,7,13,0)')
  floor.addColorStop(1, 'rgba(7,7,13,0.85)')
  ctx.fillStyle = floor
  ctx.fillRect(0, H - 90, W, 90)

  const left = 72
  ctx.textBaseline = 'alphabetic'
  ctx.drawImage(logo, left, 56, 52, (52 * logo.height) / logo.width)
  ctx.fillStyle = '#fff'
  ctx.font = font(700, 26)
  ctx.letterSpacing = '7px'
  ctx.fillText('HIVEMIND', left + 68, 91)

  const holding = !!p.balance
  ctx.fillStyle = 'rgba(255,255,255,0.82)'
  ctx.font = font(500, 38)
  ctx.letterSpacing = '9px'
  ctx.fillText(holding ? "I'M HOLDING" : "I'M JOINING", left, 215)

  ctx.letterSpacing = '-4px'
  ctx.font = font(700, 168)
  const ink = ctx.createLinearGradient(left, 230, left + 430, 370)
  ink.addColorStop(0, '#fff')
  ink.addColorStop(0.45, '#c9a6ff')
  ink.addColorStop(1, '#9945ff')
  ctx.fillStyle = ink
  ctx.fillText('$HIVE', left - 4, 366)

  ctx.letterSpacing = '0px'
  if (mcap) {
    ctx.fillStyle = 'rgba(255,255,255,0.6)'
    ctx.font = font(500, 28)
    ctx.fillText('since', left, 432)
    ctx.fillStyle = '#14f195'
    ctx.font = font(700, 62)
    const value = `$${compact.format(mcap)}`
    ctx.fillText(value, left, 496)
    const after = ctx.measureText(value).width
    ctx.fillStyle = 'rgba(255,255,255,0.6)'
    ctx.font = font(500, 28)
    ctx.fillText('market cap', left + after + 16, 496)
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.7)'
    ctx.font = font(500, 32)
    ctx.fillText(holding ? 'One node in the collective mind.' : 'The hive is waking up.', left, 450)
  }

  // the wallet's facts in one hexagonal plate
  const facts = holding
    ? [short(p.address), `${p.share! < 0.01 ? '<0.01' : p.share!.toFixed(2)}% of supply`, rank ? `#${rank} holder` : '']
    : [short(p.address), 'launching on Pump.fun']
  ctx.font = font(500, 25)
  const text = facts.filter(Boolean).join('   ·   ')
  const plate = ctx.measureText(text).width + 56
  ctx.beginPath()
  ctx.roundRect(left, 536, plate, 56, 28)
  ctx.fillStyle = 'rgba(255,255,255,0.07)'
  ctx.fill()
  ctx.strokeStyle = 'rgba(255,255,255,0.18)'
  ctx.lineWidth = 1
  ctx.stroke()
  ctx.fillStyle = '#fff'
  ctx.fillText(text, left + 28, 573)

  ctx.drawImage(solana, left, 620, 26, (26 * solana.height) / solana.width)
  ctx.fillStyle = 'rgba(255,255,255,0.55)'
  ctx.font = font(500, 22)
  ctx.fillText('@hivecoin_sol', left + 40, 639)
}

export default function ShareCard({ address, balance, share }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const [state, setState] = useState<'drawing' | 'ready' | 'failed'>('drawing')
  const [note, setNote] = useState('')

  useEffect(() => {
    let stale = false
    const get = (url: string) => fetch(url).then((r) => r.json()).catch(() => ({}))
    async function run() {
      setState('drawing')
      const [entry, hive] = balance
        ? await Promise.all([get(`/api/entry?owner=${address}`), get('/api/holders')])
        : [{}, {}]
      const at = hive.holders?.findIndex((h: { address: string }) => h.address === address) ?? -1
      // draw off screen first so two overlapping runs cannot mix on one canvas
      const next = document.createElement('canvas')
      next.width = W
      next.height = H
      await draw(next, { address, balance, share }, entry.mcap ?? null, at >= 0 ? at + 1 : null)
      if (stale || !canvas.current) return
      canvas.current.getContext('2d')!.drawImage(next, 0, 0)
      setState('ready')
    }
    run().catch(() => !stale && setState('failed'))
    return () => { stale = true }
  }, [address, balance, share])

  const blob = () => new Promise<Blob>((ok, no) => canvas.current!.toBlob((b) => (b ? ok(b) : no()), 'image/png'))

  async function download() {
    const url = URL.createObjectURL(await blob())
    const a = document.createElement('a')
    a.href = url
    a.download = 'hive-card.png'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  async function copy() {
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob() })])
      setNote('Copied. Paste it into your post with Ctrl+V.')
    } catch {
      setNote('Copying is not supported here. Use Download.')
    }
  }

  const post = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    balance ? "I'm holding $HIVE 🐝 One node in the collective mind. @hivecoin_sol" : 'The hive is waking up 🐝 $HIVE @hivecoin_sol',
  )}`

  return (
    <div className="sc">
      <canvas ref={canvas} width={W} height={H} className="sc-canvas" role="img" aria-label="Your $HIVE share card" />
      {state === 'drawing' && <p className="sc-note">Making your card…</p>}
      {state === 'failed' && <p className="sc-note">The card could not be made. Try again.</p>}
      {state === 'ready' && (
        <div className="sc-actions">
          <button type="button" className="hexbtn" onClick={copy}>Copy image</button>
          <button type="button" className="hexbtn" onClick={download}>Download</button>
          <a className="hexbtn" href={post} target="_blank" rel="noopener noreferrer">Post on X</a>
        </div>
      )}
      <p aria-live="polite" className="sc-note">{note}</p>
    </div>
  )
}
