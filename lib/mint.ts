import { MINT } from './config'

const ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/

/** Server only. Reads `hive_mint` from Vercel Global Config, so the CA can change without a rebuild. */
export async function getMint(): Promise<string> {
  return (await readMint()).mint
}

/** `linked` says whether the store answered, which is worth checking before launch day. */
export async function readMint(): Promise<{ mint: string; linked: boolean }> {
  let linked = false
  const connection = process.env.EDGE_CONFIG
  if (connection) {
    try {
      const url = new URL(connection)
      url.pathname += '/item/hive_mint'
      const res = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(3000) })
      linked = res.ok
      const value: unknown = res.ok ? await res.json() : null
      if (typeof value === 'string' && ADDRESS.test(value)) return { mint: value, linked }
    } catch {
      // fall through to the build-time value
    }
  }
  return { mint: MINT, linked }
}
