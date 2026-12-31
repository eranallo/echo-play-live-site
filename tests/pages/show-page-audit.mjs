// Opens the pages that depend on shows, using made-up shows. The unit tests
// can't open a page, so a mistake in one could otherwise reach the site.
// Needs a finished build: npm run build && npm run check:pages
//
// It runs three copies of the site with the clock set to one sample night
// (March 5, 2027): with the band on stage, past midnight, and at 6:05 the next
// morning, when the show page turns into the thank-you page.
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { rm } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const firstPort = Number(process.env.EPL_PAGES_PORT || 3109)
const root = fileURLToPath(new URL('../..', import.meta.url))
const sample = new URL('./sample-airtable.mjs', import.meta.url).href
const servers = []

async function site(index, now) {
  const port = String(firstPort + index)
  const base = `http://127.0.0.1:${port}`
  const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', port], {
    cwd: root,
    // The upload switch only makes the buttons show. Nothing is ever sent.
    env: { ...process.env, AIRTABLE_API_TOKEN: 'sample-only', FAN_UPLOADS_ENABLED: 'true', FAN_UPLOAD_READ_WRITE_TOKEN: 'sample-only', EPL_SAMPLE_NOW: now, NODE_OPTIONS: `--import ${sample}` },
    stdio: ['ignore', 'ignore', 'pipe'],
  })
  const self = { base, errors: '' }
  servers.push(server)
  server.stderr.on('data', (chunk) => { self.errors += chunk })
  let up = false
  for (let i = 0; i < 60 && !up; i += 1) {
    up = await fetch(`${base}/merch`).then((response) => response.ok, () => false)
    if (!up) await new Promise((resolve) => setTimeout(resolve, 500))
  }
  assert.ok(up, `the local server on ${port} did not start`)
  self.open = async (path, status = 200) => {
    const response = await fetch(base + path)
    assert.equal(response.status, status, path)
    const text = await response.text()
    assert.doesNotMatch(text, /One more try/, `${path} shows the error page`)
    return text
  }
  self.shows = async () => (await (await fetch(`${base}/api/shows`)).json()).shows
  return self
}

const NIGHT = '/shows/elite-jambi-sample-hall-mar-5-2027'

async function checkDuring({ open, shows }, when) {
  assert.equal((await shows()).filter((show) => show.date === '2027-03-05').length, 2, `${when}: the night is still listed`)
  const page = await open(NIGHT)
  assert.ok(page.includes('Playing today') && page.includes('Buy Tickets'), `${when}: still the show page`)
  assert.ok(!page.includes('Thank you, Dallas.'), when)
  assert.ok((await open('/jambi')).includes('/upload?band=jambi&amp;date=2027-03-05'), `${when}: the QR page sends photos to tonight`)
  assert.match(await open(`${NIGHT}/calendar`), /DTEND:20270306T053000Z/, `${when}: the calendar entry ends with the last band`)
  console.log(`PASS ${when}`)
}

async function checkMorning({ base, open, shows: list }) {
  const shows = await list()
  assert.equal(shows.length, 3, 'played shows leave the list')
  const after = await open(NIGHT)
  for (const text of ['Thank you, Dallas.', 'Elite + Jambi at Sample Hall', 'Thanks for spending your Friday with us.', 'The Guest Band for sharing the bill', 'href="https://www.instagram.com/reel/Sample123/"', '/upload?band=elite&amp;date=2027-03-05', '/upload?band=jambi&amp;date=2027-03-05', 'Our next shows.', 'noindex']) assert.ok(after.replaceAll('<!-- -->', '').includes(text), text)
  for (const text of ['tickets.invalid/night', 'application/ld+json">{"@context":"https://schema.org","@type":"Event"', 'Playing today']) assert.ok(!after.includes(text), `the thank-you page has: ${text}`)
  // Shared before a lineup change: the old address still arrives.
  assert.ok((await open('/shows/jambi-old-room-mar-5-2027')).includes('Thank you, Dallas.'))
  await open(`${NIGHT}/calendar`, 404)
  await open('/shows/so-long-goodnight-sample-hall-mar-5-2027', 404)
  const image = await fetch(`${base}${NIGHT}/opengraph-image`)
  assert.equal(image.headers.get('content-type'), 'image/png')
  for (const path of ['/jambi', '/elite', '/hub']) assert.ok((await open(path)).includes(NIGHT), `${path} leads back to the night`)
  assert.ok(!(await open('/so-long-goodnight')).includes('mar-5-2027'))
  for (const path of ['/sitemap.xml', '/calendar/echo-play-live.ics', '/shows', '/']) assert.ok(!(await open(path)).includes('mar-5-2027'), `${path} only has upcoming shows`)
  await open('/upload?band=jambi&date=2027-03-05')
  console.log('PASS the morning after')

  const [withWriteUp, plain, canceled] = shows
  for (const show of shows) {
    const page = await open(`/shows/${show.slug}`)
    assert.ok(page.includes('application/ld+json'), `${show.slug} rendered`)
    assert.ok(page.includes('Sample Hall'), show.slug)
    console.log(`PASS /shows/${show.slug}`)
  }
  const page = await open(`/shows/${withWriteUp.slug}`)
  for (const text of ['With The Guest Band', 'A sample intro paragraph.', 'A sample guest paragraph.', 'A sample Elite paragraph.']) assert.ok(page.includes(text), text)
  assert.ok(!page.includes('tickets.invalid/hidden'), 'the details list stays off the page')
  assert.ok(!(await open(`/shows/${plain.slug}`)).includes('What to expect.'))
  assert.ok(!(await open(`/shows/${canceled.slug}`)).includes('What to expect.'), 'a canceled show has no pitch')
  await open('/shows/not-a-show', 404)
  for (const path of ['/', '/shows', '/bands/elite', '/elite', '/merch']) {
    await open(path)
    console.log(`PASS ${path}`)
  }

  const calendar = await open('/calendar/elite.ics')
  assert.equal(calendar.match(/BEGIN:VEVENT/g).length, 1)
  assert.equal((await open('/calendar/echo-play-live.ics')).match(/BEGIN:VEVENT/g).length, 3)
  await open('/calendar/limewyre.ics', 404)
  console.log('PASS calendars hold only published shows')

  const check = await (await fetch(`${base}/api/availability?date=${withWriteUp.date}&band=elite`)).json()
  assert.deepEqual(check, { status: 'taken' })
  console.log('PASS date check answers with one word')
}

// Saved lookups from an earlier local run would answer instead of the sample.
await rm(join(root, '.next/cache/fetch-cache'), { recursive: true, force: true })
try {
  const sites = await Promise.all([
    site(0, '2027-03-06T04:30:00Z'), // 10:30 PM
    site(1, '2027-03-06T06:30:00Z'), // 12:30 AM
    site(2, '2027-03-06T12:05:00Z'), // 6:05 AM
  ])
  await Promise.all([checkDuring(sites[0], 'during the show'), checkDuring(sites[1], 'after midnight, band still on'), checkMorning(sites[2])])
  for (const { errors } of sites) assert.doesNotMatch(errors, /⨯|ReferenceError|TypeError/, errors)
} finally {
  for (const server of servers) server.kill()
}
