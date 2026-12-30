import './globals.css'
import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Michroma } from 'next/font/google'

const display = Michroma({ weight: '400', subsets: ['latin'], variable: '--font-display' })

const description = 'HIVEMIND is a community memecoin on Solana. $HIVE launches soon on Pump.fun.'

export const metadata: Metadata = {
  title: 'HIVEMIND | $HIVE on Solana',
  description,
  openGraph: { title: 'HIVEMIND', description, type: 'website' },
  twitter: { card: 'summary', title: 'HIVEMIND', description },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${display.variable}`}>
      <body className="font-sans antialiased text-white">{children}</body>
    </html>
  )
}
