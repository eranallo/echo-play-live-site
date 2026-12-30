import test from 'node:test'
import assert from 'node:assert/strict'
import { TABLES } from '../../lib/airtable.js'
import { bands } from '../../lib/bands.js'
import { mayHavePlayed, nextShowsFor, normalizeRecapUrl, recentShow, thankYouTitle, venueCity } from '../../lib/public/after-show.mjs'
import { getPlayedShows, getPublicShows } from '../../lib/public/shows.js'
import { SHOW_FIELD_IDS as F, showDay } from '../../lib/public/shows-contract.mjs'
import { findShow, showPurchaseLinks, slugShowDate } from '../../lib/public/show-presentation.mjs'
import { isEligibleUploadShow } from '../../lib/uploads/policy.mjs'
import { preselectedShow, uploadDate, uploadPath } from '../../lib/uploads/preselect.mjs'

const VENUE = 'recSampleVenue001'
const id = (n) => `recPlayedShow00${n}`.padEnd(17, '0').slice(0, 17)
const row = (n, date, slug, extra = {}) => ({ id: id(n), fields: {
  [F.publish]: true, [F.date]: date, [F.bands]: [bands[slug].airtableId], [F.venue]: [VENUE], [F.status]: 'Confirmed',
  [F.ticketUrl]: 'https://tickets.example/x', ...extra,
} })
const NIGHT = { [F.calendarEventId]: 'shared-night' }
const twoBands = [row(1, '2027-01-09', 'jambi', { ...NIGHT, [F.status]: 'Completed' }), row(2, '2027-01-09', 'elite', NIGHT)]

function source(shows, posts = [], { recapsDown = false } = {}) {
  const asked = []
  const fetchImpl = async (input) => {
    const url = new URL(input)
    const table = url.pathname.split('/').at(-1)
    asked.push(url)
    if (table === TABLES.SOCIAL_POSTS && recapsDown) return { ok: false, json: async () => ({}) }
    const records = {
      [TABLES.SHOWS]: shows,
      [TABLES.SOCIAL_POSTS]: posts,
      [TABLES.BANDS]: Object.values(bands).map((band) => ({ id: band.airtableId, fields: { fldjFKclWNjTuGOi5: band.name } })),
      [TABLES.VENUES]: [{ id: VENUE, fields: { fldhQR4NRmOtrywrj: 'Fat Daddys', fldwFdn1PdJfIVt8G: '781 W Debbie Ln, Mansfield, TX 76063' } }],
    }[table]
    const wanted = [TABLES.BANDS, TABLES.VENUES].includes(table) ? url.searchParams.get('filterByFormula').match(/rec[A-Za-z0-9]{14}/g) : null
    return { ok: true, json: async () => ({ records: wanted ? records.filter((record) => wanted.includes(record.id)) : records }) }
  }
  return { asked, options: (now) => ({ fetchImpl, token: 'sample', origin: 'http://127.0.0.1:1', now, logger: { warn() {} } }) }
}

test('a show’s night ends at 6 AM Central, in winter and summer', () => {
  assert.equal(showDay('2027-01-10T04:30:00Z'), '2027-01-09') // 10:30 PM
  assert.equal(showDay('2027-01-10T06:30:00Z'), '2027-01-09') // 12:30 AM, band still on
  assert.equal(showDay('2027-01-10T11:59:59Z'), '2027-01-09')
  assert.equal(showDay('2027-01-10T12:00:00Z'), '2027-01-10')
  assert.equal(showDay('2027-07-10T10:59:59Z'), '2027-07-09')
  assert.equal(showDay('2027-07-10T11:00:00Z'), '2027-07-10')
  assert.equal(showDay('2027-01-01T06:30:00Z'), '2026-12-31')
  assert.equal(showDay('nonsense'), null)
})

