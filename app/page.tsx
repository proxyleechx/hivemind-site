import './hivemind.css'
import AddressCheck from '../components/AddressCheck'
import CaButton from '../components/CaButton'
import HiveBackground from '../components/HiveBackground'
import Holders from '../components/Holders'
import Nav from '../components/Nav'
import Roadmap from '../components/Roadmap'
import SmoothScroll from '../components/SmoothScroll'

const hexPoints = (r: number) =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 2
    return `${(100 + r * Math.cos(a)).toFixed(2)},${(100 + r * Math.sin(a)).toFixed(2)}`
  }).join(' ')

const facts = [
  ['1B', 'Total supply'],
  ['0%', 'Extra token tax'],
  ['Pump.fun', 'Fair launch'],
]

const socials = [
  ['X', '@hivemind_sol', 'https://twitter.com/hivemind_sol'],
  ['Telegram', 'hivemind_sol', 'https://t.me/hivemind_sol'],
]

export default function Page() {
  return (
    <div className="hm-page">
      <HiveBackground />
      <SmoothScroll />
      <Nav />

      <main className="relative z-10">
        <section id="home" className="mx-auto grid min-h-[92svh] max-w-6xl content-center items-center gap-8 px-5 pb-10 pt-24 md:grid-cols-[1.15fr_0.85fr]">
          <div className="order-2 md:order-1">
            <h1 className="hm-rise text-[clamp(2.1rem,6.2vw,4.5rem)] leading-none">HIVEMIND</h1>
            <p className="hm-rise mt-5 max-w-md text-lg text-white/70" style={{ animationDelay: '0.1s' }}>
              A community memecoin where every holder is a node in one collective mind.
            </p>
            <p className="hm-rise mt-4 flex items-center gap-2 text-sm text-white/60" style={{ animationDelay: '0.2s' }}>
              <img src="/solana.png" alt="" width={128} height={100} className="w-5" />
              Built on Solana
            </p>
            <div className="hm-rise mt-8 max-w-xl space-y-3" style={{ animationDelay: '0.3s' }}>
              <CaButton />
              <AddressCheck />
            </div>
          </div>
          <div className="hm-emblem order-1 md:order-2">
            <svg viewBox="0 0 200 200" aria-hidden>
              {[96, 78, 60].map((r, i) => (
                <polygon key={r} className={`hm-ring hm-ring-${i}`} points={hexPoints(r)} />
              ))}
            </svg>
            <img src="/logo.png" alt="HIVEMIND logo" width={313} height={286} className="hm-logo" />
          </div>
        </section>

        <section id="holders" className="mx-auto max-w-3xl px-5 py-14">
          <Holders />
        </section>

        <section id="token" className="mx-auto max-w-3xl px-5 py-14">
          <h2 className="text-2xl sm:text-3xl">$HIVE</h2>
          <dl className="hm-comb mt-8">
            {facts.map(([value, label]) => (
              <div key={label} className="hm-comb-cell">
                <div className="hm-comb-in">
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </section>

        <section id="roadmap" className="mx-auto max-w-5xl px-5 py-14">
          <Roadmap />
        </section>

        <section id="community" className="mx-auto max-w-3xl px-5 py-14">
          <h2 className="text-2xl sm:text-3xl">Join the hive</h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {socials.map(([name, handle, href]) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="cell hm-social">
                <span className="cell-in flex items-center justify-between gap-4 px-6 py-5">
                  <span className="font-display text-base">{name}</span>
                  <span className="text-sm text-white/60">{handle} &rarr;</span>
                </span>
              </a>
            ))}
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-white/[0.06] px-5 py-6 text-center text-xs text-white/40">
        &copy; 2026 HIVEMIND. $HIVE is a memecoin: its price can go to zero. Not financial advice.
      </footer>
    </div>
  )
}
