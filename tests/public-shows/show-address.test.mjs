import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { findShow, showPath, showPurchaseLinks, showSlug, withShowSlugs } from '../../lib/public/show-presentation.mjs'
import { showCalendar } from '../../lib/public/show-calendar.mjs'
import { publicShowToEventJsonLd } from '../../lib/public/shows-contract.mjs'

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
const jambi = { name: 'Jambi', slug: 'jambi' }
const elite = { name: 'Elite', slug: 'elite' }
const make = (letter, date, bands, venue, extra = {}) => ({
  id: `show_${letter.repeat(22)}`, date, bands, venue: { name: venue }, state: 'scheduled',
  timeZone: 'America/Chicago', startTime: null, ...extra,
})

test('show addresses read as band, venue and date', () => {
  const [one, two, odd] = withShowSlugs([
    make('a', '2027-01-29', [jambi], 'Legacy Hall'),
    make('b', '2027-01-09', [elite, jambi], "Fat Daddy's"),
    make('c', '2027-02-05', [jambi], 'Café Olé & Grill'),
  ])
  assert.equal(showPath(one), '/shows/jambi-legacy-hall-jan-29-2027')
  assert.equal(showPath(two), '/shows/elite-jambi-fat-daddys-jan-9-2027')
  assert.equal(showPath(odd), '/shows/jambi-cafe-ole-and-grill-feb-5-2027')
})

test('old coded addresses still find their show', () => {
  const shows = withShowSlugs([make('a', '2027-01-29', [jambi], 'Legacy Hall')])
  assert.equal(findShow(shows, shows[0].id), shows[0])
  assert.equal(findShow(shows, shows[0].slug), shows[0])
})

test('an address shared before a venue or lineup change still finds the show', () => {
  const before = make('a', '2027-01-29', [jambi], 'Legacy Hall')
  const after = withShowSlugs([{ ...before, bands: [elite, jambi], venue: { name: 'Trees' } }, make('b', '2027-01-30', [jambi], 'Trees')])
  assert.equal(findShow(after, showSlug(before)), after[0])
})

test('an address never lands on the wrong show', () => {
  const shows = withShowSlugs([
    make('a', '2027-01-29', [jambi], 'Legacy Hall'),
    make('b', '2027-01-29', [jambi], 'Trees'),
  ])
  assert.equal(findShow(shows, 'jambi-trees-dallas-jan-29-2027'), shows[1])
  for (const address of ['jambi-somewhere-else-jan-29-2027', 'elite-legacy-hall-jan-29-2027', 'jambi-legacy-hall-jan-28-2027', 'jambi-legacy-hall-jan-29-2026', '../admin', 'jambi', '', 'a'.repeat(400), undefined]) {
    assert.equal(findShow(shows, address), null, String(address).slice(0, 40))
  }
})

test('two sets by one band at one venue on one day each keep their own page', () => {
  const shows = withShowSlugs([
    make('a', '2027-01-29', [jambi], 'Legacy Hall'),
    make('b', '2027-01-29', [jambi], 'Legacy Hall'),
  ])
  assert.deepEqual(shows.map(showPath), [`/shows/${shows[0].id}`, `/shows/${shows[1].id}`])
  assert.equal(findShow(shows, shows[1].id), shows[1])
  assert.ok(findShow(shows, showSlug(shows[0])))
})

test('Google and calendars get the readable address, and saved calendar entries keep their identity', () => {
  const [show] = withShowSlugs([make('a', '2027-01-29', [jambi], 'Legacy Hall')])
  assert.equal(publicShowToEventJsonLd(show).url, 'https://echoplay.live/shows/jambi-legacy-hall-jan-29-2027')
  const calendar = showCalendar(show, new Date('2026-12-22T12:00:00Z'))
  assert.match(calendar, /URL:https:\/\/echoplay\.live\/shows\/jambi-legacy-hall-jan-29-2027/)
  assert.match(calendar, new RegExp(`UID:${show.id}@echoplay\\.live`))
})

test('show pages put tickets first and forward old links without caching the hop', () => {
  const show = { state: 'scheduled', rsvp: { url: 'https://www.facebook.com/events/1' }, ticket: { url: 'https://tickets.invalid' } }
  assert.deepEqual(showPurchaseLinks(show).map((link) => link.label), ['Buy Tickets', 'RSVP on Facebook'])
  const page = read('app/shows/[id]/page.js')
  assert.match(page, /if \(id !== showAddress\(show\)\) redirect\(showPath\(show\)\)/)
  assert.doesNotMatch(page, /permanentRedirect/)
  assert.match(page, /<ShowPhotos bands=\{show\.bands\}/)
  assert.match(readFileSync(new URL('../../components/ShowPhotos.js', import.meta.url), 'utf8'), /bandCardPhoto\(band\.slug\)/)
})
