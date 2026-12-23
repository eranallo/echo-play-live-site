import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bandsList } from '../../lib/bands.js'
import { bandKits } from '../../lib/press/kit-content.mjs'

// Copy audit, Dec 4 2026: site copy in Evan's own voice (plain, warm,
// direct, no hype), with the core values as the backbone.
const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')

test('booking FAQ matches what Evan confirmed: nationwide travel, 3-hour sets, own sound', () => {
  const faqs = read('lib/faqs.js')
  assert.match(faqs, /travel nationwide when the show makes sense/)
  assert.match(faqs, /up to 3 hours/)
  assert.match(faqs, /own sound system and an engineer for an added fee/)
  assert.doesNotMatch(faqs, /We consider events outside the metroplex/)
})

test('set lengths match what Evan confirmed on Dec 22: two bands can play past 3 hours', () => {
  const longer = ['so-long-goodnight', 'the-dick-beldings']
  assert.deepEqual(bandKits.filter((kit) => /longer for special events/.test(kit.setLength)).map((kit) => kit.slug).sort(), longer)
  assert.deepEqual(bandsList.filter((band) => band.longerSets).map((band) => band.slug).sort(), longer)
  for (const kit of bandKits) assert.match(kit.setLength, longer.includes(kit.slug) ? /^3 hours, and longer/ : /^Up to 3 hours$/)
  for (const path of ['lib/bands.js', 'lib/press/kit-content.mjs', 'lib/faqs.js', 'lib/public/booking-pages.mjs']) assert.doesNotMatch(read(path), /3\+[ -]hour/i, path)
})

test('tribute taglines use plain wording, not "experience"', () => {
  const bands = read('lib/bands.js')
  const essentials = read('components/BookingEssentials.js')
  for (const text of [bands, essentials]) assert.doesNotMatch(text, /(TOOL|Deftones) (tribute )?experience/i)
  assert.match(bands, /tagline: 'A dedicated TOOL tribute'/)
  assert.match(bands, /tagline: 'A Texas tribute to Deftones'/)
})

test('site description says who we are, not "band management"', () => {
  const layout = read('app/layout.js')
  assert.doesNotMatch(layout, /description:\s*\n?\s*'DFW tribute and cover band management/)
  assert.match(layout, /run by musicians/)
})

test('About page keeps the promise to be upfront when we cannot do a show right', () => {
  assert.match(read('app/about/page.js'), /we’ll tell you up front/)
})

test('site descriptions say DFW, matching the booking FAQ (Evan, Dec 4 2026)', () => {
  for (const path of ['app/layout.js', 'app/about/layout.js']) {
    const text = read(path)
    assert.match(text, /out of DFW/)
    assert.doesNotMatch(text, /out of Fort Worth/)
  }
})
