import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import * as venue from '../../lib/public/venue-services.mjs'

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
const page = read('app/venue-services/page.js')
const data = read('lib/public/venue-services.mjs')
const everything = page + data + read('components/VenueTableMap.js') + read('components/VenueInquiryForm.js')

test('the page says its samples are sample data', () => {
  assert.match(page, /The venue, bands and numbers are sample data, shown for display purposes\./)
  assert.match(data, /The figures on this page are sample data\./)
  // Evan, Dec 31 2026: "made up" sounds too casual.
  assert.doesNotMatch(everything, /made[- ]up/i)
})

test('the sample numbers add up', () => {
  const featured = venue.sampleShows.find((show) => show.band === venue.sampleBand)
  assert.equal(venue.sampleNight.reduce((sum, [, amount]) => sum + amount, 0), featured.sales)
  assert.equal(featured.sales, Math.max(...venue.sampleShows.map((show) => show.sales)))
})

test('no real client, promise or price is on the page', () => {
  assert.doesNotMatch(everything, /o['’]?shea|\bsam\b|guarantee|sell out|sold[- ]out|per (?:show|month)|\/mo\b/i)
  assert.match(data, /We can’t promise that/)
  assert.match(data, /No, that stays with you\./)
})

test('Evan is the one pictured at the top', () => {
  assert.match(page, /kitAssetPath\('jambi', 'live-guitar\.jpg'\)/)
  assert.match(page, /alt="Evan Ranallo playing guitar/)
})

test('venues can find the page', () => {
  assert.match(read('components/Footer.js'), /href="\/venue-services">Services for venues</)
  assert.match(read('app/sitemap.js'), /\/venue-services`/)
  assert.match(read('app/privacy/page.js'), /tell us about your venue on our services page/)
})

test('the copy has no em-dashes', () => assert.doesNotMatch(everything, /—/))

test('the form doesn’t offer results as something we provide', () => {
  // Evan, Dec 31 2026: too vague, and the page says we can't promise results.
  assert.deepEqual(venue.HELP_OPTIONS, ['Flyers', 'Ticket pages', 'Facebook events', 'Show sheets'])
})
