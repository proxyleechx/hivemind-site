'use client'

import { FormEvent, useEffect, useRef, useState } from 'react'
import { SESSION_EVENT, SESSION_KEY as KEY, signInText, type Message } from '../lib/signin'
import './chat.css'

type Session = { address: string; time: number; signature: string }
type State = 'loading' | 'prelaunch' | 'off' | 'error' | 'open'

const short = (a: string) => `${a.slice(0, 4)}…${a.slice(-4)}`

/** Phantom, Solflare and Backpack inject a provider into the page. */
export const provider = () => {
  const w = window as any
  return w.phantom?.solana ?? w.solflare ?? w.backpack ?? w.solana
}

export default function Chat() {
  const [state, setState] = useState<State>('loading')
  const [messages, setMessages] = useState<Message[]>([])
  const [session, setSession] = useState<Session | null>(null)
  const [text, setText] = useState('')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const list = useRef<HTMLUListElement>(null)

  useEffect(() => {
    try {
      const saved: Session = JSON.parse(localStorage.getItem(KEY) ?? '')
      if (Date.now() - saved.time < 86_000_000) setSession(saved)
    } catch {
      // nothing saved
    }
  }, [])

  // poll only while the chat is on screen
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>
    let visible = false
    let stopped = false
    async function poll() {
      clearTimeout(timer)
      if (!visible || document.hidden || stopped) return
      try {
        const data = await (await fetch('/api/chat')).json()
        if (stopped) return
        setState(data.state)
        if (data.messages) setMessages(data.messages)
      } catch {
        setState((s) => (s === 'open' ? s : 'error'))
      }
      clearTimeout(timer)
      timer = setTimeout(poll, 4000)
    }
    const obs = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      poll()
    })
    obs.observe(box.current!)
    document.addEventListener('visibilitychange', poll)
    return () => {
      stopped = true
      clearTimeout(timer)
      obs.disconnect()
      document.removeEventListener('visibilitychange', poll)
    }
  }, [])

  const last = messages[messages.length - 1]?.id
  useEffect(() => {
    list.current?.scrollTo({ top: list.current.scrollHeight })
  }, [last])

  async function connect() {
    const wallet = provider()
    if (!wallet) return setNote('No wallet found in this browser.')
    setBusy(true)
    setNote('')
    try {
      const res = await wallet.connect()
      const address = String(res?.publicKey ?? wallet.publicKey)
      const time = Date.now()
      const signed = await wallet.signMessage(new TextEncoder().encode(signInText(address, time)), 'utf8')
      const signature = btoa(String.fromCharCode(...(signed.signature ?? signed)))
      const next = { address, time, signature }
      setSession(next)
      localStorage.setItem(KEY, JSON.stringify(next))
      window.dispatchEvent(new Event(SESSION_EVENT))
    } catch {
      setNote('Sign-in was cancelled.')
    }
    setBusy(false)
  }

  function leave() {
    localStorage.removeItem(KEY)
    window.dispatchEvent(new Event(SESSION_EVENT))
    setSession(null)
    provider()?.disconnect?.()
  }

  async function send(e: FormEvent) {
    e.preventDefault()
    if (!session || !text.trim() || busy) return
    setBusy(true)
    setNote('')
    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...session, text }),
      })
      const data = await res.json()
      if (res.ok) {
        setMessages((m) => [...m, data.message])
        setText('')
      } else {
        setNote(data.error)
        if (res.status === 401) leave()
      }
    } catch {
      setNote('Could not send. Try again.')
    }
    setBusy(false)
  }

  const open = state === 'open'
  const empty =
    state === 'loading' ? 'Loading…'
    : state === 'prelaunch' ? 'The chat opens at launch.'
    : state === 'off' ? 'The chat is being set up.'
    : state === 'error' ? 'The chat is unavailable right now.'
    : 'No messages yet. Say hi to the hive.'

  return (
    <div ref={box} className="ch-wrap">
      <h2 className="web-title">Hive Chat</h2>
      <div className="ch">
        <ul ref={list} className="ch-list" data-lenis-prevent aria-live="polite">
          {open && messages.length ? (
            messages.map((m) => (
              <li key={m.id} className={m.from === session?.address ? 'ch-mine' : ''}>
                <span>{short(m.from)}</span>
                <p>{m.text}</p>
              </li>
            ))
          ) : (
            <li className="ch-empty">{empty}</li>
          )}
        </ul>

        {session ? (
          <form onSubmit={send} className="ch-bar">
            <input value={text} onChange={(e) => setText(e.target.value)} maxLength={200} disabled={!open}
              placeholder={open ? 'Write to the hive' : 'Opens at launch'} aria-label="Message" />
            <button type="submit" className="hexbtn" disabled={!open || !text.trim() || busy}>Send</button>
          </form>
        ) : (
          <div className="ch-bar ch-join">
            <button type="button" className="hexbtn" onClick={connect} disabled={busy}>
              {busy ? 'Waiting for wallet…' : 'Connect wallet'}
            </button>
            <p>Only holders can write. You sign a message; nothing is sent or spent.</p>
          </div>
        )}
        <p className="ch-note">
          {note}
          {note.startsWith('No wallet') && (
            <> <a href={`https://phantom.app/ul/browse/${encodeURIComponent('https://www.hivecoin.pro')}?ref=${encodeURIComponent('https://www.hivecoin.pro')}`}>Open in Phantom</a></>
          )}
          {session && <button type="button" onClick={leave}>Disconnect {short(session.address)}</button>}
        </p>
      </div>
    </div>
  )
}
