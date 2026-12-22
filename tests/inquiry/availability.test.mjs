import test from 'node:test'
import assert from 'node:assert/strict'
import { AVAILABILITY_FIELD_IDS as F, buildCalendarFacts, busyShowFormula, dateStatus, dayOffFormula } from '../../lib/public/availability.mjs'
import { loadCalendarFacts } from '../../lib/public/availability-source.js'
import { bandsList } from '../../lib/bands.js'
import { TABLES } from '../../lib/airtable.js'

const id = (slug) => bandsList.find((band) => band.slug === slug).airtableId
const show = (date, slugs, status = 'Confirmed') => ({ fields: { [F.show.date]: date, [F.show.bands]: slugs.map(id), [F.show.status]: status, fldPRIVATE: 'Secret Venue' } })
const off = (member, start, end, only) => ({ fields: { [F.dayOff.member]: [member], [F.dayOff.start]: start, ...(end ? { [F.dayOff.end]: end } : {}), ...(only ? { [F.dayOff.onlyBands]: only.map(id) } : {}) } })
const roster = (slug, members) => ({ id: id(slug), fields: { [F.band.members]: members } })
const everyone = 'recEveryBand00001', drummer = 'recDrummer0000001'
const source = {
  bands: bandsList,
  bandRecords: [roster('jambi', [everyone, drummer]), roster('elite', [everyone, drummer]), roster('so-long-goodnight', [everyone]), roster('the-dick-beldings', [everyone])],
  shows: [show('2027-01-09', ['elite', 'jambi']), show('2027-03-20', ['so-long-goodnight'], 'Hold'), show('2027-05-01', ['jambi'], 'Inquiry'), show('2027-05-02', ['jambi'], 'Cancelled')],
  daysOff: [off(drummer, '2027-02-05', '2027-02-06'), off(everyone, '2027-06-20'), off(everyone, '2027-07-01', '2027-07-01', ['elite'])],
}
const facts = buildCalendarFacts(source)
const status = (date, slug = '') => dateStatus(facts, { date, slug, today: '2026-12-22' })

test('a confirmed show makes the date taken for that band and a maybe for the others', () => {
  assert.equal(status('2027-01-09', 'jambi'), 'taken')
  assert.equal(status('2027-01-09'), 'taken')
  assert.equal(status('2027-01-09', 'the-dick-beldings'), 'maybe')
})

test('holds are a maybe, while inquiries and canceled shows leave the date open', () => {
  assert.equal(status('2027-03-20', 'so-long-goodnight'), 'maybe')
  assert.equal(status('2027-03-20'), 'maybe')
  assert.equal(status('2027-05-01', 'jambi'), 'open')
  assert.equal(status('2027-05-02', 'jambi'), 'open')
})

test('days off count through the last day, only for bands that member plays in', () => {
  assert.equal(status('2027-02-06', 'jambi'), 'maybe')
  assert.equal(status('2027-02-07', 'jambi'), 'open')
  assert.equal(status('2027-02-06', 'the-dick-beldings'), 'open')
  assert.equal(status('2027-02-06'), 'open', 'another band is still free')
  assert.equal(status('2027-06-20'), 'maybe', 'nobody is free')
  assert.equal(status('2027-07-01', 'elite'), 'maybe')
  assert.equal(status('2027-07-01', 'jambi'), 'open')
})

test('bad dates and unknown bands get no answer', () => {
  assert.equal(status('2026-12-21'), 'past')
  assert.equal(status('2027-02-30'), null)
  assert.equal(status('soon'), null)
  assert.equal(status('2027-01-09', 'limewyre'), null)
  assert.throws(() => busyShowFormula("2027-01-01'"))
  assert.throws(() => dayOffFormula('today'))
})

test('the lookup asks for dates only, and any failure means no answer', async () => {
  const asked = []
  const reply = { [TABLES.SHOWS]: source.shows, [TABLES.BLACKOUT_DATES]: source.daysOff, [TABLES.BANDS]: source.bandRecords }
  const fetchImpl = async (url) => {
    asked.push(url)
    return Response.json({ records: reply[url.pathname.split('/').at(-1)] })
  }
  const result = await loadCalendarFacts('2026-12-22', { fetchImpl, token: 'test' })
  assert.equal(dateStatus(result.facts, { date: '2027-01-09', slug: 'elite', today: '2026-12-22' }), 'taken')
  assert.doesNotMatch(JSON.stringify(result), /Secret|rec[A-Za-z0-9]{14}/)
  const fields = asked.flatMap((url) => url.searchParams.getAll('fields[]'))
  assert.deepEqual(new Set(fields), new Set([...Object.values(F.show), ...Object.values(F.dayOff), ...Object.values(F.band)]))
  assert.deepEqual(await loadCalendarFacts('2026-12-22', { fetchImpl: async () => new Response('', { status: 429 }), token: 'test' }), { ok: false })
  assert.deepEqual(await loadCalendarFacts('2026-12-22', { fetchImpl, token: '' }), { ok: false })
})
