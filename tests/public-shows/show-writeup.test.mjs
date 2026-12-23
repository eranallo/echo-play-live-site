import test from 'node:test'
import assert from 'node:assert/strict'
import { fullLineup, parseWriteUp } from '../../lib/public/show-writeup.mjs'
import { buildPublicShows, prepareShowRows, publicShowToEventJsonLd, SHOW_FIELD_IDS as F } from '../../lib/public/shows-contract.mjs'
import { otherActsText } from '../../lib/public/show-presentation.mjs'

const writeUp = `Saturday, January 30th. Elite live at Trees in Dallas, TX.

Three bands on one night.
It starts early.

🤘 THE LINEUP 🤘

🔥 The English Channels (The Cure tribute)
Your headliners.

🔥 Elite - Deftones tribute
We play both sides of this music.

🔥 Third Band

📅 EVENT DETAILS 📅
• Date: Saturday, January 30th
• Tickets: https://tickets.invalid/x

See you there.`

const bandId = 'recAAAAAAAAAAAAAA'
const secondId = 'recBBBBBBBBBBBBBB'
const venueId = 'recVVVVVVVVVVVVVV'
const row = (id, band, extra = {}) => ({
  id,
  fields: {
    [F.publish]: true, [F.date]: '2027-01-30', [F.bands]: [band], [F.venue]: [venueId],
    [F.status]: 'Confirmed', [F.calendarEventId]: 'same-night', ...extra,
  },
})
function build(records) {
  return buildPublicShows({
    rows: prepareShowRows(records, '2027-01-01').rows,
    bandNamesById: new Map([[bandId, 'Elite'], [secondId, 'Jambi']]),
    venueNamesById: new Map([[venueId, 'Trees']]),
    approvedBands: [{ airtableId: bandId, name: 'Elite', slug: 'elite' }, { airtableId: secondId, name: 'Jambi', slug: 'jambi' }],
  }).shows
}

test('a write-up splits into paragraphs and acts, without the date line or details', () => {
  const { about, acts } = parseWriteUp(writeUp)
  assert.deepEqual(about, ['Three bands on one night. It starts early.'])
  assert.deepEqual(acts, [
    { name: 'The English Channels', note: 'The Cure tribute', text: 'Your headliners.' },
    { name: 'Elite', note: 'Deftones tribute', text: 'We play both sides of this music.' },
    { name: 'Third Band' },
  ])
  assert.doesNotMatch(JSON.stringify({ about, acts }), /tickets\.invalid|See you there/)
})

test('plain text without the usual headings still reads as a write-up', () => {
  assert.deepEqual(parseWriteUp('Come see us.\r\n\r\nIt will be fun.'), { about: ['Come see us.', 'It will be fun.'], acts: [] })
  for (const empty of [undefined, null, '', '   ', 42]) assert.deepEqual(parseWriteUp(empty), { about: [], acts: [] })
})

test('the bill keeps the write-up order and never loses one of our own bands', () => {
  const ours = [{ name: 'Elite', slug: 'elite' }, { name: 'The Dick Beldings', slug: 'the-dick-beldings' }]
  const lineup = fullLineup([{ name: 'The English Channels' }, { name: 'dick beldings', text: 'Hi.' }, { name: 'The English Channels' }], ours)
  assert.deepEqual(lineup, [
    { name: 'The English Channels' },
    { name: 'The Dick Beldings', text: 'Hi.', slug: 'the-dick-beldings' },
    { name: 'Elite', slug: 'elite' },
  ])
  assert.equal(fullLineup([], ours), null)
})

test('a published show carries its write-up, and Google sees the whole bill', () => {
  const [show] = build([row('rec00000000000001', bandId, { [F.writeUp]: writeUp })])
  assert.equal(otherActsText(show), 'With The English Channels and Third Band')
  const event = publicShowToEventJsonLd(show)
  assert.deepEqual(event.performer.map((act) => act.name), ['The English Channels', 'Elite', 'Third Band'])
  assert.equal(event.description, 'Three bands on one night. It starts early.')
  assert.deepEqual(show.bands.map((band) => band.slug), ['elite'], 'filters and links still use only our bands')
})

test('a missing or mismatched write-up never hides the show', () => {
  const [plain] = build([row('rec00000000000001', bandId)])
  assert.equal('about' in plain || 'lineup' in plain, false)
  assert.equal(otherActsText(plain), '')
  const same = build([row('rec00000000000001', bandId, { [F.writeUp]: writeUp }), row('rec00000000000002', secondId)])
  assert.equal(same.length, 1)
  assert.equal(same[0].lineup.at(-1).name, 'Jambi', 'the band the write-up missed is still listed')
  const different = build([row('rec00000000000001', bandId, { [F.writeUp]: writeUp }), row('rec00000000000002', secondId, { [F.writeUp]: 'Something else.' })])
  assert.equal(different.length, 1)
  assert.equal('about' in different[0], false)
})
