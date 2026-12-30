'use client'

import { useEffect, useState } from 'react'
import { CORE, seed, useBubbles } from './useBubbles'
import { YOU_EVENT, type You } from '../lib/you'
import './hiveweb.css'

type Holder = { address: string; amount: number; share: number; pool: boolean }
type Data = { state: 'loading' | 'prelaunch' | 'error' | 'live'; holders?: Holder[] }
type Node = { key: string; r: number; holder?: Holder; rank?: number; you?: You }

const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`
const num = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 })
const EMPTY = [30, 22, 18, 26, 15, 34, 17, 21, 14, 28, 19, 16, 24, 13, 20, 18] // unlabeled placeholders before launch

export default function HiveWeb() {
  const [data, setData] = useState<Data>({ state: 'loading' })
  const [you, setYou] = useState<You | null>(null)
  const [hover, setHover] = useState<string | null>(null)
  const [narrow, setNarrow] = useState(false)

  useEffect(() => {
    const media = window.matchMedia('(max-width: 640px)')
    const apply = () => setNarrow(media.matches)
    const onYou = (e: Event) => setYou((e as CustomEvent<You | null>).detail)
    apply()
    media.addEventListener('change', apply)
    window.addEventListener(YOU_EVENT, onYou)
    return () => {
      media.removeEventListener('change', apply)
      window.removeEventListener(YOU_EVENT, onYou)
    }
  }, [])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    let stopped = false
    async function poll() {
      clearTimeout(timer)
      if (document.hidden) return
      let next: Data
      try {
        next = await (await fetch('/api/holders')).json()
      } catch {
        next = { state: 'error' }
      }
      if (stopped) return
      // A failed refresh keeps the last real web on screen
      setData((prev) => (next.state === 'error' && prev.state === 'live' ? prev : next))
      clearTimeout(timer)
      timer = setTimeout(poll, next.state === 'prelaunch' ? 5_000 : 10_000)
    }
    poll()
    document.addEventListener('visibilitychange', poll)
    return () => {
      stopped = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', poll)
    }
  }, [])

  const [w, h] = narrow ? [420, 500] : [1000, 480]
  const live = data.state === 'live'
  const holders = live ? (data.holders ?? []) : []
  const total = live ? holders.length : EMPTY.length

  const nodes: Node[] = Array.from({ length: total }, (_, i) => {
    const holder = holders[i]
    const mine = holder && you?.address === holder.address ? you : undefined
    // bubble area follows the share of supply
    const r = holder ? Math.max(33, Math.min(64, 24 + Math.sqrt(holder.share) * 9)) : EMPTY[i] * 1.35
    return { key: holder?.address ?? `empty-${i}`, r: narrow ? r * 0.8 : r, holder, rank: i + 1, you: mine }
  })
  // A visitor outside the top list still gets a bubble of their own
  if (you && !nodes.some((n) => n.you)) nodes.push({ key: 'you', r: narrow ? 30 : 36, you })

  const { svg, bodies, bind, links } = useBubbles(nodes, w, h)
  const active = nodes.find((n) => n.key === hover && (n.holder || n.you))
  const spot = active && (bodies.current.get(active.key) ?? seed(nodes.indexOf(active), w, h))
  const status =
    data.state === 'loading' ? 'Loading the hive…'
    : data.state === 'prelaunch' ? 'The hive fills with real wallets at launch.'
    : data.state === 'error' ? 'Holder data is unavailable right now. Retrying.'
    : `${holders.length} biggest holders · updates every 10s`

  return (
    <div>
      <h2 className="web-title">The Hive</h2>

      <div className="web">
        <svg ref={svg} viewBox={`0 0 ${w} ${h}`} role="group" aria-label="Holder bubbles">
          <path ref={links.far} className="web-far" />
          <path ref={links.near} className="web-near" />
          <path ref={links.spokes} className="web-spoke" />
          <path ref={links.mine} className="web-mine" />

          <circle cx={w / 2} cy={h / 2} r={CORE} className="web-core" />
          <image href="/logo.png" x={w / 2 - 32} y={h / 2 - 29} width="64" height="58" />

          {nodes.map((n, i) => {
            const data = n.holder || n.you
            const at = seed(i, w, h)
            const drag = bind(n.key)
            return (
              <g key={n.key} {...drag} transform={`translate(${at.x} ${at.y})`}
                className={`web-node ${n.you ? 'web-you' : ''} ${n.holder?.pool ? 'web-pool' : ''} ${data ? '' : 'web-empty'}`}
                tabIndex={data ? 0 : undefined}
                aria-label={n.you ? 'Your wallet' : n.holder ? `Holder ${n.rank}` : undefined}
                onPointerEnter={() => setHover(n.key)} onPointerLeave={() => setHover(null)}
                onFocus={() => setHover(n.key)} onBlur={() => setHover(null)}>
                <circle r={n.r} className="web-dot" />
                {n.you ? (
                  <text>
                    <tspan x="0" dy="-0.2em">YOU</tspan>
                    <tspan x="0" dy="1.3em">{short(n.you.address)}</tspan>
                  </text>
                ) : (
                  n.holder && <text dy="0.35em">{short(n.holder.address)}</text>
                )}
              </g>
            )
          })}
        </svg>

        {active && spot && (
          <div className="web-tip" style={{
            left: `${Math.min(78, Math.max(22, (spot.x / w) * 100))}%`,
            top: `${(spot.y / h) * 100}%`,
            transform: spot.y > h / 2 ? `translate(-50%, calc(-100% - ${active.r + 12}px))` : `translate(-50%, ${active.r + 12}px)`,
          }}>
            <p className="font-semibold">
              {active.you ? 'You' : active.holder?.pool ? 'Pool / bonding curve' : `Holder #${active.rank}`}
              <span className="ml-2 font-mono text-xs text-white/50">{short((active.holder?.address ?? active.you?.address)!)}</span>
            </p>
            {active.holder || active.you?.balance != null ? (
              <p className="mt-1 text-white/80">
                {num.format(active.holder?.amount ?? active.you!.balance!)} $HIVE · {(active.holder?.share ?? active.you!.share!).toFixed(2)}% of supply
              </p>
            ) : (
              <p className="mt-1 text-white/70">Your balance appears after launch.</p>
            )}
            {active.you && !active.holder && live && <p className="text-xs text-white/50">Outside the biggest holders.</p>}
          </div>
        )}

        <p className="web-status">{status}</p>
      </div>
    </div>
  )
}
