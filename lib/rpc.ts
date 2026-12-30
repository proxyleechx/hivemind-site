const PUBLIC = 'https://api.mainnet-beta.solana.com'
const RPC = process.env.SOLANA_RPC_URL || PUBLIC

async function call(url: string, method: string, params: unknown[]) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
    cache: 'no-store',
    signal: AbortSignal.timeout(8000),
  })
  const json = await res.json()
  if (!res.ok || json.error) throw new Error(`${method} failed: ${res.status} ${json.error?.message ?? ''}`)
  return json.result
}

/** The private RPC first; the public one keeps balances and the chat working if it is down. */
export async function rpc(method: string, params: unknown[]) {
  try {
    return await call(RPC, method, params)
  } catch (error) {
    if (RPC === PUBLIC) throw error
    // the message names the method and status only, never the URL with its key
    console.error('private RPC failed', error instanceof Error && error.message.startsWith(method) ? error.message : method)
    return call(PUBLIC, method, params)
  }
}