test('the same show is upcoming until its night ends, then played, never both or neither', async () => {
  const air = source([row(1, '2027-01-09', 'jambi')])
  for (const [now, upcoming, played] of [
    ['2027-01-10T04:30:00Z', 1, 0],
    ['2027-01-10T06:30:00Z', 1, 0],
    ['2027-01-10T12:00:00Z', 0, 1],
    ['2028-01-10T12:00:00Z', 0, 1],
  ]) {
    assert.equal((await getPublicShows(air.options(now))).shows.length, upcoming, now)
    assert.equal((await getPlayedShows(air.options(now))).shows.length, played, now)
  }
})

test('two bands on one night make one thank-you page with no ticket buttons', async () => {
  const { shows } = await getPlayedShows(source(twoBands).options('2027-01-10T15:00:00Z'))
  assert.equal(shows.length, 1)
  assert.equal(shows[0].state, 'played')
  assert.equal(shows[0].slug, 'elite-jambi-fat-daddys-jan-9-2027')
  assert.deepEqual([shows[0].ticket, shows[0].reservation, shows[0].rsvp], [null, null, null])
  assert.deepEqual(showPurchaseLinks({ ...shows[0], ticket: { url: 'https://tickets.example/x' } }), [])
  assert.equal(thankYouTitle(shows[0]), 'Thank you, Mansfield.')
  assert.equal(findShow(shows, shows[0].id), shows[0], 'the coded address still finds it')
})

test('every step after Confirmed keeps the thank-you page and photo form open', async () => {
  for (const status of ['Confirmed', 'Payout', 'Completed']) {
    const rows = [row(1, '2027-01-09', 'jambi', { [F.status]: status })]
    const options = source(rows).options('2027-01-10T15:00:00Z')
    assert.equal((await getPlayedShows(options)).shows.length, 1, status)
    assert.equal(isEligibleUploadShow(rows[0].fields, new Date(options.now)), true, status)
  }
})

test('the January 1 show gets a thank-you page the next morning', async () => {
  const options = source([row(1, '2027-01-01', 'the-dick-beldings')])
  assert.equal((await getPlayedShows(options.options('2027-01-02T04:30:00Z'))).shows.length, 0, 'still on stage')
  assert.equal((await getPlayedShows(options.options('2027-01-02T12:00:00Z'))).shows.length, 1)
  assert.equal(mayHavePlayed('the-dick-beldings-my-stomping-grounds-jan-1-2027', '2027-01-02'), true)
})

test('canceled, unpublished, on-hold and older shows never get a thank-you page', async () => {
  const rows = [
    row(1, '2027-01-15', 'jambi', { [F.status]: 'Cancelled' }),
    row(2, '2027-01-15', 'elite', { [F.publish]: false }),
    row(3, '2027-01-15', 'jambi', { [F.status]: 'Hold' }),
    row(4, '2026-12-19', 'the-dick-beldings', { [F.status]: 'Completed' }),
    row(5, '2027-06-01', 'jambi', { [F.status]: 'Completed' }),
  ]
  assert.deepEqual((await getPlayedShows(source(rows).options('2027-02-01T18:00:00Z'))).shows, [])
})

test('the recap link comes from the show’s own published post', async () => {
  const post = (shows, url) => ({ id: 'recSamplePost0001', fields: { fldyIXeCGhwLnLDz2: shows, fldELhoZPnQT0vXSU: url } })
  const read = async (posts, extra) => (await getPlayedShows(source(twoBands, posts, extra).options('2027-01-10T15:00:00Z'))).shows[0]
  const url = 'https://www.instagram.com/reel/AbC_123/'
  assert.deepEqual((await read([post([id(1)], `${url}?igsh=tracking`)])).recaps, [{ site: 'Instagram', url, bands: ['Jambi'] }])
  assert.deepEqual((await read([post([id(1), id(2)], url)])).recaps[0].bands, ['Jambi', 'Elite'])
  assert.equal((await read([post([id(1), 'recAnotherShow001'], url)])).recaps, undefined, 'a post for several nights is left off')
  assert.equal((await read([], { recapsDown: true })).recaps, undefined, 'the page still works without recaps')
  assert.doesNotMatch(JSON.stringify(await read([post([id(1)], url)])), /rec[A-Za-z0-9]{14}/, 'no private record ids')
})

