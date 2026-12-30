import { isUnsafe, verified } from '../../../lib/chat'
import { announceText, DEV_WALLET } from '../../../lib/signin'
import { getNote, hasStore, setNote, type Announcement } from '../../../lib/store'

let cached: { at: number; note: Announcement | null } | null = null

export async function GET() {
  if (!hasStore) return Response.json({ note: null })
  try {
    if (!cached || Date.now() - cached.at > 8000) cached = { at: Date.now(), note: await getNote() }
    const note = cached.note?.text ? cached.note : null
    return Response.json({ note }, { headers: { 'Cache-Control': 'public, s-maxage=8' } })
  } catch {
    return Response.json({ note: null }, { status: 502 })
  }
}

const fail = (error: string, status = 400) => Response.json({ error }, { status })

export async function POST(request: Request) {
  if (!hasStore) return fail('Announcements are not set up.', 403)
  const body = await request.json().catch(() => null)
  const time = Number(body?.time)
  const text = String(body?.text ?? '')
  const age = Date.now() - time
  if (!(age > -60_000 && age < 300_000) || typeof body.signature !== 'string' || !verified(DEV_WALLET, announceText(time, text), body.signature)) {
    return fail('Only the dev wallet can announce.', 401)
  }
  if (text.length > 160) return fail('At most 160 characters.')
  if (isUnsafe(text)) return fail('Links and addresses are not allowed.')
  try {
    // an older signed request cannot be replayed over a newer one
    const last = await getNote()
    if (last && time <= last.at) return fail('A newer announcement is already up.', 409)
    const note = { text: text.trim(), at: time }
    await setNote(note)
    cached = { at: Date.now(), note }
    return Response.json({ note: note.text ? note : null })
  } catch {
    return fail('Could not send. Try again.', 502)
  }
}
