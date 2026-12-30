'use client'

import { useEffect, useRef } from 'react'
import './token.css'

const HEX = 'M50 2 92 26v48L50 98 8 74V26z'

/** Capsule icon for Pump.fun; swap for an official PNG in /public if one is supplied. */
const Pill = () => (
  <svg viewBox="0 0 24 24" aria-hidden>
    <g transform="rotate(45 12 12)">
      <path d="M7 12V7a5 5 0 0 1 10 0v5z" fill="#14f195" />
      <path d="M7 12h10v5a5 5 0 0 1-10 0z" fill="#fff" />
    </g>
  </svg>
)

export default function TokenSection() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current!
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const obs = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      obs.disconnect()
      el.classList.add('tk-in')
    }, { threshold: 0.35 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <div ref={ref} className="tk">
      <div className="tk-stage" aria-hidden>
        <div className="tk-coin">
          {['front', 'back'].map((side) => (
            <div key={side} className={`tk-face tk-${side}`}>
              <svg viewBox="0 0 100 100"><path d={HEX} /></svg>
              {side === 'front' ? <img src="/logo.png" alt="" /> : <span>$HIVE</span>}
            </div>
          ))}
        </div>
        <div className="tk-orbit">
          <span className="tk-moon"><img src="/solana.png" alt="" /></span>
          <span className="tk-moon tk-moon-2"><Pill /></span>
        </div>
      </div>

      <div>
        <h2 className="text-3xl sm:text-4xl">$HIVE</h2>
        <ul className="tk-rows">
          <li>
            <span className="tk-icon"><img src="/solana.png" alt="" /></span>
            <span>Built on Solana</span>
          </li>
          <li>
            <span className="tk-icon"><Pill /></span>
            <span>Fair launch on Pump.fun</span>
          </li>
          <li>
            <span className="tk-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="#14f195" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
                <path d="M6 18 18 6M7.5 9a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM16.5 18a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" />
              </svg>
            </span>
            <span>0% extra token tax</span>
          </li>
        </ul>
      </div>
    </div>
  )
}