test('only posts on our social sites count as recaps', () => {
  assert.equal(normalizeRecapUrl('https://www.facebook.com/watch/?v=12345&ref=x').url, 'https://www.facebook.com/watch/?v=12345')
  for (const bad of ['', null, 'http://instagram.com/reel/x', 'https://instagram.com/', 'https://instagram.com.evil.example/reel/x', 'javascript:alert(1)', 'https://drive.google.com/file/x']) assert.equal(normalizeRecapUrl(bad), null, String(bad))
})

test('only addresses that could be a played show cause a lookup', () => {
  assert.equal(slugShowDate('jambi-legacy-hall-jan-29-2027'), '2027-01-29')
  assert.equal(mayHavePlayed('elite-jambi-fat-daddys-jan-9-2027', '2027-01-10'), true)
  assert.equal(mayHavePlayed(`show_${'a'.repeat(22)}`, '2027-01-10'), true)
  for (const address of ['jambi-legacy-hall-jan-29-2027', 'the-dick-beldings-osheas-dec-19-2026', 'wp-login', 'x-foo-9-2027', undefined]) assert.equal(mayHavePlayed(address, '2027-01-10'), false, String(address))
})

test('the page and QR code point to the right shows', () => {
  const show = (key, date, slugs, state = 'scheduled') => ({ id: key, date, state, bands: slugs.map((slug) => ({ slug })) })
  const night = show('night', '2027-01-09', ['elite', 'jambi'], 'played')
  const upcoming = [show('off', '2027-01-12', ['jambi'], 'canceled'), show('j', '2027-01-15', ['jambi']), show('j2', '2027-01-29', ['jambi']), show('e', '2027-01-30', ['elite'])]
  assert.deepEqual(nextShowsFor(night, upcoming).map((item) => item.id), ['j', 'e'])
  assert.deepEqual(nextShowsFor(night, [show('both', '2027-02-01', ['elite', 'jambi'])]).map((item) => item.id), ['both'])
  assert.deepEqual(nextShowsFor(night, []), [])
  assert.equal(recentShow([night], 'jambi', '2027-01-10'), night)
  assert.equal(recentShow([night], 'hub', '2027-01-16'), night)
  assert.equal(recentShow([night], 'jambi', '2027-01-17'), null, 'a week later it goes away')
  assert.equal(recentShow([night], 'so-long-goodnight', '2027-01-10'), null)
  assert.equal(venueCity({ address: '7800 Windrose Ave., Plano, TX 75024' }), 'Plano')
  assert.equal(thankYouTitle({ venue: { name: 'Somewhere' } }), 'Thank you for coming out.')
})

test('an upload link picks its show only when there is exactly one match', () => {
  const shows = [{ id: 'j', date: '2027-01-09', bands: [{ slug: 'jambi' }] }, { id: 'e', date: '2027-01-09', bands: [{ slug: 'elite' }] }]
  assert.equal(uploadPath('jambi', '2027-01-09'), '/upload?band=jambi&date=2027-01-09')
  assert.equal(uploadPath('', '2027-01-09'), '/upload?date=2027-01-09')
  assert.equal(preselectedShow(shows, 'jambi', '2027-01-09'), 'j')
  assert.equal(preselectedShow(shows, '', '2027-01-09'), '')
  assert.equal(preselectedShow(shows, 'jambi', ''), '')
  assert.equal(preselectedShow(shows, 'jambi', '2027-01-15'), '')
  assert.equal(uploadDate('2027-02-30'), '')
  assert.equal(uploadDate(['2027-01-09']), '')
})
