'use client'

import { useEffect } from 'react'
import Lenis from 'lenis'

// Height of the compact navbar (see nav.css).
const NAV_OFFSET = 56

export default function SmoothScroll() {
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    let lenis: Lenis | null = null

    const apply = () => {
      lenis?.destroy()
      lenis = media.matches
        ? null
        : new Lenis({ autoRaf: true, lerp: 0.085, anchors: { offset: -NAV_OFFSET } })
      // Without Lenis, native anchor jumps still need to clear the navbar.
      document.documentElement.style.scrollPaddingTop = lenis ? '' : `${NAV_OFFSET}px`
    }

    apply()
    media.addEventListener('change', apply)
    return () => {
      media.removeEventListener('change', apply)
      lenis?.destroy()
      document.documentElement.style.scrollPaddingTop = ''
    }
  }, [])

  return null
}
