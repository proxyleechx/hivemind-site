const RPC = process.env.SOLANA_RPC_URL || 'https://api.mainnet-beta.solana.com'

export async function rpc(method: string, params: unknown[]) {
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
