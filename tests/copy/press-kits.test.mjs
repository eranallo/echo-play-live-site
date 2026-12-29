import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import sharp from 'sharp'
import nextConfig from '../../next.config.mjs'
import { bandKits, bioText, downloadName, quickFacts } from '../../lib/press/kit-content.mjs'

const press = (path) => readFileSync(new URL(`../../public/press/${path}`, import.meta.url))

// Reads the file list and contents back out of our stored (uncompressed) ZIPs.
function unzip(bytes) {
  const files = new Map()
  let at = 0
  while (bytes.readUInt32LE(at) === 0x04034b50) {
    const size = bytes.readUInt32LE(at + 22), nameSize = bytes.readUInt16LE(at + 26)
    const start = at + 30 + nameSize
    files.set(bytes.toString('utf8', at + 30, start), bytes.subarray(start, start + size))
    at = start + size
  }
  return files
}

test('the first photo in every kit is the whole band, and it is a usable size', () => {
  assert.equal(bandKits.length, 4)
  for (const kit of bandKits) {
    assert.equal(kit.photos[0].file, 'band.jpg', kit.slug)
    assert.equal(kit.photos[0].label, 'Full band', kit.slug)
    assert.ok(kit.photos[0].width >= 1800, kit.slug)
    assert.ok(kit.photos.length >= 4 && kit.photoPair.length === 2, kit.slug)
    for (const photo of [...kit.photos, ...kit.photoPair]) assert.ok(photo.label && photo.detail && photo.alt, `${kit.slug} ${photo.file}`)
  }
})

test('listed photo and logo sizes match the real files', async () => {
  for (const kit of bandKits) {
    for (const file of [...kit.photos, ...kit.logos.flatMap(({ files }) => files)]) {
      const bytes = press(`bands/${kit.slug}/${file.file}`)
      assert.equal(bytes.length, file.bytes, `${kit.slug} ${file.file}: run scripts/build-press-sizes.mjs`)
      if (file.width) {
        const real = await sharp(bytes).metadata()
        assert.deepEqual([real.width, real.height], [file.width, file.height], `${kit.slug} ${file.file}`)
      }
    }
    assert.equal(press(`kits/${kit.slug}.pdf`).length, kit.pdfBytes)
    assert.equal(press(`packs/${kit.slug}.zip`).length, kit.packBytes)
    assert.ok(kit.pdfBytes < 2.5e6, `${kit.slug} PDF should be easy to email`)
  }
})

test('photos carry no hidden camera, location or author details', async () => {
  for (const kit of bandKits) {
    const { exif, xmp, iptc } = await sharp(press(`bands/${kit.slug}/band.jpg`)).metadata()
    assert.deepEqual([exif, xmp, iptc], [undefined, undefined, undefined], kit.slug)
  }
})

test('each ZIP has the current PDF, bio, and every photo and logo on the page', () => {
  for (const kit of bandKits) {
    const zip = unzip(press(`packs/${kit.slug}.zip`))
    const same = (name, bytes) => assert.ok(zip.get(`${kit.slug}/${name}`)?.equals(bytes), `${name}: run scripts/build-press-packs.mjs`)
    same(`${kit.slug}-band-kit.pdf`, press(`kits/${kit.slug}.pdf`))
    same(`${kit.slug}-bio.txt`, Buffer.from(bioText(kit)))
    for (const { file } of kit.photos) same(`photos/${downloadName(kit.slug, file)}`, press(`bands/${kit.slug}/${file}`))
    const logos = kit.logos.flatMap(({ files }) => files)
    for (const { file } of logos) same(`logos/${downloadName(kit.slug, file)}`, press(`bands/${kit.slug}/${file}`))
    assert.equal(zip.size, 3 + kit.photos.length + logos.length)
  }
})

test('kit wording follows Evan’s rules and leaves out private details', () => {
  for (const kit of bandKits) {
    const text = bioText(kit) + JSON.stringify([kit.photos, kit.logos, quickFacts(kit)]) + unzip(press(`packs/${kit.slug}.zip`)).get(`${kit.slug}/READ-ME.txt`)
    assert.doesNotMatch(text, /—|–/, 'no long dashes')
    assert.doesNotMatch(text, /backing|playback|\$\d|most requested|theatre|limewyre|corestalgia/i)
    assert.doesNotMatch(text, /\(?\b\d{3}\)?[ .-]\d{3}[ .-]\d{4}\b/, 'no phone numbers')
    assert.doesNotMatch(text, /villalobos|jeremy morgan|photo credit/i, 'no photo credits')
    assert.ok(kit.shortBio.length < 330, `${kit.slug} short bio stays short`)
    if (kit.tributeTo) assert.match(kit.billing, /tribute/)
  }
})

test('easy links in emails reach each band’s download page', async () => {
  const redirects = await nextConfig.redirects()
  const goes = (source) => redirects.find((item) => item.source === source)?.destination
  for (const { slug } of bandKits) assert.equal(goes(`/epk/${slug}`), `/press/${slug}/downloads`)
  assert.equal(goes('/epk'), '/press')
  assert.equal(goes('/epk/slgn'), '/press/so-long-goodnight/downloads')
  assert.equal(goes('/book'), '/contact')
})

// Dec 29 2026: Evan picked a new official logo and retired the older ones.
test('Elite’s kit uses the new logo everywhere', async () => {
  const letters = 'M181 0L328 0L328 21L281 21L281 40L322 40'
  const tagline = 'M220.762 136.028L220.762 123.254' // the corrected "tribute to deftones"
  for (const [name, shape] of [['logo', 328 / 136.287], ['name-only', 3.28]]) {
    for (const color of ['white', 'black']) {
      const svg = press(`bands/elite/logos/${name}-${color}.svg`).toString()
      assert.ok(svg.includes(letters), `${name}-${color}.svg`)
      if (name === 'logo') assert.ok(svg.includes(tagline), `${name}-${color}.svg tagline`)
      const { width, height } = await sharp(press(`bands/elite/logos/${name}-${color}.png`)).metadata()
      assert.ok(Math.abs(width / height - shape) < 0.01, `${name}-${color}.png`)
    }
  }
  const { width, height } = await sharp(press('bands/elite/logo.png')).metadata()
  assert.ok(Math.abs(width / height - 328 / 136.287) < 0.01, 'logo.png')
})
