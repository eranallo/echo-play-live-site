import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import sharp from 'sharp'
import published from '../../lib/public/fan-photos.json' with { type: 'json' }
import { getFanPhotos, getShowPhotos } from '../../lib/public/fan-photos.mjs'
import { addFanPhoto } from '../../scripts/add-fan-photo.mjs'

const photo = { src: '/fan-photos/jambi/a.webp', width: 10, height: 10, alt: 'Jambi on stage', show: 'Legacy Hall', date: '2027-01-29', fanAgreed: true, approvedOn: '2027-02-01' }

test('a fan photo shows only with the fan’s permission and Evan’s approval', () => {
  assert.equal(getFanPhotos('jambi', { jambi: [photo] }).length, 1)
  assert.equal(getFanPhotos('jambi', { jambi: [{ ...photo, fanAgreed: false }] }).length, 0)
  assert.equal(getFanPhotos('jambi', { jambi: [{ ...photo, approvedOn: '' }] }).length, 0)
  assert.deepEqual(getFanPhotos('constructor'), [])
  const night = { date: '2027-01-29', bands: [{ slug: 'jambi' }, { slug: 'elite' }] }
  assert.equal(getShowPhotos(night, { jambi: [photo, { ...photo, date: '2027-01-15' }, { ...photo, approvedOn: '' }] }).length, 1, 'a show page only has its own night')
})

test('every published fan photo is approved and its file is there', () => {
  for (const [band, photos] of Object.entries(published)) {
    assert.equal(getFanPhotos(band).length, photos.length, `${band} has a photo without permission or approval`)
    for (const item of photos) assert.ok(existsSync(new URL(`../../public${item.src}`, import.meta.url)), item.src)
  }
})

test('adding a photo needs both yeses and strips the location', async () => {
  const root = await mkdtemp(join(tmpdir(), 'fan-photo-'))
  await mkdir(join(root, 'lib/public'), { recursive: true })
  await writeFile(join(root, 'lib/public/fan-photos.json'), '{}\n')
  const file = join(root, 'phone.jpg')
  await sharp({ create: { width: 2400, height: 1200, channels: 3, background: '#345' } })
    .withExif({ IFD0: { Artist: 'Private Name' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '32/1 45/1 0/1' } })
    .withMetadata({ orientation: 6 })
    .jpeg()
    .toFile(file)
  const details = { band: 'jambi', file, alt: 'Jambi on stage', show: 'Legacy Hall', date: '2027-01-29', credit: '@fan', approved: '2027-02-01', fanAgreed: true }
  await assert.rejects(addFanPhoto({ ...details, fanAgreed: undefined }, root), /agree/)
  await assert.rejects(addFanPhoto({ ...details, approved: '' }, root), /Evan/)
  await assert.rejects(addFanPhoto({ ...details, band: '../x' }, root), /--band/)
  await assert.rejects(addFanPhoto({ ...details, date: 'Jan 29' }, root), /--date/)
  const entry = await addFanPhoto(details, root)
  assert.deepEqual([entry.width, entry.height], [800, 1600], 'turned upright and sized for the web')
  const saved = await sharp(join(root, 'public', entry.src)).metadata()
  assert.equal(saved.exif, undefined)
  assert.equal(JSON.parse(await readFile(join(root, 'lib/public/fan-photos.json'), 'utf8')).jambi.length, 1)
  await assert.rejects(addFanPhoto(details, root), /already/)
})
