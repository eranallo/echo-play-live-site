import { feedShows, findCalendarFeed } from '@/lib/public/calendar-feeds.mjs'
import { followCalendar } from '@/lib/public/show-calendar.mjs'
import { getPublicShows } from '@/lib/public/shows'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const headers = { 'Cache-Control': 'no-store, max-age=0', 'X-Robots-Tag': 'noindex' }

export async function GET(request, { params }) {
  const { feed: file } = await params
  const feed = findCalendarFeed(file)
  if (!feed) return new Response('Calendar not found', { status: 404, headers })
  const result = await getPublicShows()
  // An empty calendar would wipe the dates off everyone's phone. An error makes
  // calendar apps keep the copy they have and try again later.
  if (!result.ok) return new Response('Calendar temporarily unavailable', { status: 503, headers: { ...headers, 'Retry-After': '600' } })
  return new Response(followCalendar(feedShows(feed, result.shows), feed.name), {
    headers: { ...headers, 'Content-Type': 'text/calendar; charset=utf-8', 'Content-Disposition': `inline; filename="${feed.file}"` },
  })
}
