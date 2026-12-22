import { publicBandPresentation } from './bands-presentation.js'

const ALL = Object.freeze({ file: 'echo-play-live.ics', slug: '', name: 'Echo Play Live shows' })

export const calendarFeeds = Object.freeze([
  ALL,
  ...publicBandPresentation.map((band) => Object.freeze({ file: `${band.slug}.ics`, slug: band.slug, name: `${band.name} shows` })),
])
export const findCalendarFeed = (file) => calendarFeeds.find((feed) => feed.file === file) || null
export const feedShows = (feed, shows) => (feed.slug ? shows.filter((show) => show.bands.some((band) => band.slug === feed.slug)) : shows)

// Where the "follow" buttons go. webcal:// opens the calendar app on iPhones,
// iPads and Macs. Google takes the same address through its own page.
export function calendarFollowLinks(slug = '') {
  const feed = calendarFeeds.find((item) => item.slug === slug) || ALL
  const address = `echoplay.live/calendar/${feed.file}`
  return {
    name: feed.name,
    apple: `webcal://${address}`,
    google: `https://calendar.google.com/calendar/render?cid=${encodeURIComponent(`webcal://${address}`)}`,
    copy: `https://${address}`,
  }
}
