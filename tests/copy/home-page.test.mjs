import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { HOME_HERO, HOME_PATHS, factLine, homeBandCards } from '../../lib/public/home-page.mjs'
import { bandsList, bands } from '../../lib/bands.js'

const root = new URL('../../', import.meta.url)
const page = readFileSync(new URL('app/page.js', root), 'utf8')

test('the home page offers fans and bookers equal paths', () => {
  assert.deepEqual(HOME_PATHS.fans, { label: 'Find a show', href: '/shows' })
  assert.deepEqual(HOME_PATHS.bookers, { label: 'Book a band', href: '/contact' })
  assert.match(page, /HOME_PATHS\.fans\.label/)
  assert.match(page, /HOME_PATHS\.bookers\.label/)
  assert.match(page, /<HomeUpcomingShows \/>/)
  assert.match(page, /bookingIncludes\.map/)
})

test('the hero uses a real crowd photo that ships with the site', () => {
  assert.ok(existsSync(new URL(`public${HOME_HERO.image}`, root)))
  assert.ok(HOME_HERO.imageAlt.length > 10)
  assert.equal(HOME_HERO.title, 'Live music the way it should feel.')
  assert.doesNotMatch(HOME_HERO.intro, /danc/i)
})

test('all four public bands show, hidden bands never do', () => {
  const cards = homeBandCards(Object.values(bands))
  assert.deepEqual(cards.map((card) => card.slug), bandsList.map((band) => band.slug))
  assert.equal(cards.length, 4)
  assert.ok(!cards.some((card) => ['limewyre', 'corestalgia'].includes(card.slug)))
  for (const card of cards) assert.ok(existsSync(new URL(`public${card.image}`, root)), card.image)
})

test('band facts read as plain lines with no numbering', () => {
  const facts = Object.fromEntries(homeBandCards(bandsList).map((card) => [card.slug, card.facts]))
  assert.deepEqual(facts['so-long-goodnight'], ['3+ hours per show', '100+ songs'])
  assert.deepEqual(facts['the-dick-beldings'], ['10+ years together'])
  assert.deepEqual(facts.jambi, ['50+ shows', 'Playing since 2019'])
  assert.deepEqual(facts.elite, ['Playing since 2017'])
  assert.equal(factLine({ value: '', label: 'Shows' }), '')
  assert.doesNotMatch(page, /\b0[1-4]\b|index \+ 1/)
})

test('the repeated band list and second booking block are gone', () => {
  assert.doesNotMatch(page, /scene-roster|BookingCta|scene-booking-note|Featured bands/)
  assert.match(page, /<VenuesPlayed \/>/)
})
