'use client'

import { useEffect, useRef } from 'react'
import './motion.css'

/* Fixed positions so server and browser render the same swarm: where each cell starts, and its size and delay */
const SWARM = [
  [-520, -90, 22, 0], [-430, 70, 14, 0.5], [-360, -130, 12, 1.1], [-300, 110, 20, 1.6], [-240, -60, 10, 2.1], [-470, 10, 16, 2.6],
  [-200, 95, 12, 0.8], [90, -120, 14, 1.4], [120, 100, 18, 0.3], [-140, -110, 16, 1.9], [60, 120, 10, 2.4], [-390, 130, 10, 3],
]

export default function CommunitySection() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current!
    const obs = new IntersectionObserver(([entry]) => {
      el.classList.toggle('hm-off', !entry.isIntersecting)
      if (entry.intersectionRatio >= 0.4) el.classList.add('jn-in')
    }, { threshold: [0, 0.4] })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <div ref={ref} className="hm-panel hm-join">
      <img src="/logo.png" alt="" width={313} height={286} className="hm-join-mark" />
      <div className="relative z-10">
        <h2 className="jn-title text-4xl sm:text-6xl" aria-label="Join the hive">
          {['Join', 'the', 'hive'].map((word, i) => (
            <span key={word} aria-hidden style={{ animationDelay: `${i * 0.11}s` }}>{word}</span>
          ))}
        </h2>
        <p className="mt-3 max-w-sm text-white/70">Follow along for news and the launch.</p>
      </div>

      <div className="jn-target">
        {/* cells stream into the button: every follower joins the hive */}
        {SWARM.map(([x, y, size, delay], i) => (
          <i key={i} aria-hidden className={`jn-cell ${i % 3 === 0 ? 'jn-cell-green' : ''}`}
            style={{ '--x': `${x}px`, '--y': `${y}px`, width: size, height: size * 1.15, animationDelay: `${delay}s` } as React.CSSProperties} />
        ))}
        <a href="https://twitter.com/hivecoin_sol" target="_blank" rel="noopener noreferrer" className="hm-follow">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden>
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
          Follow @hivecoin_sol
          <span aria-hidden className="jn-arrow">→</span>
        </a>
      </div>
    </div>
  )
}
