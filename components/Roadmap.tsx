'use client'

import { useEffect, useRef, useState, type CSSProperties } from 'react'
import './roadmap.css'

const phases = [
  {
    title: 'Genesis',
    items: ['Token launch', 'Website', 'Community'],
    icon: 'M12 3v4m0 10v4M3 12h4m10 0h4M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  },
  {
    title: 'Awakening',
    items: ['DEX listings', 'Partnerships', 'Holder dashboard'],
    icon: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12zm10-2.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z',
  },
  {
    title: 'Evolution',
    items: ['AI integration', 'Governance', 'Community events'],
    icon: 'M3 17l6-6 4 4 8-8m-6 0h6v6',
  },
  {
    title: 'Transcendence',
    items: ['Multi-chain', 'Full DAO', 'Advanced AI'],
    icon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18-3-3-3-15 0-18z',
  },
]

export default function Roadmap() {
  const ref = useRef<HTMLOListElement>(null)
  const [state, setState] = useState<'' | 'rm-armed' | 'rm-drawn'>('')

  useEffect(() => {
    const el = ref.current
    if (!el || !('IntersectionObserver' in window)) return
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState((s) => (s === 'rm-armed' ? 'rm-drawn' : s))
          obs.disconnect()
        } else {
          // arm only once the observer is known to work and the track is off screen
          setState('rm-armed')
        }
      },
      { threshold: 0.2 },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <div className="mx-auto max-w-5xl">
      <h2 className="mb-8 text-2xl font-semibold tracking-tight sm:text-3xl">Roadmap</h2>
      <ol ref={ref} className={`rm-track ${state}`}>
        {phases.map((p, i) => (
          <li
            key={p.title}
            className={`rm-item ${i === 0 ? 'rm-current' : ''}`}
            style={{ '--i': i } as CSSProperties}
          >
            {i < phases.length - 1 && <span className="rm-line" aria-hidden="true" />}
            <span className="rm-node" aria-hidden="true">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d={p.icon} />
              </svg>
            </span>
            <div className="rm-body">
              <h3 className="text-base font-semibold text-white">{p.title}</h3>
              {i === 0 && <p className="mt-0.5 text-xs font-medium text-[#14f195]">In progress</p>}
              <ul className="mt-2 space-y-1 text-sm text-gray-400">
                {p.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}
