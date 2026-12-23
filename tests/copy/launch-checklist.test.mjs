import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { pageMetadata } from '../../lib/public/seo.mjs'
import { inquiryCopyText, latestInquiry, rememberInquiry } from '../../lib/public/inquiry-receipt.mjs'
import manifest from '../../app/manifest.js'

// Website checklist, Dec 22 2026.
const url = (path) => new URL(`../../${path}`, import.meta.url)
const read = (path) => readFileSync(url(path), 'utf8')
const pngSize = (path) => { const file = readFileSync(url(path)); return [file.readUInt32BE(16), file.readUInt32BE(20)] }

test('every page title ends with the company name, once', () => {
  const title = (value) => pageMetadata({ title: value, description: 'x', path: '/x' }).title.absolute
  assert.equal(title('Josh Miller'), 'Josh Miller | Echo Play Live')
  assert.equal(title('About Echo Play Live'), 'About Echo Play Live')
  assert.equal(title('Episode 1 | Echo Play Podcast'), 'Episode 1 | Echo Play Podcast')
})

test('the not-found page is never told to be indexed', () => {
  assert.doesNotMatch(read('app/layout.js'), /index:\s*true/)
})

test('terms page is linked, listed and matches what the site already promises', () => {
  const terms = read('app/terms/page.js')
  for (const path of ['components/Footer.js', 'components/LinkHub.js']) assert.match(read(path), /href="\/terms"/)
  assert.match(read('app/sitemap.js'), /\/terms`/)
  assert.match(terms, /doesn’t hold a date or confirm a booking/)
  assert.match(terms, /only repost them if you check the box/)
  assert.match(terms, /aren’t connected to or endorsed by TOOL, Deftones/)
})

test('booking form sends people to a thank-you page that stays out of search', () => {
  assert.match(read('components/BookingForm.js'), /router\.push\('\/thank-you'\)/)
  assert.match(read('components/BookingForm.js'), /epl:inquiry-sent/)
  assert.match(read('app/thank-you/page.js'), /noindex: true/)
  assert.doesNotMatch(read('app/sitemap.js'), /thank-you/)
})

test('inquiry details stay in memory, not in the address or browser storage', () => {
  for (const path of ['lib/public/inquiry-receipt.mjs', 'components/InquiryConfirmation.js', 'components/BookingForm.js'])
    assert.doesNotMatch(read(path), /sessionStorage|localStorage|thank-you\?/)
  assert.equal(latestInquiry(), null)
  const inquiry = { receipt: { reference: 'EPL-1', receivedAt: 'today', bookingEmail: 'b@example.com' }, form: { name: 'Pat', email: 'p@example.com', message: 'Hi' } }
  rememberInquiry(inquiry)
  assert.equal(latestInquiry(), inquiry)
  const copy = inquiryCopyText(inquiry)
  assert.match(copy, /Reference: EPL-1/)
  assert.match(copy, /Band: Help me choose/)
  assert.match(copy, /still needs to be confirmed/)
})

test('home screen icons exist at the sizes the manifest claims', () => {
  for (const icon of manifest().icons) {
    assert.ok(existsSync(url(`public${icon.src}`)), icon.src)
    assert.equal(pngSize(`public${icon.src}`).join('x'), icon.sizes)
  }
})

test('new visitor-facing copy has no em-dashes', () => {
  for (const path of ['app/terms/page.js', 'app/thank-you/page.js', 'app/not-found.js', 'app/manifest.js', 'components/InquiryConfirmation.js', 'lib/public/inquiry-receipt.mjs', 'app/musicians/[slug]/layout.js'])
    assert.doesNotMatch(read(path), /—/, path)
})
