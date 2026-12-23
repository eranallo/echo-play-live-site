import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { VENUES_CACHE_KEY, VENUE_LOGOS, buildVenuesPlayed, cleanName, pastShowsFormula, loadVenuesPlayed } from '../../lib/public/venues-played.mjs'

const SHOW_VENUE = 'fldh5T0QyJF0a7tFH'
const NAME = 'fldhQR4NRmOtrywrj'
const TYPE = 'fldgcK09JDpanufjm'
const id = (n) => `rec${String(n).padStart(14, '0')}`
const show = (...venueIds) => ({ id: id(900 + Math.random() * 99 | 0), fields: { [SHOW_VENUE]: venueIds } })
const venue = (n, name, type = 'Bar/Club') => ({ id: id(n), fields: { [NAME]: name, [TYPE]: type } })

test('venues with logos come first by show count; the rest are listed by name', () => {
  const result = buildVenuesPlayed({
    showRecords: [show(id(1)), show(id(2)), show(id(2)), show(id(3)), show(id(4))],
    venueRecords: [
      venue(1, 'Pour Shack'),
      venue(2, "O'Sheas"),
      venue(3, 'Zeke’s Place'),
      venue(4, 'Abbey Road Bar (closed)'),
      venue(5, 'Granada Theater'),
    ],
  })
  assert.deepEqual(result.withLogos, [
    { name: 'O’Sheas', logo: '/venues/osheas.png' },
    { name: 'Pour Shack', logo: '/venues/pour-shack.png' },
  ])
  assert.deepEqual(result.byName, [{ name: 'Abbey Road Bar' }, { name: 'Zeke’s Place' }])
})

test('private event spaces are never listed', () => {
  const result = buildVenuesPlayed({
    showRecords: [show(id(1))],
    venueRecords: [venue(1, 'Someone’s Ranch', 'Private Event Space')],
  })
  assert.deepEqual(result, { withLogos: [], byName: [] })
})

test('both Texas Live! rooms show once', () => {
  const result = buildVenuesPlayed({
    showRecords: [show(id(1)), show(id(2))],
    venueRecords: [venue(1, 'Live! Arena (Texas Live!)'), venue(2, 'Arlington Backyard (Texas Live!)')],
  })
  assert.deepEqual(result.withLogos, [{ name: 'Texas Live!', logo: '/venues/texas-live.png' }])
  assert.equal(cleanName('Ridglea Room (formerly Lola’s)'), 'Ridglea Room')
})

test('every logo the list points to exists', () => {
  const src = readFileSync(new URL('../../lib/public/venues-played.mjs', import.meta.url), 'utf8')
  const files = [...src.matchAll(/:\s*'([a-z0-9-]+)',?\n/g)].map((m) => m[1])
  assert.ok(files.length > 10)
  for (const file of files) readFileSync(new URL(`../../public/venues/${file}.png`, import.meta.url))
})

test('only completed shows before today count, and a bad date is refused', () => {
  assert.equal(pastShowsFormula('2026-12-04'), "AND({Status}='Completed',IS_BEFORE({Date},'2026-12-04'))")
  assert.throws(() => pastShowsFormula("2026-12-04') OR TRUE()"))
})

test('a failed Airtable lookup hides the section instead of breaking the page', async () => {
  const result = await loadVenuesPlayed({ token: 'x', fetchImpl: async () => ({ ok: false }) })
  assert.deepEqual(result, { ok: false, withLogos: [], byName: [] })
  assert.equal((await loadVenuesPlayed({ token: '' })).ok, false)
})

// Logos sit right on the light page (Evan, December 23), so a white one can't be used.
test('white venue logos use their dark copies', async () => {
  const { default: sharp } = await import('sharp')
  for (const file of Object.values(VENUE_LOGOS)) {
    const { data } = await sharp(new URL(`../../public/venues/${file}.png`, import.meta.url).pathname).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
    let seen = 0
    let readable = 0
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] < 128) continue
      seen++
      if (Math.min(data[i], data[i + 1], data[i + 2]) < 150) readable++
    }
    assert.ok(readable / seen > 0.5, `${file} is too pale for the page`)
  }
})

test('changing a venue logo starts a new saved list', () => {
  for (const file of Object.values(VENUE_LOGOS)) assert.ok(VENUES_CACHE_KEY.join().includes(`"${file}"`), file)
})
