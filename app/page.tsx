'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import './hivemind.css'

/* ================================================================
   NEURAL CANVAS - Subtle particle background
   ================================================================ */
function NeuralCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mouseRef = useRef({ x: -1000, y: -1000 })

  useEffect(() => {
    const canvas = canvasRef.current!
    const ctx = canvas.getContext('2d')!
    let raf: number
    let particles: { x: number; y: number; vx: number; vy: number; r: number; color: string }[] = []

    function resize() {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    function init() {
      resize()
      const count = Math.min(50, Math.floor((canvas.width * canvas.height) / 22000))
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        r: Math.random() * 1.5 + 0.5,
        color: Math.random() > 0.8 ? '#8b5cf6' : Math.random() > 0.6 ? '#00d4ff' : '#00ff88',
      }))
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const mx = mouseRef.current.x
      const my = mouseRef.current.y

      for (const p of particles) {
        const dxm = mx - p.x
        const dym = my - p.y
        const dm = Math.sqrt(dxm * dxm + dym * dym)
        if (dm < 200 && dm > 0) {
          p.vx += (dxm / dm) * 0.012
          p.vy += (dym / dm) * 0.012
        }
        p.x += p.vx
        p.y += p.vy
        p.vx *= 0.998
        p.vy *= 0.998
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1
        p.x = Math.max(0, Math.min(canvas.width, p.x))
        p.y = Math.max(0, Math.min(canvas.height, p.y))
      }

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < 150) {
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.strokeStyle = `rgba(0,255,136,${(1 - dist / 150) * 0.08})`
            ctx.lineWidth = 0.5
            ctx.stroke()
          }
        }
      }

      for (const p of particles) {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.globalAlpha = 0.6
        ctx.fill()
        ctx.globalAlpha = 1
      }

      raf = requestAnimationFrame(animate)
    }

    function onMouse(e: MouseEvent) {
      mouseRef.current = { x: e.clientX, y: e.clientY }
    }

    init()
    animate()
    window.addEventListener('resize', resize)
    window.addEventListener('mousemove', onMouse)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('mousemove', onMouse)
    }
  }, [])

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none opacity-50" />
}

/* ================================================================
   ICON - Consistent stroke icon component
   ================================================================ */
function SvgIcon({ d, size = 20, className = '' }: { d: string; size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={d} />
    </svg>
  )
}

/* ================================================================
   LOGO - Hex cluster matching brand identity
   ================================================================ */
function HiveLogo({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none">
      <path d="M16 2l12 7v14l-12 7L4 23V9l12-7z" stroke="#00ff88" strokeWidth="1.5" fill="rgba(0,255,136,0.04)" />
      <path d="M16 8l7 4v8l-7 4-7-4v-8l7-4z" stroke="#00ff88" strokeWidth="1" opacity="0.5" />
      <circle cx="16" cy="16" r="2" fill="#00ff88" opacity="0.8" />
    </svg>
  )
}

function TwitterIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  )
}

function TelegramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
      <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />
    </svg>
  )
}

/* ================================================================
   HOLDER CHECKER - Paste address, check node status
   ================================================================ */
