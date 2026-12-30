'use client'

import { useState } from 'react'
import { useMint } from './useMint'

export default function CaButton({ compact = false }: { compact?: boolean }) {
  const mint = useMint()
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    await navigator.clipboard.writeText(mint)
    setCopied(true)
    setTimeout(() => setCopied(false), 1500)
  }

  const text = !mint ? (compact ? 'soon' : 'not launched yet') : compact ? `${mint.slice(0, 4)}…${mint.slice(-4)}` : mint

  return (
    <button type="button" onClick={copy} disabled={!mint} className={compact ? 'ca ca-compact' : 'ca'} aria-label={mint ? 'Copy contract address' : 'Contract address: not launched yet'}>
      <span className="ca-tag">CA</span>
      <span className="ca-value">{copied ? 'Copied' : text}</span>
      {mint && !compact && <span className="ca-copy">Copy</span>}
    </button>
  )
}
