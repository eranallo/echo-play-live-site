import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { linkHubs } from '../../lib/public/link-hubs.mjs'

// Copy audit, Dec 22 2026: one name for each action, and each thing said once
// per page. The full list is in docs/VOICE_AND_COPY.md.
const root = new URL('../../', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')
// components/band and components/landing are old, unused pages kept for history.
const sources = ['app', 'components'].flatMap((folder) => readdirSync(new URL(folder, root), { recursive: true })
  .map((name) => `${folder}/${name}`)
  .filter((path) => path.endsWith('.js') && !/^components\/(band|landing)\//.test(path)))
  .concat('lib/public/link-hubs.mjs', 'lib/public/booking-pages.mjs', 'lib/faqs.js')

test('each action keeps one name across the site', () => {
  const retired = {
    'Book a band': /Ask about a date|talk booking|Start a booking inquiry|Booking essentials|Plan a \{label/i,
    'All shows': /announced (dates|shows) ?[↗→]|All upcoming shows|Explore the show calendar/i,
    'Follow our calendar': /Follow the calendar/i,
    'Get show updates by email': /Keep me in the loop|Stay in the loop|Join the mailing list|Get new dates by email/i,
    'Request a song': /What should we learn next/i,
    'The songs we play': /song catalog( ?[↗↓.<]|')/i,
    'Meet the band': /Visit the band page [↗→]|Visit artist profile|About the band ↗/i,
    'Band kit': /(Explore the full|View the|View) band kit|Band kits? & press|Press & band kits|press materials/i,
    'Links & QR code': /Social & quick links|Quick links & QR|Band links/i,
    'Our bands': /Artist directory|Artist profile|More from the roster|The roster</i,
  }
  assert.ok(sources.length > 60)
  for (const path of sources) {
    const text = read(path)
    for (const [name, pattern] of Object.entries(retired)) assert.doesNotMatch(text, pattern, `${path}: say "${name}"`)
  }
})

test('the side menu leaves out what the page already shows', () => {
  const sidebar = read('components/PortalSidebar.js')
  assert.match(sidebar, /noDirectory = \['bands', 'press', 'booking'/)
  for (const section of ['event', 'about', 'musicians', 'requests', 'recap', 'podcast']) assert.doesNotMatch(sidebar, new RegExp(`^  ${section}: \\[`, 'm'))
})

test('booking is asked for once at the end of a page', () => {
  for (const path of ['app/bands/page.js', 'app/bands/[slug]/page.js']) assert.doesNotMatch(read(path), /BookingCta/)
  assert.equal(read('app/bands/[slug]/page.js').match(/<BookingEssentials/g).length, 1)
  assert.equal(read('app/press/page.js').match(/Need something else\?/g), null)
})

test('the home page points to the live videos and our story once each', () => {
  const home = read('app/page.js')
  assert.equal(home.match(/<LatestRecap/g).length, 1)
  assert.doesNotMatch(home, /FanReviews|scene-about/)
})

test('no QR page sends people to the same place twice', () => {
  for (const hub of linkHubs) {
    const targets = hub.links.map(([, , href]) => href)
    assert.equal(new Set(targets).size, targets.length, hub.path)
  }
})

// Dec 29 2026: everyone on the email list gets the same monthly email.
test('the email signup promises one monthly email about all four bands', () => {
  const form = read('components/FanSignup.js')
  assert.match(form, /About once a month, we’ll email you our upcoming shows and news from all four bands\./)
  assert.match(form, /<legend>Your favorite bands<\/legend>/)
  assert.match(form, /'Get our show updates\.'/)
  for (const path of sources) assert.doesNotMatch(read(path), /bands you want to hear from|pick your bands|Get \$\{selected\.name\} show updates/i, path)
})
