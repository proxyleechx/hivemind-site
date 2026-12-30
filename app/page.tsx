'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import './hivemind.css'

/* ================================================================
   NEURAL NETWORK CANVAS - Animated particle background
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
      const count = Math.min(80, Math.floor((canvas.width * canvas.height) / 15000))
      particles = Array.from({ length: count }, () => ({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.4,
        vy: (Math.random() - 0.5) * 0.4,
        r: Math.random() * 2 + 0.5,
        color: Math.random() > 0.75 ? '#8b5cf6' : Math.random() > 0.5 ? '#00d4ff' : '#00ff88',
      }))
    }

    function animate() {
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      const mx = mouseRef.current.x
      const my = mouseRef.current.y
      const maxDist = 160

      for (const p of particles) {
        // Mouse attraction
        const dxm = mx - p.x
        const dym = my - p.y
        const dm = Math.sqrt(dxm * dxm + dym * dym)
        if (dm < 200 && dm > 0) {
          p.vx += (dxm / dm) * 0.015
          p.vy += (dym / dm) * 0.015
        }

        p.x += p.vx
        p.y += p.vy

        // Damping
        p.vx *= 0.998
        p.vy *= 0.998

        // Bounds
        if (p.x < 0 || p.x > canvas.width) p.vx *= -1
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1
        p.x = Math.max(0, Math.min(canvas.width, p.x))
        p.y = Math.max(0, Math.min(canvas.height, p.y))
      }

      // Connections
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x
          const dy = particles[i].y - particles[j].y
          const dist = Math.sqrt(dx * dx + dy * dy)
          if (dist < maxDist) {
            const opacity = (1 - dist / maxDist) * 0.12
            ctx.beginPath()
            ctx.moveTo(particles[i].x, particles[i].y)
            ctx.lineTo(particles[j].x, particles[j].y)
            ctx.strokeStyle = `rgba(0,255,136,${opacity})`
            ctx.lineWidth = 0.6
            ctx.stroke()
          }
        }
      }

      // Particles
      for (const p of particles) {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2)
        ctx.fillStyle = p.color
        ctx.shadowBlur = 12
        ctx.shadowColor = p.color
        ctx.fill()
        ctx.shadowBlur = 0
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

  return <canvas ref={canvasRef} className="fixed inset-0 z-0 pointer-events-none opacity-70" />
}

/* ================================================================
   SCROLL REVEAL - IntersectionObserver hook
   ================================================================ */
function useScrollReveal() {
  useEffect(() => {
    const els = document.querySelectorAll('.hm-reveal')
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('visible') }),
      { threshold: 0.1, rootMargin: '0px 0px -40px 0px' },
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [])
}

/* ================================================================
   ANIMATED COUNTER - counts up when visible
   ================================================================ */
