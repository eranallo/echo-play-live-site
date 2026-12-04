import test from 'node:test'
import assert from 'node:assert/strict'
import { createSharedCache } from '../../lib/public/shared-cache.mjs'

function clock(start = 0) {
  let t = start
  return { now: () => t, advance: (ms) => { t += ms } }
}

test('a crowd of simultaneous visitors shares one show-list lookup', async () => {
  let calls = 0
  let release
  const gate = new Promise((resolve) => { release = resolve })
  const get = createSharedCache({ load: async () => { calls++; await gate; return { ok: true, shows: [1] } }, freshMs: 60_000, staleMs: 3_600_000 })
  const visits = Array.from({ length: 200 }, () => get('2026-12-05'))
  release()
  const results = await Promise.all(visits)
  assert.equal(calls, 1)
  assert.ok(results.every((r) => r.ok && r.shows[0] === 1))
})

test('the list is reused for a minute, then refreshed', async () => {
  const time = clock()
  let calls = 0
  const get = createSharedCache({ load: async () => ({ ok: true, shows: [++calls] }), freshMs: 60_000, staleMs: 3_600_000, now: time.now })
  assert.equal((await get('d')).shows[0], 1)
  time.advance(59_000)
  assert.equal((await get('d')).shows[0], 1)
  time.advance(2_000)
  assert.equal((await get('d')).shows[0], 2)
})

test('when Airtable refuses during a rush, visitors keep seeing the last good calendar', async () => {
  const time = clock()
  let fail = false
  const get = createSharedCache({ load: async () => (fail ? { ok: false, shows: [] } : { ok: true, shows: ['good'] }), freshMs: 60_000, staleMs: 3_600_000, now: time.now })
  await get('d')
  fail = true
  time.advance(120_000)
  assert.deepEqual(await get('d'), { ok: true, shows: ['good'] })
  const throwing = createSharedCache({ load: async () => { if (fail) throw new Error('down'); return { ok: true, shows: ['ok'] } }, freshMs: 1, staleMs: 10_000, now: time.now })
  fail = false
  await throwing('d')
  fail = true
  time.advance(5)
  assert.deepEqual(await throwing('d'), { ok: true, shows: ['ok'] })
})

test('the last good copy is not shown forever or across days', async () => {
  const time = clock()
  let fail = false
  const get = createSharedCache({ load: async () => (fail ? { ok: false, shows: [] } : { ok: true, shows: ['old'] }), freshMs: 60_000, staleMs: 3_600_000, now: time.now })
  await get('2026-12-04')
  fail = true
  assert.equal((await get('2026-12-05')).ok, false)
  time.advance(3_600_001)
  assert.equal((await get('2026-12-04')).ok, false)
})
