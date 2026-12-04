import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { CORE_VALUES, CORE_VALUES_HEADING } from '../../lib/public/core-values.mjs'

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')

test('the five core values Evan approved, in order', () => {
  assert.equal(CORE_VALUES_HEADING, 'What we stand for')
  assert.deepEqual(CORE_VALUES.map((v) => v.title), [
    'Musicians first',
    'Show up ready',
    'Bring the energy',
    'The crowd is part of the show',
    'Only promise what we can deliver',
  ])
  for (const value of CORE_VALUES) {
    assert.ok(value.copy.length > 20 && value.copy.length < 120, value.title)
    assert.match(value.copy, /\.$/)
    assert.doesNotMatch(value.copy, /—|–/)
  }
  assert.ok(Object.isFrozen(CORE_VALUES))
})

test('the values show on the home page and the About page', () => {
  assert.match(read('app/page.js'), /<CoreValues \/>/)
  assert.match(read('app/about/page.js'), /<CoreValues id="about-values-heading"/)
})

test('the values sit between the booking paths and the bands on the home page', () => {
  const page = read('app/page.js')
  const paths = page.indexOf('home-paths shell')
  const values = page.indexOf('<CoreValues />')
  const bands = page.indexOf('home-bands shell')
  assert.ok(paths > 0 && paths < values && values < bands)
})

test('the About page drops the older three panels the values replace', () => {
  const about = read('app/about/page.js')
  assert.doesNotMatch(about, /'The music'|'The people'|'The work'/)
})
