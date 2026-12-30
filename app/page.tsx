import './hivemind.css'
import AddressCheck from '../components/AddressCheck'
import HiveBackground from '../components/HiveBackground'
import Holders from '../components/Holders'
import Nav from '../components/Nav'
import Roadmap from '../components/Roadmap'
import SmoothScroll from '../components/SmoothScroll'
import { MINT } from '../lib/config'

const facts = [
  ['Supply', '1,000,000,000'],
  ['Launch', 'Pump.fun'],
  ['Extra token tax', 'None'],
]

const socials = [
  ['X / Twitter', 'https://twitter.com/hivemind_sol'],
  ['Telegram', 'https://t.me/hivemind_sol'],
]

export default function Page() {
  return (
    <div className="hm-page">
      <div aria-hidden className="hm-aurora" />
      <HiveBackground />
      <SmoothScroll />
      <Nav />

      <main className="relative z-10">
        <section id="home" className="flex min-h-[92svh] flex-col items-center justify-center px-5 pb-12 pt-24 text-center">
          <img src="/logo.png" alt="HIVEMIND logo" width={313} height={286} className="hm-logo w-28 sm:w-36" />
          <h1 className="hm-rise mt-6 pl-[0.22em] text-4xl font-semibold tracking-[0.22em] sm:text-6xl" style={{ animationDelay: '0.1s' }}>
            HIVEMIND
          </h1>
          <p className="hm-rise mt-3 flex items-center gap-2 text-sm text-white/60" style={{ animationDelay: '0.2s' }}>
            <img src="/solana.png" alt="" width={85} height={68} className="w-5" />
            Built on Solana
          </p>
          <p className="hm-rise mt-4 max-w-md text-balance text-base text-white/70" style={{ animationDelay: '0.3s' }}>
            A community memecoin where every holder is a node in one collective mind.
          </p>
          <div className="hm-rise mt-7 w-full" style={{ animationDelay: '0.4s' }}>
            <AddressCheck />
          </div>
          <p className="hm-rise mt-4 break-all text-xs text-white/45" style={{ animationDelay: '0.5s' }}>
            CA: {MINT || 'not launched yet'}
          </p>
        </section>

        <section id="holders" className="mx-auto max-w-3xl px-5 py-14">
          <Holders />
        </section>

        <section id="token" className="mx-auto max-w-3xl px-5 py-14">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">$HIVE</h2>
          <dl className="mt-6 grid gap-3 sm:grid-cols-3">
            {facts.map(([k, v]) => (
              <div key={k} className="hm-card rounded-2xl px-5 py-4">
                <dt className="text-xs text-white/50">{k}</dt>
                <dd className="mt-1 text-lg font-semibold tabular-nums">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="roadmap" className="mx-auto max-w-5xl px-5 py-14">
          <Roadmap />
        </section>

        <section id="community" className="mx-auto max-w-3xl px-5 py-14 text-center">
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Join the hive</h2>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {socials.map(([label, href]) => (
              <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="hm-card rounded-full px-6 py-3 text-sm font-medium">
                {label}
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
