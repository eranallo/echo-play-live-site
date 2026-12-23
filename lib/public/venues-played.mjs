// Venues our bands have played, for bookers.
//
// Pulled from Airtable: every SHOWS row marked Completed with a date before
// today, joined to its VENUES row. Venues typed "Private Event Space" are left
// out, since those rooms belong to private clients. A venue gets its logo when
// public/venues has one; otherwise it shows by name. The list changes as shows
// are marked Completed, and a failed lookup simply hides the section.

import { AIRTABLE_BASE, TABLES } from '../airtable.js'

export const VENUE_FIELDS = {
  name: 'fldhQR4NRmOtrywrj',
  type: 'fldgcK09JDpanufjm',
}
const SHOW_VENUE_FIELD = 'fldh5T0QyJF0a7tFH'
const PRIVATE_TYPES = new Set(['private event space'])
const RECORD_ID = /^rec[A-Za-z0-9]{14}$/
const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/

// Airtable venue name (lower case, apostrophes dropped, after cleanName) →
// public/venues logo file.
// They sit right on the light page, so white logos use the dark copies made by
// scripts/build-dark-venue-logos.mjs.
export const VENUE_LOGOS = {
  'beer city music hall': 'beer-city-music-hall',
  broncos: 'broncos',
  'chill - lewisville': 'chill-lewisville',
  'fat daddys': 'fat-daddys',
  'granada theatre': 'granada-theater',
  'granada theater': 'granada-theater',
  'haltom theater': 'haltom-theater-dark',
  'hop fusion ale works': 'hop-fusion-ale-works',
  'hurricane alley': 'hurricane-alley-dark',
  'legacy hall': 'legacy-hall-dark',
  'magnolia motor lounge': 'magnolia-motor-lounge',
  osheas: 'osheas',
  'ozark music hall': 'ozark-music-hall',
  'panther island pavilion': 'panther-island-pavilion',
  'pour shack': 'pour-shack',
  'ridglea room': 'ridglea-room-dark',
  'live at roanoke tavern': 'roanoke-tavern-dark',
  'station 330': 'station-330-dark',
  'texas live!': 'texas-live',
  'the revel': 'the-revel',
  'the rustic': 'the-rustic-dark',
  'tower theater': 'tower-theater',
  'wild acre live': 'wild-acre-live-dark',
}

// Names that are really one public stage. Both Texas Live! rooms show once.
const SAME_STAGE = {
  'live! arena (texas live!)': 'Texas Live!',
  'arlington backyard (texas live!)': 'Texas Live!',
}

const PUBLIC_NAMES = {
  osheas: 'O’Sheas',
  'fat daddys': 'Fat Daddy’s',
  'chill - lewisville': 'Chill',
  'live at roanoke tavern': 'Roanoke Tavern',
}

// Drops notes kept for the team, like "(formerly …)", "(closed)" or a city.
export function cleanName(raw) {
  if (typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  const stage = SAME_STAGE[trimmed.toLowerCase()]
  if (stage) return stage
  return trimmed.replace(/\s*\([^)]*\)\s*$/, '').trim()
}

