'use client'

import { useEffect } from 'react'

/** Stops the looping animations of blocks that are not on screen. */
export default function PauseOffscreen() {
  useEffect(() => {
    const obs = new IntersectionObserver((entries) =>
      entries.forEach((e) => e.target.classList.toggle('hm-off', !e.isIntersecting)),
    )
    document.querySelectorAll('.hm-emblem, .web, .tk').forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])
  return null
}