function Counter({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(0)
  const started = useRef(false)

  useEffect(() => {
    const el = ref.current!
    const obs = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !started.current) {
        started.current = true
        const dur = 1800
        const start = performance.now()
        const step = (now: number) => {
          const t = Math.min((now - start) / dur, 1)
          const ease = 1 - Math.pow(1 - t, 3)
          setDisplay(Math.floor(ease * value))
          if (t < 1) requestAnimationFrame(step)
        }
        requestAnimationFrame(step)
      }
    }, { threshold: 0.5 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [value])

  return <span ref={ref}>{prefix}{display.toLocaleString()}{suffix}</span>
}

/* ================================================================
   SVG ICONS
   ================================================================ */
const Icon = ({ d, className = 'w-6 h-6' }: { d: string; className?: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d={d} />
  </svg>
)

function HexLogo({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40">
      <polygon points="20,2 36,11 36,29 20,38 4,29 4,11" fill="none" stroke="#00ff88" strokeWidth="1.5" opacity="0.8" />
      <polygon points="20,8 30,14 30,26 20,32 10,26 10,14" fill="rgba(0,255,136,0.08)" stroke="#00ff88" strokeWidth="0.8" opacity="0.5" />
      <circle cx="20" cy="20" r="3" fill="#00ff88" opacity="0.9" />
      <line x1="20" y1="17" x2="20" y2="10" stroke="#00ff88" strokeWidth="0.6" opacity="0.4" />
      <line x1="22.6" y1="18.5" x2="28" y2="15" stroke="#00ff88" strokeWidth="0.6" opacity="0.4" />
      <line x1="22.6" y1="21.5" x2="28" y2="25" stroke="#00ff88" strokeWidth="0.6" opacity="0.4" />
      <line x1="20" y1="23" x2="20" y2="30" stroke="#00ff88" strokeWidth="0.6" opacity="0.4" />
      <line x1="17.4" y1="21.5" x2="12" y2="25" stroke="#00ff88" strokeWidth="0.6" opacity="0.4" />
      <line x1="17.4" y1="18.5" x2="12" y2="15" stroke="#00ff88" strokeWidth="0.6" opacity="0.4" />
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
   MAIN PAGE
   ================================================================ */
export default function HivemindPage() {
  useScrollReveal()
  const [scrolled, setScrolled] = useState(false)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const copyCA = useCallback(() => {
    navigator.clipboard.writeText('TBA — Coming Soon')
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }, [])

  const features = [
    {
      icon: 'M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.47 3 5.74V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 0 0-7-7zM9 21h6',
      title: 'Collective Intelligence',
      desc: 'Every node strengthens the network. AI algorithms aggregate insights from all participants for optimal decision-making.',
      color: '#00ff88',
    },
    {
      icon: 'M6 3h12l4 6-10 13L2 9zM12 22V9M2 9h20',
      title: 'Node Rewards',
      desc: 'Hold $HIVE to become an active node. Earn rewards proportional to your stake from every network transaction.',
      color: '#00d4ff',
    },
    {
      icon: 'M12 2v4m0 12v4M4.93 4.93l2.83 2.83m8.48 8.48 2.83 2.83M2 12h4m12 0h4M4.93 19.07l2.83-2.83m8.48-8.48 2.83-2.83',
      title: 'Deflationary Engine',
      desc: 'Every transaction feeds the burn mechanism. Supply decreases over time, concentrating value among committed nodes.',
      color: '#8b5cf6',
    },
  ]

  const steps = [
    { num: '01', title: 'CONNECT', desc: 'Acquire $HIVE tokens and connect your Solana wallet to join the network as a node.' },
    { num: '02', title: 'CONTRIBUTE', desc: 'Your stake strengthens the collective. The more you hold, the greater your influence and weight in the network.' },
    { num: '03', title: 'EARN', desc: 'Receive proportional rewards from all network activity. Fees are redistributed to nodes in real-time.' },
  ]

  const tokenomics = [
    { label: 'Liquidity Pool', pct: 85, color: '#00ff88' },
    { label: 'Network Rewards', pct: 10, color: '#00d4ff' },
    { label: 'Development', pct: 5, color: '#8b5cf6' },
  ]

  const roadmap = [
    {
      phase: 'Phase 1',
      title: 'GENESIS',
      active: true,
      items: ['Token Launch', 'Website & Branding', 'Community Building', 'Initial Liquidity'],
    },
    {
      phase: 'Phase 2',
      title: 'AWAKENING',
      items: ['DEX Listings', 'Strategic Partnerships', 'Staking Dashboard', 'Marketing Campaign'],
    },
    {
      phase: 'Phase 3',
      title: 'EVOLUTION',
      items: ['AI Integration', 'Governance System', 'Cross-DEX Rewards', '10K Nodes Target'],
    },
    {
      phase: 'Phase 4',
      title: 'TRANSCENDENCE',
      items: ['Multi-chain Expansion', 'Full DAO Governance', 'Advanced AI Features', '100K Nodes'],
    },
  ]

  return (
    <div className="hm-page">
      <NeuralCanvas />

      {/* ======= NAVIGATION ======= */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${scrolled ? 'hm-nav-glass' : ''}`}>
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2.5 group">
            <HexLogo />
            <span className="text-lg font-bold tracking-tight">
              HIVE<span className="text-[#00ff88]">MIND</span>
            </span>
          </a>

          <div className="hidden md:flex items-center gap-8">
            {['About', 'Network', 'Tokenomics', 'Roadmap'].map((s) => (
              <a key={s} href={`#${s.toLowerCase()}`} className="text-sm text-gray-400 hover:text-white transition-colors">
                {s}
              </a>
            ))}
          </div>

          <a
            href="#community"
            className="bg-[#00ff88] text-[#050510] text-sm font-bold px-4 py-2 rounded-lg hm-neon-hover"
          >
            Join the Hive
          </a>
        </div>
      </nav>

      {/* ======= HERO ======= */}
      <section id="hero" className="relative z-10 min-h-screen flex items-center justify-center text-center px-6">
        <div className="hm-hero-glow" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/[0.04] border border-white/[0.08] text-xs text-gray-400 mb-10">
            <div className="w-1.5 h-1.5 rounded-full bg-[#00ff88] hm-live" />
            Built on Solana
          </div>

          <h1 className="text-7xl md:text-[7rem] font-black tracking-tighter leading-[0.85] mb-5">
            <span className="hm-shimmer">HIVEMIND</span>
          </h1>

          <p className="text-xl md:text-2xl text-gray-300 font-light tracking-wide mb-5">
            Collective Intelligence Protocol
          </p>

          <p className="text-gray-500 max-w-lg mx-auto mb-10 leading-relaxed">
            The first AI-powered network on Solana where every holder is a node.
            Stake, contribute, and earn together as one collective mind.
          </p>

          <div className="flex flex-wrap gap-4 justify-center mb-20">
            <button className="bg-[#00ff88] text-[#050510] font-bold px-7 py-3.5 rounded-xl text-sm hm-neon-hover">
              Enter the Network
            </button>
            <button className="border border-[#00ff88]/25 text-[#00ff88] font-medium px-7 py-3.5 rounded-xl text-sm hover:bg-[#00ff88]/[0.08] hover:border-[#00ff88]/40 transition-all">
              Read Whitepaper
            </button>
          </div>

          {/* Live stats */}
          <div className="flex flex-wrap justify-center gap-10 md:gap-16">
            {[
              { val: 1247, label: 'Active Nodes' },
              { val: 847290, label: 'Rewards Distributed', prefix: '$' },
              { val: 24, label: 'Network APY', suffix: '.7%' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-2xl md:text-3xl font-bold text-[#00ff88]">
                  <Counter value={s.val} prefix={s.prefix} suffix={s.suffix} />
                </div>
                <div className="text-xs text-gray-500 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="absolute bottom-8 left-1/2 hm-bounce text-gray-600">
          <Icon d="M6 9l6 6 6-6" className="w-5 h-5" />
        </div>
      </section>

      {/* ======= FEATURES ======= */}
      <section id="about" className="relative z-10 py-28 md:py-36 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 hm-reveal">
            <p className="text-xs font-semibold tracking-[0.3em] text-[#00ff88]/70 uppercase mb-3">Why Hivemind</p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              The Network is <span className="text-[#00ff88]">Alive</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 hm-stagger">
            {features.map((f) => (
              <div
                key={f.title}
                className="hm-reveal bg-white/[0.02] border border-white/[0.06] rounded-2xl p-7 backdrop-blur-sm hm-card-glow"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-5"
                  style={{ background: `${f.color}12`, border: `1px solid ${f.color}25` }}
                >
                  <Icon d={f.icon} className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-semibold mb-2" style={{ color: f.color }}>{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="hm-glow-line max-w-4xl mx-auto" />

      {/* ======= HOW IT WORKS ======= */}
      <section className="relative z-10 py-28 md:py-36 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16 hm-reveal">
            <p className="text-xs font-semibold tracking-[0.3em] text-[#00d4ff]/70 uppercase mb-3">How It Works</p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              Three Steps to the <span className="text-[#00d4ff]">Hive</span>
            </h2>
          </div>

          <div className="space-y-8 hm-stagger">
            {steps.map((s) => (
              <div key={s.num} className="hm-reveal flex gap-6 items-start">
                <div className="shrink-0 w-14 h-14 rounded-2xl bg-[#00d4ff]/[0.06] border border-[#00d4ff]/15 flex items-center justify-center">
                  <span className="text-lg font-bold text-[#00d4ff]">{s.num}</span>
                </div>
                <div className="pt-1">
                  <h3 className="text-lg font-bold tracking-wide mb-1">{s.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="hm-glow-line max-w-4xl mx-auto" />

      {/* ======= NETWORK STATS ======= */}
      <section id="network" className="relative z-10 py-28 md:py-36 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16 hm-reveal">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00ff88]/[0.06] border border-[#00ff88]/15 text-xs text-[#00ff88] mb-4">
              <div className="w-1.5 h-1.5 rounded-full bg-[#00ff88] hm-live" /> Live Network
            </div>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              The <span className="text-[#00ff88]">Network</span>
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 hm-stagger">
            {[
              { label: 'Total Nodes', value: 1247, color: '#00ff88' },
              { label: 'Total Value Locked', value: 2400000, prefix: '$', color: '#00d4ff' },
              { label: 'Daily Rewards', value: 12840, suffix: ' $HIVE', color: '#8b5cf6' },
              { label: 'Burn Rate', value: 2, suffix: '.1% / mo', color: '#ff6b81' },
            ].map((s) => (
              <div
                key={s.label}
                className="hm-reveal bg-white/[0.02] border border-white/[0.06] rounded-2xl p-5 text-center hm-card-glow"
              >
                <div className="text-2xl md:text-3xl font-bold mb-1" style={{ color: s.color }}>
                  <Counter value={s.value} prefix={s.prefix} suffix={s.suffix} />
                </div>
                <div className="text-xs text-gray-500">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="hm-glow-line max-w-4xl mx-auto" />

      {/* ======= TOKENOMICS ======= */}
      <section id="tokenomics" className="relative z-10 py-28 md:py-36 px-6">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16 hm-reveal">
            <p className="text-xs font-semibold tracking-[0.3em] text-[#8b5cf6]/70 uppercase mb-3">Tokenomics</p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              <span className="text-[#00ff88]">$HIVE</span> Token
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Distribution */}
            <div className="hm-reveal bg-white/[0.02] border border-white/[0.06] rounded-2xl p-7">
              <h3 className="text-sm font-semibold text-gray-300 mb-6">Distribution</h3>
              <div className="space-y-5">
                {tokenomics.map((t) => (
                  <div key={t.label}>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-400">{t.label}</span>
                      <span className="font-semibold" style={{ color: t.color }}>{t.pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/[0.04] overflow-hidden">
                      <div className="hm-bar-fill h-full rounded-full" style={{ width: `${t.pct}%`, background: t.color }} />
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-5 border-t border-white/[0.06]">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Total Supply</span>
                  <span className="font-mono font-semibold text-white">1,000,000,000</span>
                </div>
              </div>
            </div>

            {/* Fee Structure */}
            <div className="hm-reveal bg-white/[0.02] border border-white/[0.06] rounded-2xl p-7">
              <h3 className="text-sm font-semibold text-gray-300 mb-6">Fee Mechanism</h3>
              <div className="space-y-5">
                <div className="p-4 rounded-xl bg-[#00ff88]/[0.04] border border-[#00ff88]/10">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-semibold text-[#00ff88]">Buy Tax</span>
                    <span className="text-lg font-bold text-[#00ff88]">2%</span>
                  </div>
                  <p className="text-xs text-gray-500">100% redistributed to all $HIVE holders</p>
                </div>
                <div className="p-4 rounded-xl bg-[#8b5cf6]/[0.04] border border-[#8b5cf6]/10">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-semibold text-[#8b5cf6]">Sell Tax</span>
                    <span className="text-lg font-bold text-[#8b5cf6]">3%</span>
                  </div>
                  <p className="text-xs text-gray-500">2% to holders + 1% permanent burn</p>
                </div>
              </div>
              <div className="mt-6 p-4 rounded-xl bg-white/[0.02] border border-white/[0.04]">
                <p className="text-xs text-gray-400 leading-relaxed">
                  Every transaction strengthens the network. Rewards flow automatically — no staking, no claiming, no gas fees. Just hold.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="hm-glow-line max-w-4xl mx-auto" />

      {/* ======= ROADMAP ======= */}
      <section id="roadmap" className="relative z-10 py-28 md:py-36 px-6">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-16 hm-reveal">
            <p className="text-xs font-semibold tracking-[0.3em] text-[#00d4ff]/70 uppercase mb-3">Roadmap</p>
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight">
              The <span className="text-[#00d4ff]">Path</span> Forward
            </h2>
          </div>

          <div className="hm-timeline space-y-10">
            {roadmap.map((r, idx) => (
              <div key={r.phase} className="hm-reveal relative flex gap-5">
                <div className="shrink-0 relative z-10">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                      r.active
                        ? 'bg-[#00ff88] text-[#050510] shadow-[0_0_20px_rgba(0,255,136,0.4)]'
                        : 'bg-white/[0.06] text-gray-500 border border-white/[0.1]'
                    }`}
                  >
                    {idx + 1}
                  </div>
                </div>
                <div className="pb-2">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-[10px] font-semibold tracking-[0.2em] text-gray-500 uppercase">{r.phase}</span>
                    {r.active && (
                      <span className="text-[10px] font-bold tracking-wider text-[#00ff88] bg-[#00ff88]/10 px-2 py-0.5 rounded-full uppercase">
                        Current
                      </span>
                    )}
                  </div>
                  <h3 className="text-xl font-bold tracking-wide mb-3">{r.title}</h3>
                  <div className="flex flex-wrap gap-2">
                    {r.items.map((item) => (
                      <span
                        key={item}
                        className="text-xs px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-gray-400"
                      >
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

      <div className="hm-glow-line max-w-4xl mx-auto" />

      {/* ======= COMMUNITY ======= */}
      <section id="community" className="relative z-10 py-28 md:py-36 px-6">
        <div className="max-w-2xl mx-auto text-center">
          <div className="hm-reveal">
            <h2 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
              Join the <span className="hm-shimmer">Hive</span>
            </h2>
            <p className="text-gray-400 mb-10">
              Be part of the collective. Every voice matters. Every node counts.
            </p>
          </div>

          <div className="hm-reveal flex flex-wrap justify-center gap-4 mb-12">
            <a
              href="https://twitter.com/hivemind_sol"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm font-medium hover:bg-white/[0.08] hover:border-white/[0.15] transition-all"
            >
              <TwitterIcon /> Twitter
            </a>
            <a
              href="https://t.me/hivemind_sol"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 px-6 py-3 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm font-medium hover:bg-white/[0.08] hover:border-white/[0.15] transition-all"
            >
              <TelegramIcon /> Telegram
            </a>
          </div>

          {/* Contract Address */}
          <div className="hm-reveal">
            <p className="text-xs text-gray-500 mb-2">Contract Address</p>
            <button
              onClick={copyCA}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06] font-mono text-sm text-gray-400 hover:border-[#00ff88]/20 hover:text-white transition-all"
            >
              <span>TBA — Coming Soon</span>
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
      <footer className="relative z-10 border-t border-white/[0.04] py-10 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <HexLogo size={24} />
            <span className="text-sm font-semibold text-gray-500">
              HIVEMIND Protocol
            </span>
          </div>
          <p className="text-xs text-gray-600">
            &copy; 2025 HIVEMIND Protocol. All rights reserved.
          </p>
          <div className="flex items-center gap-1 text-xs text-gray-600">
            <span>Powered by</span>
            <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 text-[#9945FF]" fill="currentColor">
              <circle cx="12" cy="12" r="10" />
            </svg>
            <span>Solana</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
