import { rateLimit } from '@/lib/ratelimit'
import { checkDate } from '@/lib/public/availability-source'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const headers = { 'Cache-Control': 'no-store, max-age=0', 'X-Robots-Tag': 'noindex' }

// Answers one date at a time with a single word. It never says which band,
// venue or person is behind the answer.
export async function GET(request) {
  const limited = rateLimit(request, { capacity: 20, refillMs: 3000, scope: 'availability' })
  if (!limited.ok)
    return Response.json({ status: 'unknown' }, { status: 429, headers: { ...headers, 'Retry-After': String(limited.retryAfter) } })
  const query = new URL(request.url).searchParams
  const result = await checkDate({ date: query.get('date') || '', slug: query.get('band') || '' })
  if (!result.ok) return Response.json({ status: 'unknown' }, { status: 503, headers })
  if (!result.status) return Response.json({ status: 'unknown' }, { status: 400, headers })
  return Response.json({ status: result.status }, { headers })
}