export function buildVenuesPlayed({ showRecords = [], venueRecords = [] } = {}) {
  const showsByVenue = new Map()
  for (const record of showRecords) {
    const ids = record?.fields?.[SHOW_VENUE_FIELD]
    if (!Array.isArray(ids)) continue
    for (const id of new Set(ids)) {
      if (RECORD_ID.test(id)) showsByVenue.set(id, (showsByVenue.get(id) || 0) + 1)
    }
  }

  const byName = new Map()
  for (const record of venueRecords) {
    if (!record || !showsByVenue.has(record.id)) continue
    const fields = record.fields || {}
    const type = typeof fields[VENUE_FIELDS.type] === 'string' ? fields[VENUE_FIELDS.type] : fields[VENUE_FIELDS.type]?.name
    if (typeof type === 'string' && PRIVATE_TYPES.has(type.trim().toLowerCase())) continue
    const name = cleanName(fields[VENUE_FIELDS.name])
    if (!name) continue
    const key = name.toLowerCase().replace(/['’]/g, '')
    const existing = byName.get(key)
    const shows = showsByVenue.get(record.id)
    if (existing) {
      existing.shows += shows
      continue
    }
    const logo = VENUE_LOGOS[key]
    byName.set(key, {
      name: (PUBLIC_NAMES[key] || name).replace(/'/g, '’'),
      logo: logo ? `/venues/${logo}.png` : null,
      shows,
    })
  }

  const venues = [...byName.values()]
  const byShowsThenName = (a, b) => b.shows - a.shows || a.name.localeCompare(b.name)
  return {
    withLogos: venues.filter((v) => v.logo).sort(byShowsThenName).map(({ name, logo }) => ({ name, logo })),
    byName: venues.filter((v) => !v.logo).sort((a, b) => a.name.localeCompare(b.name)).map(({ name }) => ({ name })),
  }
}

export function pastShowsFormula(today) {
  if (!DATE_ONLY.test(today || '')) throw new Error('invalid_date')
  return `AND({Status}='Completed',IS_BEFORE({Date},'${today}'))`
}

function chicagoToday(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
  return DATE_ONLY.test(parts) ? parts : null
}

async function fetchAll({ fetchImpl, token, tableId, fieldIds, formula }) {
  const records = []
  let offset = null
  for (let page = 0; page < 50; page++) {
    const url = new URL(`https://api.airtable.com/v0/${AIRTABLE_BASE}/${tableId}`)
    url.searchParams.set('returnFieldsByFieldId', 'true')
    url.searchParams.set('pageSize', '100')
    if (formula) url.searchParams.set('filterByFormula', formula)
    for (const id of fieldIds) url.searchParams.append('fields[]', id)
    if (offset) url.searchParams.set('offset', offset)
    const response = await fetchImpl(url, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', signal: AbortSignal.timeout(10_000) })
    if (!response?.ok) throw new Error('venues_source_failed')
    const payload = await response.json()
    if (!Array.isArray(payload?.records)) throw new Error('venues_source_shape')
    records.push(...payload.records)
    offset = typeof payload.offset === 'string' ? payload.offset : null
    if (!offset) return records
  }
  throw new Error('venues_source_too_long')
}

export async function loadVenuesPlayed({ fetchImpl = globalThis.fetch, token = process.env.AIRTABLE_API_TOKEN || process.env.AIRTABLE_PERSONAL_ACCESS_TOKEN, now } = {}) {
  try {
    const today = chicagoToday(now)
    if (!today || typeof token !== 'string' || !token.trim() || typeof fetchImpl !== 'function') return { ok: false, withLogos: [], byName: [] }
    const showRecords = await fetchAll({ fetchImpl, token: token.trim(), tableId: TABLES.SHOWS, fieldIds: [SHOW_VENUE_FIELD], formula: pastShowsFormula(today) })
    const venueRecords = await fetchAll({ fetchImpl, token: token.trim(), tableId: TABLES.VENUES, fieldIds: Object.values(VENUE_FIELDS) })
    return { ok: true, ...buildVenuesPlayed({ showRecords, venueRecords }) }
  } catch {
    return { ok: false, withLogos: [], byName: [] }
  }
}

// The saved list includes the logo file names, so changing a logo has to start a
// new list. Otherwise the home page keeps the old logo for up to a day.
export const VENUES_CACHE_KEY = ['venues-played-v2', JSON.stringify(VENUE_LOGOS)]

// Shared across visitors and servers for a day; the list only grows when a
// show is marked Completed.
export async function getVenuesPlayed() {
  let unstableCache = null
  try {
    ;({ unstable_cache: unstableCache } = await import('next/cache'))
  } catch {}
  if (typeof unstableCache !== 'function') return loadVenuesPlayed()
  try {
    return await unstableCache(
      async () => {
        const result = await loadVenuesPlayed()
        if (!result.ok) throw new Error('venues_unavailable')
        return result
      },
      VENUES_CACHE_KEY,
      { revalidate: 24 * 60 * 60, tags: ['venues-played'] },
    )()
  } catch {
    return { ok: false, withLogos: [], byName: [] }
  }
}
