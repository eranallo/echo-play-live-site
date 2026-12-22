// Opens the pages that depend on shows, using made-up shows. The unit tests
// can't open a page, so a mistake in one could otherwise reach the site.
// Needs a finished build: npm run build && npm run check:pages
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { rm } from 'node:fs/promises'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const port = process.env.EPL_PAGES_PORT || '3109'
const base = `http://127.0.0.1:${port}`
const root = fileURLToPath(new URL('../..', import.meta.url))
const sample = new URL('./sample-airtable.mjs', import.meta.url).href
// Saved lookups from an earlier local run would answer instead of the sample.
await rm(join(root, '.next/cache/fetch-cache'), { recursive: true, force: true })
const server = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', port], {
  cwd: root,
  env: { ...process.env, AIRTABLE_API_TOKEN: 'sample-only', NODE_OPTIONS: `--import ${sample}` },
  stdio: ['ignore', 'ignore', 'pipe'],
})
let errors = ''
server.stderr.on('data', (chunk) => { errors += chunk })

async function open(path, status = 200) {
  const response = await fetch(base + path)
  assert.equal(response.status, status, path)
  const text = await response.text()
  assert.doesNotMatch(text, /One more try/, `${path} shows the error page`)
  return text
}

try {
  let up = false
  for (let i = 0; i < 60 && !up; i += 1) {
    up = await fetch(`${base}/merch`).then((response) => response.ok, () => false)
    if (!up) await new Promise((resolve) => setTimeout(resolve, 500))
  }
  assert.ok(up, 'the local server did not start')

  const { shows } = await (await fetch(`${base}/api/shows`)).json()
  assert.equal(shows.length, 3)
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
  assert.doesNotMatch(errors, /⨯|ReferenceError|TypeError/, errors)
} finally {
  server.kill()
}
