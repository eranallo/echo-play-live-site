import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { calendarFeeds, calendarFollowLinks, feedShows, findCalendarFeed } from '../../lib/public/calendar-feeds.mjs'
import { followCalendar } from '../../lib/public/show-calendar.mjs'

const make = (letter, slug, extra = {}) => ({
  id: `show_${letter.repeat(22)}`, date: '2027-01-29', startTime: '2027-01-30T02:00:00.000Z', timeZone: 'America/Chicago',
  bands: [{ slug, name: slug }], venue: { name: 'Legacy Hall' }, state: 'scheduled', ...extra,
})
const now = new Date('2026-12-22T12:00:00Z')

test('there is one calendar for everything and one for each public band', () => {
  assert.deepEqual(calendarFeeds.map((feed) => feed.file), ['echo-play-live.ics', 'so-long-goodnight.ics', 'the-dick-beldings.ics', 'jambi.ics', 'elite.ics'])
  for (const file of ['limewyre.ics', 'jambi', '../admin', '', undefined]) assert.equal(findCalendarFeed(file), null)
})

test('a band calendar holds only that band and keeps cancellations visible', () => {
  const shows = [make('a', 'jambi'), make('b', 'elite'), make('c', 'jambi', { state: 'canceled' })]
  const feed = findCalendarFeed('jambi.ics')
  const text = followCalendar(feedShows(feed, shows), feed.name, now)
  assert.equal(text.match(/BEGIN:VEVENT/g).length, 2)
  assert.equal(text.match(/BEGIN:VCALENDAR/g).length, 1)
  assert.doesNotMatch(text, /show_b{22}/)
  assert.match(text, /SUMMARY:Canceled: jambi at Legacy Hall\r\n/)
  assert.match(text, /STATUS:CANCELLED/)
  assert.match(text, /X-WR-CALNAME:Jambi shows\r\n/)
  assert.equal(feedShows(findCalendarFeed('echo-play-live.ics'), shows).length, 3)
})

test('the calendar only ever reads the published show list, and an outage is an error', () => {
  const route = readFileSync(new URL('../../app/calendar/[feed]/route.js', import.meta.url), 'utf8')
  assert.match(route, /getPublicShows\(\)/)
  assert.doesNotMatch(route, /airtable/i)
  assert.match(route, /!result\.ok\) return new Response\([^)]*status: 503/)
})

test('follow links point at real calendars', () => {
  assert.equal(calendarFollowLinks('jambi').apple, 'webcal://echoplay.live/calendar/jambi.ics')
  assert.equal(calendarFollowLinks('nope').copy, 'https://echoplay.live/calendar/echo-play-live.ics')
  assert.equal(new URL(calendarFollowLinks('elite').google).searchParams.get('cid'), 'webcal://echoplay.live/calendar/elite.ics')
})
