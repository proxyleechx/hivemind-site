import type { Message } from './chat'

/*
 * Chat storage: Upstash Redis over REST (the Vercel Marketplace sets these variables).
 * Without it, local development keeps messages in memory and production reports the chat as off.
 */
const URL_ = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL
const TOKEN = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN
const KEEP = 80

export const hasStore = !!(URL_ && TOKEN) || process.env.NODE_ENV === 'development'

async function redis(command: (string | number)[]) {
  const res = await fetch(URL_!, {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}` },
    body: JSON.stringify(command),
    cache: 'no-store',
    signal: AbortSignal.timeout(5000),
  })
  const json = await res.json()
  if (!res.ok || json.error) throw new Error('store failed')
  return json.result
}

const memory = { list: [] as Message[], locks: new Map<string, number>() }

export async function read(room: string): Promise<Message[]> {
  if (!URL_) return memory.list
  const rows: string[] = await redis(['LRANGE', `hive:chat:${room}`, 0, KEEP - 1])
  return rows.map((r) => JSON.parse(r)).reverse()
}

export async function add(room: string, message: Message) {
  if (!URL_) {
    memory.list = [...memory.list, message].slice(-KEEP)
    return
  }
  await redis(['LPUSH', `hive:chat:${room}`, JSON.stringify(message)])
  await redis(['LTRIM', `hive:chat:${room}`, 0, KEEP - 1])
}

/** True when this wallet has not posted in the last few seconds. */
export async function mayPost(wallet: string, seconds: number) {
  if (!URL_) {
    if ((memory.locks.get(wallet) ?? 0) > Date.now()) return false
    memory.locks.set(wallet, Date.now() + seconds * 1000)
    return true
  }
  return (await redis(['SET', `hive:wait:${wallet}`, 1, 'EX', seconds, 'NX'])) === 'OK'
}
