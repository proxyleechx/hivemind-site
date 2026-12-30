import type { NextRequest } from 'next/server'
import { getMint } from '../../../lib/mint'
import { rpc } from '../../../lib/rpc'

/**
 * Market cap at the buy that started the wallet's current holding: if it sold everything
 * and bought again, the clock restarts. Answers { mcap: null } whenever this cannot be
 * told for sure (tokens received by transfer, very long history, data unavailable).
 */

const WSOL = 'So11111111111111111111111111111111111111112'
const STABLES = ['EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']
const found = new Map<string, { at: number; mcap: number }>()

const LOOK_BACK = 25 // transactions

function held(balances: any[] | undefined, owner: string, mint: string) {
  return (balances ?? [])
    .filter((b) => b.owner === owner && b.mint === mint)
    .reduce((sum, b) => sum + Number(b.uiTokenAmount.uiAmountString), 0)
}

/** What the owner paid in this transaction, or null if it was not a buy. */
function readBuy(tx: any, owner: string, mint: string) {
  const { meta, transaction } = tx
  const tokens = held(meta.postTokenBalances, owner, mint) - held(meta.preTokenBalances, owner, mint)
  if (tokens <= 0) return null

  const i = transaction.message.accountKeys.findIndex((k: any) => (k.pubkey ?? k) === owner)
  const lamports = i < 0 ? 0 : (meta.preBalances[i] - meta.postBalances[i]) / 1e9
  const wsol = held(meta.preTokenBalances, owner, WSOL) - held(meta.postTokenBalances, owner, WSOL)
  const sol = lamports + wsol
  const usd = STABLES.reduce((sum, s) => sum + held(meta.preTokenBalances, owner, s) - held(meta.postTokenBalances, owner, s), 0)

  // below this it is only fees and rent, so the tokens came as a transfer
  if (usd > 0.5) return { tokens, usd, sol: 0 }
  return sol > 0.004 ? { tokens, usd: 0, sol } : null
}

async function solPrice(time: number) {
  const url = `https://data-api.binance.vision/api/v3/klines?symbol=SOLUSDT&interval=1m&limit=1&startTime=${(time - 60) * 1000}`
  const res = await fetch(url, { signal: AbortSignal.timeout(6000) })
  const price = Number((await res.json())?.[0]?.[4])
  if (!price) throw new Error('no price')
  return price
}

async function entry(owner: string, mint: string): Promise<number | null> {
  const accounts = await rpc('getTokenAccountsByOwner', [owner, { mint }, { encoding: 'jsonParsed' }])
  const history: { signature: string; slot: number; err: unknown }[] = []
  for (const a of accounts.value) history.push(...(await rpc('getSignaturesForAddress', [a.pubkey, { limit: LOOK_BACK }])))
  history.sort((a, b) => b.slot - a.slot) // newest first

  // walk back until the transaction where the wallet went from nothing to something
  for (const { signature } of history.filter((h) => !h.err).slice(0, LOOK_BACK)) {
    const tx = await rpc('getTransaction', [signature, { encoding: 'jsonParsed', maxSupportedTransactionVersion: 1 }])
    if (!tx) return null
    const before = held(tx.meta.preTokenBalances, owner, mint)
    if (before >= 1 || held(tx.meta.postTokenBalances, owner, mint) <= before) continue

    const buy = readBuy(tx, owner, mint)
    if (!buy) return null
    const usd = buy.usd || buy.sol * (await solPrice(tx.blockTime))
    const supply = Number((await rpc('getTokenSupply', [mint])).value.uiAmountString)
    return (usd / buy.tokens) * supply
  }
  return null
}

export async function GET(request: NextRequest) {
  const owner = request.nextUrl.searchParams.get('owner') ?? ''
  const mint = await getMint()
  if (!mint || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(owner)) return Response.json({ mcap: null })

  const key = `${mint}:${owner}`
  const known = found.get(key)
  if (known && Date.now() - known.at < 60_000) return Response.json({ mcap: known.mcap })
  try {
    const mcap = await entry(owner, mint)
    if (mcap) {
      if (found.size > 5000) found.clear()
      found.set(key, { at: Date.now(), mcap })
    }
    return Response.json({ mcap })
  } catch {
    return Response.json({ mcap: null })
  }
}