function HolderChecker() {
  const [address, setAddress] = useState('')
  const [status, setStatus] = useState<'idle' | 'checking' | 'result' | 'error'>('idle')

  const isValid = (addr: string) => /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(addr.trim())

  const check = () => {
    const trimmed = address.trim()
    if (!trimmed) return
    if (!isValid(trimmed)) { setStatus('error'); return }
    setStatus('checking')
    setTimeout(() => setStatus('result'), 1200)
  }

  return (
    <div className="max-w-xl">
      <div className="flex gap-3">
        <input
          value={address}
          onChange={(e) => { setAddress(e.target.value); if (status !== 'idle') setStatus('idle') }}
          onKeyDown={(e) => e.key === 'Enter' && check()}
          placeholder="Enter your Solana address..."
          className="hm-input flex-1 px-4 py-3 rounded-xl text-sm text-white placeholder-gray-600"
        />
        <button
          onClick={check}
          disabled={!address.trim()}
          className="shrink-0 px-5 py-3 rounded-xl bg-[#00ff88] text-[#050510] text-sm font-semibold disabled:opacity-30 disabled:cursor-not-allowed hover:brightness-110 transition"
        >
          Check
        </button>
      </div>

      {status === 'error' && (
        <p className="text-red-400 text-sm mt-3">Enter a valid Solana address (32-44 base58 characters).</p>
      )}

      {status === 'checking' && (
        <div className="flex items-center gap-2 mt-4 text-sm text-gray-400">
          <div className="w-4 h-4 border-2 border-[#00ff88]/30 border-t-[#00ff88] rounded-full hm-spinner" />
          Checking network...
        </div>
      )}

      {status === 'result' && (
        <div className="mt-4 p-5 rounded-xl bg-white/[0.02] border border-white/[0.06]">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2 h-2 rounded-full bg-[#00ff88] hm-live" />
            <span className="text-sm font-medium text-[#00ff88]">Valid Solana Address</span>
          </div>
          <p className="text-sm text-gray-400 leading-relaxed">
            $HIVE has not launched yet, so there are no holdings to check. Nothing is saved.
          </p>
        </div>
      )}
    </div>
  )
}

/* ================================================================
   MAIN PAGE
   ================================================================ */
export default function HivemindPage() {
  const [scrolled, setScrolled] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const sections = document.querySelectorAll('section[id]')
    const obs = new IntersectionObserver(
      (entries) => { entries.forEach((e) => { if (e.isIntersecting) setActiveSection(e.target.id) }) },
      { threshold: 0.2, rootMargin: '-80px 0px -40% 0px' },
    )
    sections.forEach((s) => obs.observe(s))
    return () => obs.disconnect()
  }, [])

  const copyCA = useCallback(() => {
    navigator.clipboard.writeText('TBA')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [])

  const navLinks = [
    { label: 'Protocol', id: 'protocol' },
    { label: 'Token', id: 'tokenomics' },
    { label: 'Roadmap', id: 'roadmap' },
  ]

  const roadmap = [
    { title: 'Genesis', active: true, items: ['Token Launch', 'Website & Branding', 'Community Building', 'Initial Liquidity'] },
    { title: 'Awakening', items: ['DEX Listings', 'Strategic Partnerships', 'Holder Dashboard', 'Marketing Campaign'] },
    { title: 'Evolution', items: ['AI Integration', 'Governance System', 'Community Events', '10K Nodes Target'] },
    { title: 'Transcendence', items: ['Multi-chain Expansion', 'Full DAO Governance', 'Advanced AI Features', '100K Nodes'] },
  ]

  return (
    <div className="hm-page">
      <NeuralCanvas />

      {/* ======= NAV ======= */}
      <nav className={`fixed top-0 w-full z-50 hm-nav ${scrolled ? 'hm-nav-solid' : ''}`}>
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2">
            <HiveLogo />
            <span className="text-sm font-bold tracking-tight">
              HIVE<span className="text-[#00ff88]">MIND</span>
            </span>
          </a>

          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className={`hm-nav-link text-sm ${activeSection === link.id ? 'text-white active' : 'text-gray-500 hover:text-gray-300'}`}
              >
                {link.label}
              </a>
            ))}
          </div>

          <a href="#community" className="text-xs font-semibold px-4 py-2 rounded-full bg-[#00ff88] text-[#050510] hover:brightness-110 transition">
            Join Network
          </a>
        </div>
      </nav>

      {/* ======= HERO ======= */}
      <section id="hero" className="relative z-10 min-h-screen flex items-center justify-center text-center px-6">
        <div className="hm-hero-glow" />
        <div className="relative z-10 max-w-2xl">
          <h1 className="hm-hero-title text-6xl md:text-8xl font-black tracking-tighter text-white leading-none mb-4">
            HIVEMIND
          </h1>
          <p className="hm-hero-sub text-lg md:text-xl text-gray-400 font-light tracking-wide mb-5">
            Collective Intelligence Protocol
          </p>
          <p className="hm-hero-desc text-sm text-gray-500 max-w-md mx-auto mb-8 leading-relaxed">
            A community memecoin on Solana where every holder is a node
            &mdash; one collective mind.
          </p>
          <div className="hm-hero-cta">
            <a
              href="#checker"
              className="inline-flex items-center gap-2 bg-[#00ff88] text-[#050510] font-semibold px-6 py-3 rounded-full text-sm hover:brightness-110 transition"
            >
              Enter the Network
              <SvgIcon d="M5 12h14m-6-6l6 6-6 6" size={16} />
            </a>
          </div>
          <p className="hm-hero-cta mt-12 text-xs text-gray-600 flex items-center justify-center gap-1.5">
            Built on
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-[#9945FF]" fill="currentColor"><circle cx="12" cy="12" r="10" /></svg>
            Solana
          </p>
        </div>
      </section>

      <div className="hm-sep max-w-4xl mx-auto" />

      {/* ======= PROTOCOL ======= */}
      <section id="protocol" className="relative z-10 py-24 md:py-32 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-14">
            How the Network Works
          </h2>

          <div className="space-y-12">
            <div className="flex items-start gap-4">
              <div className="shrink-0 w-10 h-10 rounded-lg bg-[#00ff88]/[0.06] flex items-center justify-center text-[#00ff88]">
                <SvgIcon d="M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.47 3 5.74V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 0 0-7-7zM9 21h6" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[#00ff88] mb-1">Collective Nodes</h3>
                <p className="text-sm text-gray-400 leading-relaxed max-w-lg">
                  Every $HIVE holder becomes a node in the network. The network is its community.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="shrink-0 w-10 h-10 rounded-lg bg-[#00d4ff]/[0.06] flex items-center justify-center text-[#00d4ff]">
                <SvgIcon d="M6 3h12l4 6-10 13L2 9zM12 22V9M2 9h20" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[#00d4ff] mb-1">Fair Launch</h3>
                <p className="text-sm text-gray-400 leading-relaxed max-w-lg">
                  $HIVE launches on Pump.fun, where anyone can buy on the same bonding curve from the first block.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="shrink-0 w-10 h-10 rounded-lg bg-[#8b5cf6]/[0.06] flex items-center justify-center text-[#8b5cf6]">
                <SvgIcon d="M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48 2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48 2.83-2.83" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-[#8b5cf6] mb-1">No Token Tax</h3>
                <p className="text-sm text-gray-400 leading-relaxed max-w-lg">
                  $HIVE is a standard Pump.fun token with no extra buy or sell tax. Platform trading fees still apply.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="hm-sep max-w-4xl mx-auto" />

      {/* ======= HOLDER CHECKER ======= */}
      <section id="checker" className="relative z-10 py-24 md:py-32 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
            Check Your Node Status
          </h2>
          <p className="text-sm text-gray-500 mb-10">
            Enter your Solana address to view your position in the network.
          </p>
          <HolderChecker />
        </div>
      </section>

      <div className="hm-sep max-w-4xl mx-auto" />

      {/* ======= TOKENOMICS ======= */}
      <section id="tokenomics" className="relative z-10 py-24 md:py-32 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-12">
            <span className="text-[#00ff88]">$HIVE</span> Token
          </h2>

          <dl className="max-w-md divide-y divide-white/[0.06] text-sm">
            {[['Total Supply', '1,000,000,000'], ['Launch', 'Pump.fun'], ['Extra buy / sell tax', 'None']].map(([k, v]) => (
              <div key={k} className="flex justify-between py-3">
                <dt className="text-gray-500">{k}</dt>
                <dd className="font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="text-xs text-gray-500 mt-5">$HIVE is a memecoin. Its price can go to zero; nothing here is financial advice.</p>
        </div>
      </section>

      <div className="hm-sep max-w-4xl mx-auto" />

      {/* ======= ROADMAP ======= */}
      <section id="roadmap" className="relative z-10 py-24 md:py-32 px-6">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-14">
            Roadmap
          </h2>

          <div className="hm-timeline space-y-10">
            {roadmap.map((r, idx) => (
              <div key={r.title} className="relative flex gap-5">
                <div className="shrink-0 relative z-10">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    r.active
                      ? 'bg-[#00ff88] text-[#050510]'
                      : 'bg-white/[0.06] text-gray-500 border border-white/[0.1]'
                  }`}>
                    {idx + 1}
                  </div>
                </div>
                <div className="pb-2">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="text-lg font-bold tracking-wide">{r.title}</h3>
                    {r.active && (
                      <span className="text-[10px] font-bold tracking-wider text-[#00ff88] bg-[#00ff88]/10 px-2 py-0.5 rounded-full uppercase">
                        Current
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {r.items.map((item) => (
                      <span key={item} className="text-xs px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-gray-400">
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="hm-sep max-w-4xl mx-auto" />

      {/* ======= COMMUNITY ======= */}
      <section id="community" className="relative z-10 py-24 md:py-32 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">
            Join the Network
          </h2>
          <p className="text-gray-500 text-sm mb-10">
            Be part of the collective. Every node counts.
          </p>

          <div className="flex flex-wrap justify-center gap-4 mb-12">
            <a
              href="https://twitter.com/hivemind_sol"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-sm font-medium hover:bg-white/[0.06] hover:border-white/[0.1] transition-all"
            >
              <TwitterIcon /> Twitter
            </a>
            <a
              href="https://t.me/hivemind_sol"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-white/[0.03] border border-white/[0.06] text-sm font-medium hover:bg-white/[0.06] hover:border-white/[0.1] transition-all"
            >
              <TelegramIcon /> Telegram
            </a>
          </div>

          <div>
            <p className="text-xs text-gray-600 mb-2">Contract Address</p>
            <button
              onClick={copyCA}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-sm text-gray-400 hover:border-[#00ff88]/20 hover:text-white transition-all"
            >
              <span>TBA &mdash; Coming Soon</span>
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                {copied
                  ? <path d="M20 6L9 17l-5-5" />
                  : <path d="M8 4v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7.242a2 2 0 0 0-.602-1.43L16.083 2.57A2 2 0 0 0 14.685 2H10a2 2 0 0 0-2 2zM16 18v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h2" />
                }
              </svg>
            </button>
          </div>
        </div>
      </section>

      {/* ======= FOOTER ======= */}
      <footer className="relative z-10 border-t border-white/[0.04] py-8 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <HiveLogo size={20} />
            <span className="text-sm font-semibold text-gray-600">HIVEMIND Protocol</span>
          </div>
          <p className="text-xs text-gray-700">&copy; 2026 HIVEMIND. All rights reserved.</p>
          <div className="flex items-center gap-1 text-xs text-gray-700">
            <span>Powered by</span>
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-[#9945FF]" fill="currentColor"><circle cx="12" cy="12" r="10" /></svg>
            <span>Solana</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
