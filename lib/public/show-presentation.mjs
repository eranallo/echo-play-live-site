export const SHOW_ID_PATTERN = /^show_[A-Za-z0-9_-]{22}$/
export const showPath = (show) => `/shows/${show.id}`
export function showPurchaseLinks(show) {
  if (show.state === 'canceled') return []
  return [
    show.ticket?.url && { label: 'Buy Tickets', url: show.ticket.url, event: 'Ticket click' },
    show.reservation?.url && { label: 'Table Reservation', url: show.reservation.url, event: 'Table reservation click' },
    show.rsvp?.url && { label: 'RSVP on Facebook', url: show.rsvp.url, event: 'Facebook RSVP click' },
  ].filter(Boolean)
}
export const showTitle = (show) =>
  `${show.bands.map((band) => band.name).join(' + ')} at ${show.venue.name}`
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
