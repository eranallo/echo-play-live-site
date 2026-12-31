// Saves a validated website booking inquiry to the Airtable INQUIRIES table.
// Runs alongside the Resend email, never instead of it: either one landing
// means the lead is kept. Nothing from Airtable (record, table or field IDs)
// is ever returned to the browser.
import { TABLES, tableUrl, authHeaders } from './airtable.js'
import { AD_NOTE } from './inquiry-ads.mjs'

export const INQUIRY_FIELD_IDS = Object.freeze({
  submittedDate: 'fldZPMnvYxtkOBi5S',
  bookerName: 'fldsG252Z5OS0g3YK',
  bookerEmail: 'fldfIO7gELkabUWcU',
  bookerType: 'fld1DMPl1hnSQCZms',
  bandsRequested: 'fldfAt0lCbgEe2C5g',
  requestedDate: 'fldwgqtGCKfu981ah',
  venue: 'fldJEEtJupuup4FXx',
  attendance: 'fldMoNPB9Ye7EUEAX',
  budget: 'fldADXfGMT3afXB2Q',
  specialRequests: 'fldT6cKOeH09CFeSK',
  status: 'fldP52KTGs3oFRDVg',
  internalNotes: 'fldPLQgS4DvSocTsX',
  inquirySource: 'fldmPcrvKjKFuROK8',
  inquiryKind: 'fldDlsMWt6W4hpm4C',
})

// Website event types → Airtable "Booker Type" choices.
const BOOKER_TYPES = Object.freeze({
  'Bar / Venue Show': 'Venue/Bar',
  Festival: 'Festival',
  'Private Event': 'Private Event',
  'Corporate Event': 'Corporate',
  Other: 'Other',
})

// Website form sources → Airtable "Inquiry Source" choices.
const QR_SOURCES = Object.freeze({
  'the-dick-beldings': 'TDB QR landing',
  elite: 'Elite QR landing',
  jambi: 'Jambi QR landing',
  'so-long-goodnight': 'SLGN QR landing',
  hub: 'EPL Hub QR landing',
})

const RECORD_ID = /^rec[A-Za-z0-9]{14}$/
const REFERENCE = /^EPL-[A-Z0-9]{12}$/

export function inquirySourceChoice(source) {
  if (!source || source === 'Contact page' || source === 'Band chooser') return 'Contact page'
  const qr = /^qr-landing:([a-z0-9-]{1,40})$/.exec(source)
  return (qr && QR_SOURCES[qr[1]]) || 'Other'
}

export function chicagoToday(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(now)
}

export const referenceNote = (reference) => `Website reference: ${reference}`

export function inquiryFields(data, { reference, bands = [], ad = false, venueServices = false, now = new Date() }) {
  const F = INQUIRY_FIELD_IDS
  // There is no separate kind for these in Airtable, so the first line says it.
  const message = venueServices ? `Venue services inquiry, not a band booking\n${data.message}` : data.message
  const fields = {
    [F.submittedDate]: chicagoToday(now),
    [F.bookerName]: data.name,
    [F.bookerEmail]: data.email,
    [F.status]: 'New',
    // Airtable turns the save away if a name here isn't already one of its choices.
    [F.inquiryKind]: 'EPL Booking',
    [F.inquirySource]: inquirySourceChoice(data.inquirySource),
    [F.specialRequests]: data.production
      ? `${message}\n\nSound, lighting & stage: ${data.production}`
      : message,
    [F.internalNotes]: `${ad ? `${AD_NOTE}\n` : ''}${referenceNote(reference)}\nForm: ${data.inquirySource || 'Contact page'}`,
  }
  const bookerType = venueServices ? 'Venue/Bar' : BOOKER_TYPES[data.eventType]
  if (bookerType) fields[F.bookerType] = bookerType
  const band = data.band ? bands.find((item) => item.name === data.band && !item.hidden) : null
  if (band && RECORD_ID.test(band.airtableId || '')) fields[F.bandsRequested] = [band.airtableId]
  if (data.date) fields[F.requestedDate] = data.date
  if (data.venue) fields[F.venue] = data.venue
  if (data.attendance) fields[F.attendance] = Number(data.attendance)
  if (data.budget) fields[F.budget] = data.budget
  return fields
}

async function alreadySaved(reference, { token, fetchImpl }) {
  // Best effort: a retry of the same submission must not create a second
  // lead. If this lookup itself fails, saving still goes ahead.
  if (!REFERENCE.test(reference)) return false
  try {
    const url = new URL(tableUrl(TABLES.INQUIRIES))
    url.searchParams.set('filterByFormula', `FIND("${referenceNote(reference)}", {Internal Notes})`)
    url.searchParams.set('maxRecords', '1')
    url.searchParams.append('fields[]', INQUIRY_FIELD_IDS.internalNotes)
    const response = await fetchImpl(url, {
      cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(8000),
      headers: authHeaders(token),
    })
    if (!response.ok) return false
    const result = await response.json()
    return Array.isArray(result.records) && result.records.some((record) => RECORD_ID.test(record?.id || ''))
  } catch {
    return false
  }
}

export async function saveInquiryToAirtable(data, { reference, bands = [], ad = false, venueServices = false, token, fetchImpl = fetch, now = new Date() }) {
  if (!token) throw new Error('airtable_unconfigured')
  if (await alreadySaved(reference, { token, fetchImpl })) return { saved: true, duplicate: true }
  const response = await fetchImpl(tableUrl(TABLES.INQUIRIES), {
    method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(10000),
    headers: { ...authHeaders(token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ records: [{ fields: inquiryFields(data, { reference, bands, ad, venueServices, now }) }] }),
  })
  if (!response.ok) throw new Error('airtable_rejected')
  const result = await response.json()
  if (!RECORD_ID.test(result?.records?.[0]?.id || '')) throw new Error('airtable_invalid_receipt')
  return { saved: true, duplicate: false }
}
