import { SHOW_ID_PATTERN, slugShowDate } from './show-presentation.mjs'
import { validDateOnly } from './shows-contract.mjs'

// After a published show, its page turns into the thank-you page at the same
// address. See docs/SHOW_PAGES.md. Shows before this date keep the old
// "isn't on our calendar" page.
export const AFTER_SHOW_SINCE = '2027-01-09'

// Shows that have been played. One marked Payout or Completed on its own night
// counts right away; otherwise a show counts once its night is over (showDay).
const DONE = ['Payout', 'Completed']
export function buildPlayedShowFormula(today, since = AFTER_SHOW_SINCE) {
  if (!validDateOnly(today) || !validDateOnly(since)) throw new Error('INVALID_CHICAGO_DATE')
  return `AND({Publish to Website}=TRUE(),{Date}>='${since}',OR(AND({Date}<'${today}',{Status}='Confirmed'),AND({Date}<='${today}',OR({Status}='Payout',{Status}='Completed'))))`
}
export const wasPlayed = ({ date, status }, today, since = AFTER_SHOW_SINCE) =>
  date >= since && ((date < today && status === 'Confirmed') || (date <= today && DONE.includes(status)))

// Whether an address could belong to a played show. Anything else is answered
// without another Airtable lookup, so made-up links stay cheap.
export function mayHavePlayed(address, today, since = AFTER_SHOW_SINCE) {
  if (typeof address !== 'string') return false
  if (SHOW_ID_PATTERN.test(address)) return true
  const date = slugShowDate(address)
  return Boolean(date && date >= since && date <= today)
}

// "781 W Debbie Ln, Mansfield, TX 76063" → "Mansfield"
export const venueCity = (venue) => venue?.address?.match(/,\s*([^,\d]+),\s*[A-Z]{2}\s+\d{5}(?:-\d{4})?$/)?.[1].trim() || ''
export const thankYouTitle = (show) => (venueCity(show.venue) ? `Thank you, ${venueCity(show.venue)}.` : 'Thank you for coming out.')

// The next announced show for each band that played, soonest first.
export function nextShowsFor(show, upcoming) {
  const next = show.bands.flatMap((band) =>
    upcoming.find((item) => item.id !== show.id && item.state === 'scheduled' && item.bands.some(({ slug }) => slug === band.slug)) || [])
  return upcoming.filter((item) => next.includes(item))
}

// The show a QR page points back to for a week afterward.
export function recentShow(played, slug, today, days = 7) {
  const oldest = new Date(Date.parse(`${today}T12:00:00Z`) - days * 86_400_000).toISOString().slice(0, 10)
  return played.findLast((show) => show.date >= oldest && (slug === 'hub' || show.bands.some((band) => band.slug === slug))) || null
}

const RECAP_SITES = { 'instagram.com': 'Instagram', 'facebook.com': 'Facebook', 'fb.watch': 'Facebook', 'tiktok.com': 'TikTok', 'youtube.com': 'YouTube', 'youtu.be': 'YouTube' }
// A recap link has to be a post on one of our social sites. Tracking is dropped.
export function normalizeRecapUrl(value) {
  let url
  try { url = new URL(String(value || '').trim()) } catch { return null }
  const site = RECAP_SITES[url.hostname.toLowerCase().replace(/^(?:www|m|web|vm)\./, '')]
  if (!site || url.protocol !== 'https:' || url.username || url.password || url.port || url.pathname === '/') return null
  const video = url.searchParams.get('v')
  return { site, url: `https://${url.hostname.toLowerCase()}${url.pathname}${/^[\w-]{1,40}$/.test(video || '') ? `?v=${video}` : ''}` }
}

export const RECAP_FIELD_IDS = Object.freeze({ shows: 'fldyIXeCGhwLnLDz2', url: 'fldELhoZPnQT0vXSU' })
export const RECAP_FORMULA = `AND({Post Type}='Show Recap',{Public Post URL}!='')`

// Adds recap links to the played rows. A post tied to more than one night is
// left off, because we can't tell which night it shows.
export function withRecaps(rows, posts) {
  const byId = new Map(rows.map((row) => [row.sourceId, row]))
  const recaps = new Map()
  for (const post of posts) {
    const linked = post?.fields?.[RECAP_FIELD_IDS.shows]
    const recap = normalizeRecapUrl(post?.fields?.[RECAP_FIELD_IDS.url])
    if (!recap || !Array.isArray(linked) || !linked.length || linked.some((id) => !byId.has(id))) continue
    if (new Set(linked.map((id) => { const { date, venueId } = byId.get(id); return `${date} ${venueId}` })).size > 1) continue
    for (const id of linked) recaps.set(id, [...(recaps.get(id) || []), recap])
  }
  return rows.map((row) => (recaps.has(row.sourceId) ? { ...row, recaps: recaps.get(row.sourceId) } : row))
}
