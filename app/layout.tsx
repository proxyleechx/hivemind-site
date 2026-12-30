import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'HIVEMIND | Collective Intelligence Protocol on Solana',
  description: 'AI-powered collective intelligence network on Solana. Hold $HIVE, become a node, earn rewards from every network transaction.',
  openGraph: {
    title: 'HIVEMIND Protocol',
    description: 'Collective Intelligence on Solana. Every holder is a node.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'HIVEMIND Protocol',
    description: 'Collective Intelligence on Solana. Every holder is a node.',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
