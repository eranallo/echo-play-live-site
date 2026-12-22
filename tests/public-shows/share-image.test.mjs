import test from 'node:test'
import assert from 'node:assert/strict'
import { access, readFile } from 'node:fs/promises'
import { bandsList } from '../../lib/bands.js'
import { showCardText, showShareImagePath } from '../../lib/public/show-presentation.mjs'

const show = {
  id: 'show_abcdefghijklmnopqrstuv',
  date: '2026-12-18',
  startTime: '2026-12-19T02:00:00.000Z',
  timeZone: 'America/Chicago',
  state: 'confirmed',
  bands: [{ name: 'So Long Goodnight', slug: 'so-long-goodnight' }],
  venue: { name: "Bronco's", ageRestriction: '21+' },
}

test('each show gets its own share image with date, lineup, venue and time', () => {
  assert.equal(showShareImagePath(show), '/shows/show_abcdefghijklmnopqrstuv/opengraph-image')
  assert.deepEqual(showCardText(show), { canceled: false, date: 'FRI, DEC 18', bands: 'So Long Goodnight', venue: "Bronco's", time: '8:00 PM Central', age: '21+' })
})

test('share image marks canceled shows and joins multi-band lineups', () => {
  const card = showCardText({ ...show, state: 'canceled', startTime: null, venue: { name: 'Pour Shack' }, bands: [{ name: 'Jambi' }, { name: 'Elite' }] })
  assert.equal(card.canceled, true)
  assert.equal(card.bands, 'Jambi + Elite')
  assert.equal(card.time, 'Time to be announced')
  assert.equal(card.age, '')
  assert.equal(showCardText(null), null)
})

test('show pages point their share preview at the show image, not the band image', async () => {
  const page = await readFile(new URL('../../app/shows/[id]/page.js', import.meta.url), 'utf8')
  assert.match(page, /image: showShareImagePath\(show\)/)
  assert.doesNotMatch(page, /\/social\/\$\{show\.bands/)
  const image = await readFile(new URL('../../app/shows/[id]/opengraph-image.js', import.meta.url), 'utf8')
  assert.match(image, /\/\^\[a-z0-9-\]\{1,60\}\$\//, 'band photo path is limited to plain slugs')
  assert.match(image, /hero-video-poster\.jpg/, 'uses the text-free live shot, not the band social card')
})

test('every band on the site has a photo for its share image', async () => {
  for (const { slug } of bandsList.filter((band) => !band.hidden)) {
    await access(new URL(`../../public/bands/${slug}/hero-video-poster.jpg`, import.meta.url))
  }
})
