import type { NextRequest } from 'next/server'
import { getMint } from '../../../lib/mint'

const RPC = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com'
const SYSTEM_PROGRAM = '11111111111111111111111111111111'
const TTL = 10_000

async function rpc(method: string, params: unknown[]) {
  const res = await fetch(RPC, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  })
  const json = await res.json()
  if (!res.ok || json.error) throw new Error(`${method} failed`)
  return json.result
}

async function supply(MINT: string) {
  return Number((await rpc('getTokenSupply', [MINT])).value.uiAmountString)
}

async function accounts(keys: string[]): Promise<any[]> {
  return (await rpc('getMultipleAccounts', [keys, { encoding: 'jsonParsed' }])).value
}

async function topHolders(MINT: string) {
  const [largest, total] = await Promise.all([rpc('getTokenLargestAccounts', [MINT]), supply(MINT)])
  const rows: { address: string; uiAmount: number | null }[] = largest.value
  const tokenAccounts = await accounts(rows.map((r) => r.address))

  const byOwner = new Map<string, number>()
  rows.forEach((r, i) => {
    const owner: string | undefined = tokenAccounts[i]?.data?.parsed?.info?.owner
    if (owner) byOwner.set(owner, (byOwner.get(owner) ?? 0) + (r.uiAmount ?? 0))
  })

  const top = [...byOwner].filter(([, amount]) => amount > 0).sort((a, b) => b[1] - a[1]).slice(0, 10)
  const owners = top.length ? await accounts(top.map(([owner]) => owner)) : []

  return {
    state: 'live' as const,
    updatedAt: Date.now(),
    holders: top.map(([address, amount], i) => ({
      address,
      amount,
      share: total ? (amount / total) * 100 : 0,
      // Bonding curve and pool accounts belong to a program, not to a person
      pool: !!owners[i] && owners[i].owner !== SYSTEM_PROGRAM,
    })),
  }
}

let cached: { at: number; mint: string; data: Promise<object> } | null = null

export async function GET(request: NextRequest) {
  const owner = request.nextUrl.searchParams.get('owner')
  const MINT = await getMint()

  if (owner !== null) {
    if (!/^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(owner)) {
      return Response.json({ state: 'invalid' }, { status: 400 })
    }
    if (!MINT) return Response.json({ state: 'prelaunch' })
    try {
      const [result, total] = await Promise.all([
        rpc('getTokenAccountsByOwner', [owner, { mint: MINT }, { encoding: 'jsonParsed' }]),
        supply(MINT),
      ])
      const balance = result.value.reduce(
        (sum: number, a: any) => sum + Number(a.account.data.parsed.info.tokenAmount.uiAmountString),
        0,
      )
      return Response.json({ state: 'live', balance, share: total ? (balance / total) * 100 : 0 })
    } catch {
      return Response.json({ state: 'error' }, { status: 502 })
    }
  }

  if (!MINT) return Response.json({ state: 'prelaunch' })
  if (!cached || cached.mint !== MINT || Date.now() - cached.at > TTL) {
    // Failures are cached too, so a rate-limited RPC isn't retried by every visitor
    cached = { at: Date.now(), mint: MINT, data: topHolders(MINT).catch(() => ({ state: 'error' })) }
  }
  return Response.json(await cached.data, {
    headers: { 'Cache-Control': 'public, s-maxage=10' },
  })
}
