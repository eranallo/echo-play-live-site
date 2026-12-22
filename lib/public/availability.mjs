// The date check on the booking form.
//
// It reads every confirmed show, hold and member day off (published or not) and
// boils them down to one word per date. Venues, names and reasons never leave
// this file: the public answer is only 'taken', 'maybe', 'open' or 'past'.
//
//   taken  the band already has a confirmed show that day
//   maybe  worth asking: a hold, a band that shares musicians is out that
//          night, or someone in the band is off. The answer doesn't say which.
//   open   nothing on the calendar yet
import { validDateOnly } from './shows-contract.mjs'

export const AVAILABILITY_FIELD_IDS = Object.freeze({
  show: Object.freeze({
    date: 'fldFeuTq62vFKhiRf',
    bands: 'fld5t4DAMQEDz1k8s',
    status: 'fld0heDE2MEcp9FF1',
  }),
  dayOff: Object.freeze({
    member: 'fld8REYdFNGjjWroC',
    start: 'fldL6YKURNFs8EYHM',
    end: 'fldxMVczjhGXScOdG',
    onlyBands: 'fldX6mgJka5yYnjMl',
  }),
  band: Object.freeze({ members: 'fldgTOwkR2GUP9tK3' }),
})

const list = (value) => (Array.isArray(value) ? value.filter((item) => typeof item === 'string') : [])

const requireDate = (today) => {
  if (!validDateOnly(today)) throw new Error('INVALID_CHICAGO_DATE')
}
export function busyShowFormula(today) {
  requireDate(today)
  return `AND({Date}>='${today}',OR({Status}='Confirmed',{Status}='Hold'))`
}
export function dayOffFormula(today) {
  requireDate(today)
  return `OR({Date}>='${today}',{End Date}>='${today}')`
}

// Turns the three Airtable lists into plain facts keyed by public band slug.
export function buildCalendarFacts({ shows = [], daysOff = [], bandRecords = [], bands = [] }) {
  const show = AVAILABILITY_FIELD_IDS.show
  const off = AVAILABILITY_FIELD_IDS.dayOff
  const slugById = new Map(bands.filter((band) => !band.hidden).map((band) => [band.airtableId, band.slug]))
  const bandsByMember = new Map()
  for (const record of bandRecords) {
    const slug = slugById.get(record?.id)
    if (!slug) continue
    for (const member of list(record.fields?.[AVAILABILITY_FIELD_IDS.band.members])) {
      bandsByMember.set(member, [...(bandsByMember.get(member) || []), slug])
    }
  }
  return {
    slugs: [...slugById.values()],
    shows: shows
      .filter((record) => validDateOnly(record?.fields?.[show.date]) && ['Confirmed', 'Hold'].includes(record.fields[show.status]))
      .map(({ fields }) => ({
        date: fields[show.date],
        confirmed: fields[show.status] === 'Confirmed',
        slugs: list(fields[show.bands]).map((id) => slugById.get(id)).filter(Boolean),
      })),
    daysOff: daysOff.flatMap(({ fields } = {}) => {
      const start = fields?.[off.start]
      if (!validDateOnly(start)) return []
      const end = validDateOnly(fields[off.end]) && fields[off.end] >= start ? fields[off.end] : start
      const only = list(fields[off.onlyBands])
      const slugs = list(fields[off.member])
        .flatMap((member) => bandsByMember.get(member) || [])
        .filter((slug) => !only.length || only.some((id) => slugById.get(id) === slug))
      return slugs.length ? [{ start, end, slugs: [...new Set(slugs)] }] : []
    }),
  }
}

// `slug` is the band the booker picked, or '' for "Help me choose".
export function dateStatus(facts, { date, slug = '', today }) {
  if (!validDateOnly(date) || !validDateOnly(today)) return null
  if (slug && !facts.slugs.includes(slug)) return null
  if (date < today) return 'past'
  const nightShows = facts.shows.filter((show) => show.date === date)
  const confirmed = nightShows.filter((show) => show.confirmed)
  if (confirmed.some((show) => !slug || show.slugs.includes(slug))) return 'taken'
  if (nightShows.length) return 'maybe'
  const off = new Set(facts.daysOff.filter((day) => day.start <= date && date <= day.end).flatMap((day) => day.slugs))
  const wanted = slug ? [slug] : facts.slugs
  return wanted.length && wanted.every((item) => off.has(item)) ? 'maybe' : 'open'
}
