import { readMint } from '../../../lib/mint'

export const dynamic = 'force-dynamic'

export async function GET() {
  return Response.json(await readMint(), { headers: { 'Cache-Control': 'public, s-maxage=3' } })
}
