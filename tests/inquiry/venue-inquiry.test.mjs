import assert from 'node:assert/strict'
import test from 'node:test'
import { sendInquiry, validateVenueInquiry } from '../../lib/inquiry-service.mjs'

const venue = { form: 'venue-services', venue: 'Fixture Hall', name: 'Fixture Owner', email: 'owner@example.com', showsAMonth: '5 to 8', help: ['Show sheets', 'Flyers'], requestId: 'a03e22d1-43a0-4ac5-8cc8-2b405aa6d801' }
const options = { reserve: async () => {}, apiKey: 'fixture-key', from: 'Echo Play Live website <bookings@notify.echoplay.live>', airtableToken: 'fixture-token', now: () => new Date('2026-12-31T18:00:00Z') }

function upstream({ airtableOk = true } = {}) {
  const calls = { email: [], create: [] }
  const fetchImpl = async (url, request = {}) => {
    if (String(url) === 'https://api.resend.com/emails') {
      calls.email.push(JSON.parse(request.body))
      return { ok: true, json: async () => ({ id: '49a3999c-0ce1-4ea6-ab68-afcd6dc2e794' }) }
    }
    if (request.method !== 'POST') return { ok: true, json: async () => ({ records: [] }) }
    calls.create.push(JSON.parse(request.body))
    return { ok: airtableOk, json: async () => ({ records: [{ id: 'recAAAAAAAAAAAAAA' }] }) }
  }
  return { calls, fetchImpl }
}

test('a venue message reaches Evan as a venue inquiry, not a booking', async () => {
  const { calls, fetchImpl } = upstream()
  const result = await sendInquiry(venue, { ...options, fetchImpl })
  assert.equal(result.status, 200)
  const [email] = calls.email
  assert.deepEqual(email.to, ['eranallo@echoplay.live'])
  assert.equal(email.reply_to, venue.email)
  assert.match(email.subject, /^Venue services inquiry · Fixture Hall · EPL-/)
  assert.match(email.text, /Shows a month: 5 to 8\nWhat would help most: Flyers, Show sheets/)
  assert.match(email.text, /echoplay\.live\/venue-services/)
  assert.doesNotMatch(email.text + email.html, /booking inquiry|Preferred date|Help me choose/i)
})

test('a venue message is saved to Airtable and says it is not a band booking', async () => {
  const { calls, fetchImpl } = upstream()
  const result = await sendInquiry(venue, { ...options, fetchImpl })
  assert.deepEqual(calls.create[0].records[0].fields, {
    fldZPMnvYxtkOBi5S: '2026-12-31',
    fldsG252Z5OS0g3YK: 'Fixture Owner',
    fldfIO7gELkabUWcU: 'owner@example.com',
    fldP52KTGs3oFRDVg: 'New',
    // Dec 31 2026: Airtable only has EPL Booking and Sound Work here. A name it
    // doesn't have makes it turn the whole save away.
    fldDlsMWt6W4hpm4C: 'EPL Booking',
    fldmPcrvKjKFuROK8: 'Other',
    fldT6cKOeH09CFeSK: 'Venue services inquiry, not a band booking\nShows a month: 5 to 8\nWhat would help most: Flyers, Show sheets',
    fldPLQgS4DvSocTsX: `Website reference: ${result.body.reference}\nForm: Venue services page`,
    fld1DMPl1hnSQCZms: 'Venue/Bar',
    fldJEEtJupuup4FXx: 'Fixture Hall',
  })
})

test('Evan still gets the email if Airtable turns the save away', async () => {
  const { calls, fetchImpl } = upstream({ airtableOk: false })
  assert.equal((await sendInquiry(venue, { ...options, fetchImpl })).status, 200)
  assert.equal(calls.email.length, 1)
})

test('only the venue, name and email are required, and made-up choices are refused', () => {
  const bare = { ...venue, showsAMonth: '', help: [] }
  assert.equal(validateVenueInquiry(bare).data.message, 'Shows a month: Not sure yet\nWhat would help most: Not sure yet')
  for (const change of [{ venue: ' ' }, { venue: 'Hall\r\nBcc: a@example.com' }, { venue: 7 }, { name: '' }, { email: 'nope' }, { showsAMonth: '900' }, { help: ['Buy ads'] }, { help: 'Flyers' }, { website: 'spam' }, { requestId: 'x' }])
    assert.ok(validateVenueInquiry({ ...venue, ...change }).error, JSON.stringify(change))
})
