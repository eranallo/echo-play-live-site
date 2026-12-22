import { bandsList } from '../bands.js'
import { TABLES, authHeaders, tableUrl } from '../airtable.js'
import { AVAILABILITY_FIELD_IDS, buildCalendarFacts, busyShowFormula, dateStatus, dayOffFormula } from './availability.mjs'
import { createSharedCache } from './shared-cache.mjs'
import { chicagoDate, validOffset } from './shows-contract.mjs'

const MAX_PAGES = 10

async function readAll(fetchImpl, token, tableId, fieldIds, formula) {
  const records = []
  let offset = null
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const url = new URL(tableUrl(tableId))
    url.searchParams.set('returnFieldsByFieldId', 'true')
    url.searchParams.set('pageSize', '100')
    if (formula) url.searchParams.set('filterByFormula', formula)
    for (const id of fieldIds) url.searchParams.append('fields[]', id)
    if (offset) url.searchParams.set('offset', offset)
    const response = await fetchImpl(url, { headers: authHeaders(token), cache: 'no-store', signal: AbortSignal.timeout(8000) })
    if (!response.ok) throw new Error('availability_source_failed')
    const data = await response.json()
    if (!Array.isArray(data?.records)) throw new Error('availability_source_invalid')
    records.push(...data.records)
    if (!data.offset) return records
    if (!validOffset(data.offset)) throw new Error('availability_source_invalid')
    offset = data.offset
  }
  // Half a calendar could call a booked night open, so give no answer instead.
  throw new Error('availability_source_too_long')
}

export async function loadCalendarFacts(today, { fetchImpl = globalThis.fetch, token = process.env.AIRTABLE_API_TOKEN || process.env.AIRTABLE_PERSONAL_ACCESS_TOKEN } = {}) {
  if (!token) return { ok: false }
  const fields = AVAILABILITY_FIELD_IDS
  try {
    const [shows, daysOff, bandRecords] = await Promise.all([
      readAll(fetchImpl, token, TABLES.SHOWS, Object.values(fields.show), busyShowFormula(today)),
      readAll(fetchImpl, token, TABLES.BLACKOUT_DATES, Object.values(fields.dayOff), dayOffFormula(today)),
      readAll(fetchImpl, token, TABLES.BANDS, Object.values(fields.band)),
    ])
    return { ok: true, facts: buildCalendarFacts({ shows, daysOff, bandRecords, bands: bandsList }) }
  } catch (error) {
    console.warn('[availability]', { reason: String(error?.message || 'failed').slice(0, 60) })
    return { ok: false }
  }
}

// One copy per server for two minutes, so people trying a few dates in a row
// share a single lookup. An old copy is only used for ten minutes: a wrong
// "open" is worse than no answer.
const sharedFacts = createSharedCache({ load: (today) => loadCalendarFacts(today), freshMs: 2 * 60_000, staleMs: 10 * 60_000 })

export async function checkDate({ date, slug }, now = new Date()) {
  const today = chicagoDate(now)
  const result = await sharedFacts(today)
  return result?.ok ? { ok: true, status: dateStatus(result.facts, { date, slug, today }) } : { ok: false }
}
