import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import nextConfig from '../../next.config.mjs'
import { bands, bandsList } from '../../lib/bands.js'
import { bandKits } from '../../lib/press/kit-content.mjs'
import { bandCardPhoto } from '../../lib/public/band-photos.mjs'
import { HOME_HERO, homeBandCards } from '../../lib/public/home-page.mjs'
import { getLinkHub } from '../../lib/public/link-hubs.mjs'

const root = new URL('../../', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')
const onDisk = (path) => existsSync(new URL(`public${path.split('?')[0]}`, root))

test('the addresses people type for booking all reach the booking form', async () => {
  const redirects = await nextConfig.redirects()
  for (const source of ['/book', '/booking', '/bookings']) {
    assert.equal(redirects.find((r) => r.source === source)?.destination, '/contact', source)
  }
})

test('So Long Goodnight is shown as the full band on cards, menus and QR pages', () => {
  const portrait = bandKits.find((kit) => kit.slug === 'so-long-goodnight').bandPhoto.file
  const photo = bandCardPhoto('so-long-goodnight')
  assert.ok(photo.startsWith(`/press/bands/so-long-goodnight/${portrait}?v=`))
  assert.equal(homeBandCards(bandsList).find((card) => card.slug === 'so-long-goodnight').image, photo)
  assert.equal(getLinkHub('so-long-goodnight').cover, photo)
  assert.doesNotMatch(HOME_HERO.image + bands['so-long-goodnight'].heroPhoto, /\/hero\.jpg$/)
})

test('every band photo used on cards and headers ships with the site', () => {
  for (const { slug, heroPhoto } of bandsList) {
    assert.ok(onDisk(bandCardPhoto(slug)), slug)
    if (heroPhoto.startsWith('/')) assert.ok(onDisk(heroPhoto), heroPhoto)
  }
})

test('fixes land in a stylesheet the site really loads', () => {
  const layout = read('app/layout.js')
  assert.match(layout, /import '\.\/design\.css'/)
  assert.match(read('app/design.css'), /\.fan-signup-form \.muted \{\s*color: inherit;/)
})

test('no review links to a post visitors cannot open', () => {
  assert.match(read('components/FanReviews.js'), /\{review\.source && </)
  assert.doesNotMatch(read('lib/public/reviews.mjs'), /facebook\.com\/shawnee/)
})

test('side menu pictures are resized instead of sending the full photo', () => {
  const sidebar = read('components/PortalSidebar.js')
  assert.match(sidebar, /<Image src=\{bandCardPhoto\(item\.slug\)\} width=\{40\}/)
  assert.doesNotMatch(sidebar, /<img /)
})
