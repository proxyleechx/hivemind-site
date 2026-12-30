import './hivemind.css'
import AddressCheck from '../components/AddressCheck'
import Announce from '../components/Announce'
import CaButton from '../components/CaButton'
import Chat from '../components/Chat'
import CommunitySection from '../components/CommunitySection'
import HiveBackground from '../components/HiveBackground'
import HiveWeb from '../components/HiveWeb'
import Nav from '../components/Nav'
import PauseOffscreen from '../components/PauseOffscreen'
import SmoothScroll from '../components/SmoothScroll'
import TokenSection from '../components/TokenSection'

const hexPoints = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2
    return `${(100 + r * Math.cos(a)).toFixed(2)},${(100 + r * Math.sin(a)).toFixed(2)}`
  }).join(' ')

export default function Page() {
  return (
    <div className="hm-page">
      <HiveBackground />
      <SmoothScroll />
      <PauseOffscreen />
      <Nav />

      <Announce />
      <main className="relative z-10">
        <section id="home" className="mx-auto grid max-w-6xl items-center gap-8 px-5 pb-8 pt-28 md:pt-32 md:grid-cols-[1.15fr_0.85fr]">
          <div className="order-2 md:order-1">
            <h1 className="hx-title hm-title text-[clamp(3rem,9vw,6.5rem)] leading-[0.95]" aria-label="HIVEMIND">
              {[...'HIVEMIND'].map((letter, i) => (
                <span key={i} aria-hidden style={{ animationDelay: `${i * 0.055}s` }}>{letter}</span>
              ))}
            </h1>
            <p className="hm-rise hm-lead mt-6" style={{ animationDelay: '0.1s' }}>
              <span>A live on-chain network on Solana.</span>
              <span>Every holder is a <b>node</b></span>
              <span>you can see in the <b>hive</b>.</span>
            </p>
            <p className="hm-rise mt-4 flex items-center gap-2 text-sm text-white/60" style={{ animationDelay: '0.2s' }}>
              <img src="/solana.png" alt="" width={128} height={100} className="w-5" />
              Built on Solana
            </p>
            <div className="hm-rise hx-actions mt-8 max-w-xl space-y-3" style={{ animationDelay: '0.3s' }}>
              <CaButton />
              <AddressCheck />
            </div>
          </div>
          <div className="hm-emblem order-1 md:order-2">
            <svg viewBox="0 0 200 200" aria-hidden>
              {[96, 78, 60].map((r, i) => (
                <polygon key={r} className={`hm-ring hm-ring-${i}`} points={hexPoints(r)} />
              ))}
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <g key={i} transform={`rotate(${i * 60 - 90} 100 100)`}>
                  <line className="hx-thread" x1="140" y1="100" x2="188" y2="100" style={{ animationDelay: `${0.4 + i * 0.08}s` }} />
                  <circle className="hx-signal" cx="188" cy="100" r="2.6" style={{ animationDelay: `${1.2 + ((i * 5) % 6) * 0.4}s` }} />
                  <g className="hx-cell" style={{ animationDelay: `${0.2 + i * 0.08}s` }}>
                    <polygon className="hx-node" points="196,100 192,107 184,107 180,100 184,93 192,93" />
                  </g>
                </g>
              ))}
            </svg>
            <img src="/logo.png" alt="HIVEMIND logo" width={313} height={286} className="hm-logo" />
          </div>
        </section>

        <div className="hm-reveal mx-auto grid max-w-7xl gap-x-6 px-5 lg:grid-cols-[minmax(0,1fr)_23rem]">
          <section id="holders" className="py-8">
            <HiveWeb />
          </section>

          <section id="chat" className="flex flex-col py-8">
            <Chat />
          </section>
        </div>

        <section id="token" className="mx-auto max-w-6xl px-5 py-10">
          <TokenSection />
        </section>

        <section id="community" className="mx-auto max-w-6xl px-5 pb-16 pt-8">
          <CommunitySection />
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] px-5 py-6 text-center text-xs text-white/40">
        &copy; 2026 HIVEMIND
      </footer>
    </div>
  )
}
