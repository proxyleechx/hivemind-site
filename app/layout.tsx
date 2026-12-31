import './globals.css'
import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Space_Grotesk } from 'next/font/google'

const display = Space_Grotesk({ subsets: ['latin'], variable: '--font-display' })

const description = 'HIVEMIND is a memecoin with a live on-chain holder network on Solana. $HIVE launches soon on Pump.fun.'

export const metadata: Metadata = {
  metadataBase: new URL('https://www.hivecoin.pro'),
  title: 'HIVEMIND | $HIVE on Solana',
  description,
  openGraph: { title: 'HIVEMIND', description, type: 'website' },
  twitter: { card: 'summary_large_image', title: 'HIVEMIND', description },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable} ${display.variable}`}>
      <body className="font-sans antialiased text-white">{children}</body>
    </html>
  )
}
