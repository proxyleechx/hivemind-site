import type { NextRequest } from 'next/server'
import { getMint } from '../../../lib/mint'
import { rpc } from '../../../lib/rpc'

/**
 * Market cap at the wallet's first buy. Answers { mcap: null } whenever it cannot be
 * told for sure (tokens received by transfer, very long history, data unavailable).
 */

const WSOL = 'So11111111111111111111111111111111111111112'
const STABLES = ['EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v', 'Es9vMFrzaCERmJfrF4H2FYD4KCoNkY11McCe8BenwNYB']
const found = new Map<string, number>() // a first buy never changes

/** The account's successful transactions, oldest first. */
async function oldestSignatures(account: string) {
  let before: string | undefined
  let all: { signature: string; err: unknown }[] = [] // newest first
  for (let page = 0; page < 3; page++) {
    const batch: { signature: string; err: unknown }[] = await rpc('getSignaturesForAddress', [account, { limit: 1000, before }])
    all = all.concat(batch)
    if (batch.length < 1000) return all.filter((s) => !s.err).map((s) => s.signature).reverse()
    before = batch[batch.length - 1].signature
  }
  return [] // too much history to reach the beginning
}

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
  const signatures: string[] = []
  for (const a of accounts.value) signatures.push(...(await oldestSignatures(a.pubkey)).slice(0, 4))

  let first: { time: number; tokens: number; usd: number; sol: number } | null = null
  for (const signature of signatures.slice(0, 8)) {
    const tx = await rpc('getTransaction', [signature, { encoding: 'jsonParsed', maxSupportedTransactionVersion: 0 }])
    const buy = tx && readBuy(tx, owner, mint)
    if (buy && (!first || tx.blockTime < first.time)) first = { time: tx.blockTime, ...buy }
  }
  if (!first) return null

  const usd = first.usd || first.sol * (await solPrice(first.time))
  const supply = Number((await rpc('getTokenSupply', [mint])).value.uiAmountString)
  return (usd / first.tokens) * supply
}

export async function GET(request: NextRequest) {
  const owner = request.nextUrl.searchParams.get('owner') ?? ''
  const mint = await getMint()
  if (!mint || !/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(owner)) return Response.json({ mcap: null })

  const key = `${mint}:${owner}`
  const known = found.get(key)
  if (known) return Response.json({ mcap: known })
  try {
    const mcap = await entry(owner, mint)
    if (mcap) {
      if (found.size > 5000) found.clear()
      found.set(key, mcap)
    }
    return Response.json({ mcap })
  } catch {
    return Response.json({ mcap: null })
  }
}
