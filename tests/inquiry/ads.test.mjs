import assert from 'node:assert/strict'
import test from 'node:test'
import { AD_NOTE, looksLikeAd } from '../../lib/inquiry-ads.mjs'
import { sendInquiry } from '../../lib/inquiry-service.mjs'

const say = (message, extra = {}) => looksLikeAd({ message, date: '', band: '', attendance: '', budget: '', production: '', ...extra })
// Shaped like the ads the form has received, with made-up names.
const LISTING = 'Hello,\n\nI wrote to you earlier through your website form. I would like to list echoplay.live in Sample, a travel catalog. There is no fee and no commission. Guests contact you and book with you.\n\nIf you do not want this, tell me and I will not write again.'
const REMINDER = 'A while ago I sent you an offer to list you in the Sample catalog. As a reminder, the quick registration link is sample.invalid. Being listed in the catalog is free!'

test('the kinds of ads the form gets are flagged', () => {
  for (const message of [
    LISTING,
    REMINDER,
    'We offer SEO and can get your website to the first page of Google. Reply to unsubscribe.',
    'I noticed your website design is out of date. We are a web design agency and lead generation team.',
    'We sell guest posts and backlinks on sites with high domain authority. SEO packages start at $99.',
  ]) assert.equal(say(message), true, message)
})

test('real bookers are never flagged', () => {
  for (const message of [
    'I am the general manager of a food hall. We want to launch a monthly emo night and would love to explore bringing you on board. Can we discuss availability and pricing?',
    'We run an adult summer camp and would love to have you a part of it. Happy to jump on a call!',
    'I wrote earlier through your website form and have not heard back. We want to add you to our lineup.',
    'We are a digital marketing company looking for a band for our holiday party.',
    'Can you add you to our festival directory once we hire you? We list you on our site and our web design team needs a logo.',
    'How much do you charge?',
    'Our directory lists local bands. Are you free in June?',
    'We are a digital marketing agency with an SEO team, looking for a band for a client night. We would list you on our site and in our directory.',
    'Our web design and SEO company wants to talk about booking you. We can add you to our directory too.',
  ]) for (const band of ['', 'Jambi']) assert.equal(say(message, { band }), false, message)
})

test('anyone who gave event details is never flagged, whatever the message says', () => {
  for (const extra of [{ date: '2027-05-08' }, { attendance: '200' }, { budget: '$2,000' }, { production: 'House sound' }])
    for (const band of ['', 'Jambi']) assert.equal(say(LISTING, { ...extra, band }), false, JSON.stringify(extra))
})

// Dec 30 2026: a listing ad picked a band, which used to count as an event detail.
test('picking a band does not hide an obvious ad, but it takes three signs', () => {
  for (const message of [LISTING, REMINDER]) assert.equal(say(message, { band: 'Jambi' }), true, message)
  const twoSigns = 'We are a web design agency and lead generation team. I noticed your website design is out of date.'
  assert.equal(say(twoSigns), true)
  assert.equal(say(twoSigns, { band: 'Jambi' }), false)
})

const base = {
  apiKey: 'fixture-key', from: 'Echo Play Live website <bookings@notify.echoplay.live>', reserve: async () => {}, airtableToken: 'fixture-airtable-token',
}
const body = { name: 'Fixture', email: 'ads@example.com', eventType: 'Other', venue: 'New York', message: LISTING, requestId: 'a03e22d1-43a0-4ac5-8cc8-2b405aa6d801' }
function upstream({ saves = true } = {}) {
  const calls = { emails: 0, saved: [] }
  const fetchImpl = async (url, options = {}) => {
    if (String(url) === 'https://api.resend.com/emails') { calls.emails++; return { ok: true, json: async () => ({ id: '49a3999c-0ce1-4ea6-ab68-afcd6dc2e794' }) } }
    if ((options.method || 'GET') === 'GET') return { ok: true, json: async () => ({ records: [] }) }
    if (!saves) return { ok: false }
    calls.saved.push(JSON.parse(options.body).records[0].fields)
    return { ok: true, json: async () => ({ records: [{ id: 'recAAAAAAAAAAAAAA' }] }) }
  }
  return { calls, fetchImpl }
}

test('an ad is saved with a note and not emailed', async () => {
  const { calls, fetchImpl } = upstream()
  const events = []
  const result = await sendInquiry(body, { ...base, fetchImpl, log: (event) => events.push(event.event) })
  assert.equal(result.status, 200)
  assert.equal(calls.emails, 0)
  assert.equal(calls.saved.length, 1)
  assert.equal(calls.saved[0].fldPLQgS4DvSocTsX, `${AD_NOTE}\nWebsite reference: ${result.body.reference}\nForm: Contact page`)
  assert.equal(calls.saved[0].fldP52KTGs3oFRDVg, 'New', 'it stays in the normal list')
  assert.deepEqual(events, ['airtable_saved', 'ad_not_emailed'])
  assert.doesNotMatch(JSON.stringify(result), /\bad\b/i)
})

test('an ad that picked a band is held the same way, and keeps the band', async () => {
  const { calls, fetchImpl } = upstream()
  await sendInquiry({ ...body, band: 'Jambi' }, { ...base, bands: [{ name: 'Jambi', airtableId: 'rec00000000000001' }], fetchImpl })
  assert.equal(calls.emails, 0)
  assert.ok(calls.saved[0].fldPLQgS4DvSocTsX.startsWith(AD_NOTE))
  assert.deepEqual(calls.saved[0].fldfAt0lCbgEe2C5g, ['rec00000000000001'])
})

test('an ad that cannot be saved is emailed, so nothing is lost', async () => {
  const { calls, fetchImpl } = upstream({ saves: false })
  assert.equal((await sendInquiry(body, { ...base, fetchImpl })).status, 200)
  assert.equal(calls.emails, 1)
  const alone = upstream()
  assert.equal((await sendInquiry(body, { ...base, airtableToken: undefined, fetchImpl: alone.fetchImpl })).status, 200)
  assert.equal(alone.calls.emails, 1)
})

test('a real inquiry is still emailed and saved without the note', async () => {
  const { calls, fetchImpl } = upstream()
  await sendInquiry({ ...body, message: 'We would love to have you at our spring party.' }, { ...base, fetchImpl })
  assert.equal(calls.emails, 1)
  assert.ok(!calls.saved[0].fldPLQgS4DvSocTsX.includes(AD_NOTE))
})
