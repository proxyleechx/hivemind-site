import { isUnsafe, signedBy, type Message } from '../../../lib/chat'
import { getMint } from '../../../lib/mint'
import { rpc } from '../../../lib/rpc'
import { add, hasStore, mayPost, read } from '../../../lib/store'

let cached: { at: number; mint: string; messages: Message[] } | null = null
const holders = new Map<string, number>() // wallet -> trusted until

async function holds(wallet: string, mint: string) {
  const key = `${mint}:${wallet}`
  if ((holders.get(key) ?? 0) > Date.now()) return true
  const accounts = await rpc('getTokenAccountsByOwner', [wallet, { mint }, { encoding: 'jsonParsed' }])
  const balance = accounts.value.reduce((sum: number, a: any) => sum + Number(a.account.data.parsed.info.tokenAmount.uiAmountString), 0)
  if (balance <= 0) return false
  if (holders.size > 5000) holders.clear()
  holders.set(key, Date.now() + 60_000)
  return true
}

export async function GET() {
  const mint = await getMint()
  if (!mint) return Response.json({ state: 'prelaunch' })
  if (!hasStore) return Response.json({ state: 'off' })
  try {
    if (!cached || cached.mint !== mint || Date.now() - cached.at > 3000) {
      cached = { at: Date.now(), mint, messages: await read(mint) }
    }
    return Response.json({ state: 'open', messages: cached.messages }, { headers: { 'Cache-Control': 'public, s-maxage=3' } })
  } catch {
    return Response.json({ state: 'error' }, { status: 502 })
  }
}

const fail = (error: string, status = 400) => Response.json({ error }, { status })

export async function POST(request: Request) {
  const mint = await getMint()
  if (!mint || !hasStore) return fail('The chat is not open yet.', 403)
  const body = await request.json().catch(() => null)
  const { address, time, signature } = body ?? {}
  if (typeof address !== 'string' || typeof signature !== 'string' || !signedBy(address, Number(time), signature)) {
    return fail('Connect your wallet again.', 401)
  }
  const text = String(body.text ?? '').replace(/\s+/g, ' ').trim()
  if (!text || text.length > 200) return fail('Messages are 1 to 200 characters.')
  if (isUnsafe(text)) return fail('Links and addresses are not allowed.')
  try {
    if (!(await holds(address, mint))) return fail('Only $HIVE holders can write.', 403)
    if (!(await mayPost(address, 5))) return fail('Slow down a little.', 429)
    const message = { id: crypto.randomUUID(), from: address, text, at: Date.now() }
    await add(mint, message)
    cached = null
    return Response.json({ message })
  } catch {
    return fail('Could not send. Try again.', 502)
  }
}
