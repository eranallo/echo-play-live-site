import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, statSync, existsSync } from 'node:fs'

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8')
const size = (path) => statSync(new URL(`../../public${path}`, import.meta.url)).size

const MB = 1024 * 1024
const bands = read('lib/bands.js')
const desktop = [...bands.matchAll(/heroVideo: '([^']+)'/g)].map((m) => m[1])
const mobile = [...bands.matchAll(/heroVideoMobile: '([^']+)'/g)].map((m) => m[1])

test('every band with a hero video also has a lighter phone version', () => {
  assert.equal(desktop.length, 3)
  assert.equal(mobile.length, desktop.length)
  for (const src of desktop) {
    assert.ok(mobile.includes(src.replace('hero.mp4', 'hero-mobile.mp4')), src)
  }
})

test('hero videos stay small enough to load fast', () => {
  for (const src of desktop) {
    assert.ok(existsSync(new URL(`../../public${src}`, import.meta.url)), src)
    assert.ok(size(src) < 2.5 * MB, `${src} is ${size(src)} bytes`)
  }
  for (const src of mobile) {
    assert.ok(size(src) < 1.25 * MB, `${src} is ${size(src)} bytes`)
  }
})

test('band header picks the phone file on small screens and never preloads', () => {
  const header = read('components/BandHeaderVideo.js')
  assert.match(header, /preload="none"/)
  assert.match(header, /media=\{MOBILE_VIDEO_QUERY\}/)
  assert.match(read('app/bands/[slug]/page.js'), /mobileSrc=\{band\.heroVideoMobile\}/)
  assert.doesNotMatch(read('components/band/BandHero.js'), /preload="auto"/)
})

test('a skipped phone source does not switch the video off', () => {
  const header = read('components/BandHeaderVideo.js')
  assert.match(header, /event\.target === event\.currentTarget/)
  assert.doesNotMatch(header, /<video[^>]*\n(?:[^>]*\n)*?\s*onError=\{\(\) => setFailed\(true\)\}/)
})

test('the band photo loads first and the video waits for the page', () => {
  const header = read('components/BandHeaderVideo.js')
  // A poster would download the full-size photo a second time.
  assert.doesNotMatch(header, /poster=/)
  assert.match(header, /addEventListener\('load'/)
  assert.match(header, /onPlaying=\{\(\) => setStarted\(true\)\}/)
  assert.match(read('app/bands/[slug]/page.js'), /priority\s+fetchPriority="high"/)
})
