'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'

type Holder = { address: string; amount: number; share: number; pool: boolean }
type Data = { state: 'loading' | 'prelaunch' | 'error' | 'live'; holders?: Holder[] }

const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 })

export default function Holders() {
  const [data, setData] = useState<Data>({ state: 'loading' })
  const rows = useRef(new Map<string, HTMLLIElement>())
  const tops = useRef(new Map<string, number>())
  const amounts = useRef(new Map<string, number>())

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    let stopped = false
    let busy = false

    async function poll() {
      clearTimeout(timer)
      if (document.hidden || busy) return
      busy = true
      let next: Data
      try {
        next = await (await fetch('/api/holders')).json()
      } catch {
        next = { state: 'error' }
      }
      busy = false
      if (stopped) return
      // A failed refresh keeps the last real list on screen
      setData((prev) => (next.state === 'error' && prev.state === 'live' ? prev : next))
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

  // Slide rows that changed rank, flash rows whose balance changed
  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    for (const h of data.holders ?? []) {
      const el = rows.current.get(h.address)
      if (!el) continue
      const top = el.offsetTop
      const oldTop = tops.current.get(h.address)
      const oldAmount = amounts.current.get(h.address)
      if (!reduce) {
        if (oldTop === undefined) {
          el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], 300)
        } else if (oldTop !== top) {
          el.animate([{ transform: `translateY(${oldTop - top}px)` }, { transform: 'none' }], {
            duration: 450,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
          })
        }
        if (oldAmount !== undefined && oldAmount !== h.amount) {
          el.animate([{ background: h.amount > oldAmount ? '#14f19533' : '#9945ff33' }, { background: 'transparent' }], 900)
        }
      }
      tops.current.set(h.address, top)
      amounts.current.set(h.address, h.amount)
    }
  }, [data])

  const holders = data.holders ?? []
  const message =
    data.state === 'loading' ? 'Loading holders…'
    : data.state === 'prelaunch' ? 'Waiting for launch. The live list appears here once $HIVE has a contract address.'
    : data.state === 'error' ? 'Holder data is unavailable right now. Retrying.'
    : holders.length === 0 ? 'No holders yet.'
    : ''

  return (
    <div>
      <div className="flex items-baseline justify-between gap-4 mb-4">
        <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">Biggest holders</h2>
        {data.state === 'live' && (
          <span className="flex items-center gap-1.5 text-xs text-gray-400">
            <span className="w-1.5 h-1.5 rounded-full bg-[#14f195] animate-pulse motion-reduce:animate-none" />
            Updates every 10s
          </span>
        )}
      </div>

      {message ? (
        <div className="cell">
          <div className="cell-in">
            <ol aria-hidden>
              {[1, 2, 3, 4, 5].map((n) => (
                <li key={n} className="flex items-center gap-4 border-b border-white/[0.06] px-4 py-3">
                  <span className="hex hex-rank">{n}</span>
                  <span className="h-2 rounded-full bg-white/[0.07]" style={{ width: `${44 - n * 5}%` }} />
                  <span className="ml-auto text-sm text-white/25">&mdash;</span>
                </li>
              ))}
            </ol>
            <p className="px-4 py-4 text-sm text-white/60">{message}</p>
          </div>
        </div>
      ) : (
        <ol className="relative rounded-xl border border-white/[0.07] bg-white/[0.02] divide-y divide-white/[0.05] overflow-hidden">
          {holders.map((h, i) => (
            <li
              key={h.address}
              ref={(el) => { el ? rows.current.set(h.address, el) : rows.current.delete(h.address) }}
              className="relative flex items-center gap-3 px-4 py-2.5 text-sm"
            >
              <span className="hex hex-rank">{i + 1}</span>
              <a
                href={`https://solscan.io/account/${h.address}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-gray-300 hover:text-[#14f195] transition-colors"
              >
                {short(h.address)}
              </a>
              {h.pool && (
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#9945ff]/15 text-[#c9a2ff]">Pool / curve</span>
              )}
              <span className="ml-auto tabular-nums text-gray-400">{compact.format(h.amount)}</span>
              <span className="w-16 text-right tabular-nums font-semibold">{h.share.toFixed(2)}%</span>
              <span
                className="absolute left-0 bottom-0 h-px bg-gradient-to-r from-[#9945ff] to-[#14f195] transition-[width] duration-700"
                style={{ width: `${Math.min(100, h.share)}%` }}
              />
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
