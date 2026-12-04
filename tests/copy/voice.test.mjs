import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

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
