'use client'

import { useSyncExternalStore } from 'react'
import { MINT } from '../lib/config'

// One poller shared by every component that shows the CA
let mint = MINT
let timer: ReturnType<typeof setInterval> | undefined
const listeners = new Set<() => void>()

async function refresh() {
  if (document.hidden) return
  try {
    const next: string = (await (await fetch('/api/mint')).json()).mint
    if (next && next !== mint) {
      mint = next
      listeners.forEach((l) => l())
    }
  } catch {
    // keep the last known value
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (!timer) {
    refresh()
    timer = setInterval(refresh, 5000)
    document.addEventListener('visibilitychange', refresh)
  }
  return () => {
    listeners.delete(listener)
    if (!listeners.size) {
      clearInterval(timer)
      timer = undefined
      document.removeEventListener('visibilitychange', refresh)
    }
  }
}

export const useMint = () => useSyncExternalStore(subscribe, () => mint, () => MINT)
