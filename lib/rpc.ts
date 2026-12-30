const PUBLIC = 'https://api.mainnet-beta.solana.com'

/** Forgives the usual paste mistakes: quotes, a "SOLANA_RPC_URL=" prefix, spaces, or only the Helius key. */
function clean(value = '') {
  const url = value.match(/https:\/\/[^\s"'<>]+/)?.[0]
  if (url) return url
  const key = value.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i)?.[0]
  return key ? `https://mainnet.helius-rpc.com/?api-key=${key}` : PUBLIC
}
const RPC = clean(process.env.SOLANA_RPC_URL)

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
    console.error('private RPC failed', error instanceof Error && error.message.startsWith(method) ? error.message : `${method}: ${error instanceof Error ? error.name : 'error'}`)
    return call(PUBLIC, method, params)
  }
}
