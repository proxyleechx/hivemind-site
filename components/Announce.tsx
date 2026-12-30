'use client'

import { FormEvent, useEffect, useState } from 'react'
import { announceText, DEV_WALLET, SESSION_EVENT, SESSION_KEY } from '../lib/signin'
import { provider } from './Chat'
import './announce.css'

type Note = { text: string; at: number }

export default function Announce() {
  const [note, setNote] = useState<Note | null>(null)
  const [closed, setClosed] = useState(0) // time of the announcement the visitor dismissed
  const [dev, setDev] = useState(false)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    // only decides whether to show the panel; the server checks the signature of every post
    const check = () => {
      try {
        setDev(JSON.parse(localStorage.getItem(SESSION_KEY) ?? '{}').address === DEV_WALLET)
      } catch {
        setDev(false)
      }
    }
    check()
    window.addEventListener(SESSION_EVENT, check)
    return () => window.removeEventListener(SESSION_EVENT, check)
  }, [])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    let stopped = false
    async function poll() {
      clearTimeout(timer)
      if (document.hidden) return
      try {
        const res = await fetch('/api/announce')
        const data = await res.json()
        if (res.ok && !stopped) setNote(data.note)
      } catch {
        // keep what is on screen
      }
      clearTimeout(timer)
      if (!stopped) timer = setTimeout(poll, 8000)
    }
    poll()
    document.addEventListener('visibilitychange', poll)
    return () => {
      stopped = true
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', poll)
    }
  }, [])

  async function publish(message: string) {
    const wallet = provider()
    if (!wallet) return setStatus('No wallet found in this browser.')
    setBusy(true)
    setStatus('')
    try {
      await wallet.connect()
      const time = Date.now()
      const signed = await wallet.signMessage(new TextEncoder().encode(announceText(time, message)), 'utf8')
      const signature = btoa(String.fromCharCode(...(signed.signature ?? signed)))
      const res = await fetch('/api/announce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ time, text: message, signature }),
      })
      const data = await res.json()
      if (res.ok) {
        setNote(data.note)
        setText('')
        setStatus(message ? 'Live for 10 minutes.' : 'Taken down.')
      } else setStatus(data.error)
    } catch {
      setStatus('Signing was cancelled.')
    }
    setBusy(false)
  }

  function send(e: FormEvent) {
    e.preventDefault()
    if (text.trim() && !busy) publish(text.trim())
  }

  return (
    <>
      <div className="an-live" role="status">
        {note && note.at !== closed && (
          <div key={note.at} className="an-banner">
            <img src="/logo.png" alt="" width={313} height={286} />
            <p><b>Announcement</b>{note.text}</p>
            <button type="button" onClick={() => setClosed(note.at)} aria-label="Close announcement">
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden><path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
            </button>
          </div>
        )}
      </div>

      {dev && (
        <div className="an-dev">
          {open && (
            <form onSubmit={send}>
              <textarea value={text} onChange={(e) => setText(e.target.value)} maxLength={160} rows={3} placeholder="Tell everyone on the site" aria-label="Announcement" />
              <div>
                <button type="button" onClick={() => publish('')} disabled={busy || !note}>Take down</button>
                <button type="submit" disabled={busy || !text.trim()}>{busy ? 'Sign in wallet…' : 'Send to everyone'}</button>
              </div>
              <p role="status">{status}</p>
            </form>
          )}
          <button type="button" className="an-toggle" onClick={() => setOpen(!open)} aria-expanded={open}>
            {open ? 'Close' : 'Dev announce'}
          </button>
        </div>
      )}
    </>
  )
}
