// Adds one approved fan photo to a band page and to that show's after-show page.
//
//   node scripts/add-fan-photo.mjs --band jambi --file photo.jpg \
//     --alt "Jambi on stage at Legacy Hall" --show "Legacy Hall, Jan 29" \
//     --date 2027-01-29 --credit "@fanhandle" --approved 2027-02-01 --fan-agreed
//
// Leave out --fan-agreed and nothing happens: it stands for the repost box on
// the upload form. --approved is the day Evan said yes to this photo.
// It makes a web-size copy with the location and other hidden details removed.
import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import sharp from 'sharp'
import { validDateOnly } from '../lib/public/shows-contract.mjs'

const BANDS = ['elite', 'jambi', 'so-long-goodnight', 'the-dick-beldings']
const SITE = fileURLToPath(new URL('..', import.meta.url))

export async function addFanPhoto({ band, file, alt, show, date, credit = '', approved, fanAgreed }, root = SITE) {
  if (!BANDS.includes(band)) throw new Error(`--band must be one of: ${BANDS.join(', ')}`)
  if (fanAgreed !== true) throw new Error('The fan has to agree to reposting first (--fan-agreed).')
  if (!/^\d{4}-\d{2}-\d{2}$/.test(approved || '')) throw new Error('--approved needs the day Evan said yes, like 2027-02-01.')
  if (!validDateOnly(date)) throw new Error('--date needs the day of the show, like 2027-01-29.')
  if (!alt?.trim() || !show?.trim()) throw new Error('--alt and --show are required.')
  // rotate() applies the phone's sideways flag before the hidden details go.
  const { data, info } = await sharp(await readFile(file))
    .rotate()
    .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer({ resolveWithObject: true })
  const name = `${createHash('sha256').update(data).digest('hex').slice(0, 12)}.webp`
  const src = `/fan-photos/${band}/${name}`
  const listPath = join(root, 'lib/public/fan-photos.json')
  const list = JSON.parse(await readFile(listPath, 'utf8'))
  if ((list[band] || []).some((photo) => photo.src === src)) throw new Error('That photo is already on the page.')
  await mkdir(join(root, 'public/fan-photos', band), { recursive: true })
  await writeFile(join(root, 'public', src), data)
  const entry = { src, width: info.width, height: info.height, alt: alt.trim(), ...(credit.trim() ? { credit: credit.trim() } : {}), show: show.trim(), date, fanAgreed: true, approvedOn: approved }
  await writeFile(listPath, `${JSON.stringify({ ...list, [band]: [entry, ...(list[band] || [])] }, null, 2)}\n`)
  return entry
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { values } = parseArgs({
    options: { band: { type: 'string' }, file: { type: 'string' }, alt: { type: 'string' }, show: { type: 'string' }, date: { type: 'string' }, credit: { type: 'string' }, approved: { type: 'string' }, 'fan-agreed': { type: 'boolean' } },
  })
  const entry = await addFanPhoto({ ...values, fanAgreed: values['fan-agreed'] })
  console.log(`Added ${entry.src} to ${values.band}.`)
}
