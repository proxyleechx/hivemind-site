'use client'

import { FormEvent, useRef, useState } from 'react'

type Result =
  | { state: 'idle' | 'checking' | 'prelaunch' | 'invalid' | 'error' }
  | { state: 'live'; balance: number; share: number }

export default function AddressCheck() {
  const [address, setAddress] = useState('')
  const [result, setResult] = useState<Result>({ state: 'idle' })
  const latest = useRef(0)

  async function check(e: FormEvent) {
    e.preventDefault()
    const owner = address.trim()
    if (!owner) return
    if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(owner)) return setResult({ state: 'invalid' })
    const id = ++latest.current
    setResult({ state: 'checking' })
    let next: Result
    try {
      next = await (await fetch(`/api/holders?owner=${encodeURIComponent(owner)}`)).json()
    } catch {
      next = { state: 'error' }
    }
    // Ignore an answer for an address the visitor has since edited
    if (id === latest.current) setResult(next)
  }

  return (
    <div className="w-full max-w-xl">
      <form onSubmit={check} className="cell">
        <div className="cell-in flex gap-2 p-1.5">
        <input
          value={address}
          onChange={(e) => { setAddress(e.target.value); latest.current++; setResult({ state: 'idle' }) }}
          placeholder="Paste your Solana address"
          aria-label="Solana address"
          spellCheck={false}
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent px-3 text-sm text-white placeholder:text-gray-500 caret-[#14f195] outline-none"
        />
        <button
          type="submit"
          disabled={!address.trim() || result.state === 'checking'}
          className="hexbtn shrink-0"
        >
          {result.state === 'checking' ? 'Checking…' : 'Check'}
        </button>
        </div>
      </form>

      <div aria-live="polite" className="text-sm">
        {result.state === 'invalid' && <p className="mt-2 text-red-400">That is not a valid Solana address.</p>}
        {result.state === 'error' && <p className="mt-2 text-red-400">Couldn&apos;t reach Solana. Try again in a moment.</p>}
        {result.state === 'prelaunch' && (
          <p className="mt-2 text-gray-400">$HIVE isn&apos;t live yet, so there&apos;s nothing to check. Nothing is saved.</p>
        )}
        {result.state === 'live' && (
          <p className="mt-2 text-gray-300">
            {result.balance > 0 ? (
              <>
                You&apos;re a node: <span className="font-semibold text-[#14f195]">{result.balance.toLocaleString('en-US', { maximumFractionDigits: 2 })} $HIVE</span> ({result.share.toFixed(4)}% of supply)
              </>
            ) : (
              'This wallet holds no $HIVE.'
            )}
          </p>
        )}
      </div>
    </div>
  )
}
