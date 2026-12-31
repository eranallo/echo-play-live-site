// Loaded into a local server by tests/pages/show-page-audit.mjs. It answers the
// site's Airtable reads with made-up shows, so pages can be opened with real
// content and no credentials. Nothing here touches the real base.
import { bands } from '../../lib/bands.js'

// EPL_SAMPLE_NOW moves the clock, to open the site during or after a show.
if (process.env.EPL_SAMPLE_NOW) {
  const RealDate = Date
  const shift = RealDate.parse(process.env.EPL_SAMPLE_NOW) - RealDate.now()
  globalThis.Date = new Proxy(RealDate, {
    construct: (target, args, newTarget) => Reflect.construct(target, args.length ? args : [target.now() + shift], newTarget),
    apply: (target) => new target(target.now() + shift).toString(),
    get: (target, key) => (key === 'now' ? () => target.now() + shift : Reflect.get(target, key)),
  })
}

const realFetch = globalThis.fetch
const day = (offset) => new Date(Date.now() + offset * 86400_000).toISOString().slice(0, 10)
const VENUE = 'recSampleVenue001'
const writeUp = `Sample night. Elite live at Sample Hall in Dallas, TX.

A sample intro paragraph.

🤘 THE LINEUP 🤘

🔥 The Guest Band (sample tribute)
A sample guest paragraph.

🔥 Elite
A sample Elite paragraph.

📅 EVENT DETAILS 📅
• Tickets: https://tickets.invalid/hidden`

const show = (n, date, slugs, extra = {}) => ({
  id: `recSampleShow000${n}`,
  createdTime: `${date}T00:00:00.000Z`,
  fields: {
    fldvzh4YwqSor47Ta: true,
    fldFeuTq62vFKhiRf: date,
    fld5t4DAMQEDz1k8s: slugs.map((slug) => bands[slug].airtableId),
    fldh5T0QyJF0a7tFH: [VENUE],
    fld0heDE2MEcp9FF1: 'Confirmed',
    ...extra,
  },
})
// One night shared by two bands, for the after-show page.
const NIGHT = '2027-03-05'
const night = (n, slug, extra) => show(n, NIGHT, [slug], { fld9afSkMjIVGmoOv: 'sample-shared-night', fldzBwLiifwQHk7Xn: '2027-03-06T02:30:00.000Z', fldXYjjv1978gheNB: 'https://tickets.invalid/night', fldQ72mYkF19S6bhl: writeUp, ...extra })
const tables = {
  tblSFV8wY62hD7kCW: () => [
    night(4, 'elite', { fldA4Ss3CMv81BVkw: '2027-03-06T04:00:00.000Z' }),
    night(5, 'jambi', { fldA4Ss3CMv81BVkw: '2027-03-06T05:30:00.000Z' }),
    show(6, NIGHT, ['so-long-goodnight'], { fld0heDE2MEcp9FF1: 'Cancelled' }),
    show(1, day(30), ['elite'], { fldQ72mYkF19S6bhl: writeUp, fldXYjjv1978gheNB: 'https://tickets.invalid/one' }),
    show(2, day(40), ['jambi']),
    show(3, day(50), ['the-dick-beldings'], { fld0heDE2MEcp9FF1: 'Cancelled', fldQ72mYkF19S6bhl: 'A sample note.' }),
  ],
  tbloDdUHKNdwCYNUW: () => [],
  tbl3nDjCuxBEjRKfP: () => [{ id: 'recSamplePost0001', fields: { fldyIXeCGhwLnLDz2: ['recSampleShow0004'], fldELhoZPnQT0vXSU: 'https://www.instagram.com/reel/Sample123/?igsh=tracking' } }],
  tble6HQKSixIUdGcH: () => Object.values(bands).map((band) => ({ id: band.airtableId, fields: { fldjFKclWNjTuGOi5: band.name } })),
  tbleV69KlU8tygF5B: () => [{ id: VENUE, fields: { fldhQR4NRmOtrywrj: 'Sample Hall', fldwFdn1PdJfIVt8G: '1 Sample St, Dallas, TX 75201' } }],
}

globalThis.fetch = async (input, init) => {
  const url = new URL(typeof input === 'string' ? input : input.url || String(input))
  if (url.hostname !== 'api.airtable.com') return realFetch(input, init)
  const records = tables[url.pathname.split('/').at(-1)]?.()
  if (!records) return Response.json({ error: 'offline' }, { status: 503 })
  const wanted = url.searchParams.get('filterByFormula')?.match(/rec[A-Za-z0-9]{14}/g)
  return Response.json({ records: wanted ? records.filter((record) => wanted.includes(record.id)) : records })
}
