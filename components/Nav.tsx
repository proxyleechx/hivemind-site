'use client'

import { useEffect, useRef, useState } from 'react'
import { COLORS } from '../lib/config'
import CaButton from './CaButton'
import './nav.css'

const LINKS = [
  { id: 'home', label: 'Home' },
  { id: 'holders', label: 'Hive' },
  { id: 'chat', label: 'Chat' },
  { id: 'token', label: 'Token' },
  { id: 'community', label: 'Community' },
]

export default function Nav() {
  const [solid, setSolid] = useState(false)
  const [active, setActive] = useState('home')
  const [pill, setPill] = useState({ x: 0, w: 0 })
  const listRef = useRef<HTMLUListElement>(null)
  const picked = useRef(0) // until when a clicked link wins over the scroll position
  const side = useRef('holders') // Hive and Chat share a row on wide screens

  const pick = (id: string) => {
    picked.current = performance.now() + 1500
    if (id === 'holders' || id === 'chat') side.current = id
    setActive(id)
    const el = document.getElementById(id)
    if (!el || id === 'home') return
    el.classList.remove('hm-hit')
    void el.offsetWidth // restart the animation on a repeated click
    el.classList.add('hm-hit')
  }

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      setSolid(window.scrollY > 24)
      // The active section is the last one whose top has passed the navbar.
      let current = 'home'
      for (const { id } of LINKS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= 140) current = id
      }
      const hive = document.getElementById('holders')
      const chat = document.getElementById('chat')
      if (current === 'chat' && hive && chat && Math.abs(hive.getBoundingClientRect().top - chat.getBoundingClientRect().top) < 40) current = side.current
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2
      if (atEnd && window.scrollY > 0) current = LINKS[LINKS.length - 1].id
      if (performance.now() > picked.current) setActive(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  useEffect(() => {
    const list = listRef.current
    if (!list) return
    const measure = () => {
      const link = list.querySelector<HTMLElement>(`[data-id="${active}"]`)
      if (!link) return
      setPill({ x: link.offsetLeft, w: link.offsetWidth })
      // On narrow screens the link row scrolls sideways; keep the active link in view.
      list.scrollTo({ left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2, behavior: 'smooth' })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(list)
    return () => observer.disconnect()
  }, [active])

  const style = { '--bg': COLORS.bg, '--violet': COLORS.violet, '--green': COLORS.green } as React.CSSProperties

  return (
    <header className={`nav ${solid ? 'nav-solid' : ''}`} style={style}>
      <nav className="nav-inner" aria-label="Main">
        <a href="#home" className="nav-brand">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/logo.png" alt="" width={313} height={286} className="nav-logo" />
          <span className="nav-word">HIVEMIND</span>
        </a>

        <ul ref={listRef} className="nav-links">
          <li aria-hidden className="nav-pill" style={{ transform: `translateX(${pill.x}px)`, width: pill.w }} />
          {LINKS.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} onClick={() => pick(id)} data-id={id} aria-current={active === id ? 'true' : undefined} className="nav-link">
                {label}
              </a>
            </li>
          ))}
        </ul>

        <div className="nav-end">
          <CaButton compact />
        <a
          href="https://twitter.com/hivecoin_sol"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="HIVEMIND on X"
          className="nav-x"
        >
          <svg viewBox="0 0 24 24" width="15" height="15" fill="currentColor" aria-hidden>
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
          </svg>
        </a>
        </div>
      </nav>
    </header>
  )
}
