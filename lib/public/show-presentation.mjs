export const SHOW_ID_PATTERN = /^show_[A-Za-z0-9_-]{22}$/
const SHOW_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

const slugPart = (value) =>
  String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f'’`]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 60)
    .replace(/^-+|-+$/g, '')

const slugDate = (date) => {
  const [year, month, day] = date.split('-').map(Number)
  return `${MONTHS[month - 1]}-${day}-${year}`
}

// The date at the end of a readable address, or null.
export function slugShowDate(address) {
  const [, month, day, year] = /-([a-z]{3})-(\d{1,2})-(\d{4})$/.exec(address) || []
  const index = MONTHS.indexOf(month)
  return index < 0 ? null : `${year}-${String(index + 1).padStart(2, '0')}-${day.padStart(2, '0')}`
}

// The readable part of a show's address: jambi-legacy-hall-jan-29-2027.
export const showSlug = (show) =>
  [...show.bands.map((band) => slugPart(band.slug || band.name)), slugPart(show.venue.name), slugDate(show.date)]
    .filter(Boolean)
    .join('-')

// Two shows can only share an address when the same bands play the same room
// twice in a day. Those keep their coded addresses so each one stays reachable.
export function withShowSlugs(shows) {
  const slugs = shows.map(showSlug)
  return shows.map((show, index) => ({
    ...show,
    slug: slugs.filter((slug) => slug === slugs[index]).length === 1 ? slugs[index] : null,
  }))
}

export const showAddress = (show) => show.slug || show.id
export const showPath = (show) => `/shows/${showAddress(show)}`

// Finds the show an address belongs to. Old show_… addresses keep working, and
// so does a readable one shared before the venue or lineup changed: it falls
// back to the one show that band plays on that date.
export function findShow(shows, address) {
  if (typeof address !== 'string') return null
  if (SHOW_ID_PATTERN.test(address)) return shows.find((show) => show.id === address) || null
  if (address.length > 320 || !SHOW_SLUG_PATTERN.test(address)) return null
  const exact = shows.find((show) => show.slug === address)
  if (exact) return exact
  const sameNight = shows.filter(
    (show) =>
      address.endsWith(`-${slugDate(show.date)}`) &&
      show.bands.some((band) => `-${address}-`.includes(`-${slugPart(band.slug || band.name)}-`)),
  )
  if (sameNight.length === 1) return sameNight[0]
  return sameNight.find((show) => address.includes(`-${slugPart(show.venue.name)}-`)) || null
}
export function showPurchaseLinks(show) {
  if (show.state !== 'scheduled') return []
  return [
    show.ticket?.url && { label: 'Buy Tickets', url: show.ticket.url, event: 'Ticket click' },
    show.reservation?.url && { label: 'Table Reservation', url: show.reservation.url, event: 'Table reservation click' },
    show.rsvp?.url && { label: 'RSVP on Facebook', url: show.rsvp.url, event: 'Facebook RSVP click' },
  ].filter(Boolean)
}
// What to say when there's nothing to buy ahead of time.
export function entryNote(show) {
  if (showPurchaseLinks(show).some((link) => link.event !== 'Facebook RSVP click')) return ''
  if (show.cover === 'Free') return 'It’s free to get in. No ticket needed.'
  if (show.cover) return `It’s ${show.cover} at the door. No ticket needed ahead of time.`
  return `There’s no online ticket link for this show. Check with ${show.venue.name} about the cover before you head out.`
}
export const showTitle = (show) =>
  `${show.bands.map((band) => band.name).join(' + ')} at ${show.venue.name}`
// The other acts on the bill, when the show's write-up names them.
export const otherActs = (show) => (show.lineup || []).filter((act) => !act.slug)
export const nameList = (names) => (names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names.at(-1)}`)
export function otherActsText(show) {
  const names = otherActs(show).map((act) => act.name)
  return names.length ? `With ${nameList(names)}` : ''
}
export const showDate = (show) =>
  new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${show.date}T12:00:00Z`))
export const showTime = (show) =>
  show.startTime
    ? `${new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: show.timeZone }).format(new Date(show.startTime))} Central`
    : 'Time to be announced'

// Text for a show's share image (app/shows/[id]/opengraph-image.js).
export function showCardText(show) {
  if (!show) return null
  const date = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })
    .format(new Date(`${show.date}T12:00:00Z`))
    .toUpperCase()
  return {
    canceled: show.state === 'canceled',
    date,
    bands: show.bands.map((band) => band.name).join(' + '),
    venue: show.venue.name,
    time: showTime(show),
    age: show.venue.ageRestriction || '',
  }
}
export const showShareImagePath = (show) => `${showPath(show)}/opengraph-image`
