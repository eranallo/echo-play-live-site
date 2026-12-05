import test from 'node:test'
import assert from 'node:assert/strict'
import { BlobPreconditionFailedError } from '@vercel/blob'
import { ALERT_DAILY_CAP, ALERT_REPEAT_MS, alertDetails, alertKey, alertMessage, cleanPath, planAlert, sendSiteAlert } from '../../lib/site-alerts.mjs'

const now = Date.parse('2026-12-05T18:00:00Z')
const env = { VERCEL_ENV: 'production', RESEND_API_KEY: 'fixture-key', BOOKING_EMAIL_FROM: 'Echo Play Live website <bookings@notify.echoplay.live>', VERCEL_GIT_COMMIT_SHA: 'abcdef1234567890' }
function memoryJournal(initial = null) {
  let row = initial ? { data: initial, etag: '"1"' } : null
  return {
    read: async () => row && { data: structuredClone(row.data), etag: row.etag },
    write: async (_path, data, etag) => {
      if ((row?.etag || undefined) !== (etag || undefined)) throw new BlobPreconditionFailedError()
      row = { data: structuredClone(data), etag: `"${Number(row?.etag?.replace(/"/g, '') || 0) + 1}"` }
    },
    get data() { return row?.data },
  }
}
const resend = () => {
  const calls = []
  return { calls, fetchImpl: async (url, init) => { calls.push({ url, init, body: JSON.parse(init.body) }); return { ok: true } } }
}
const quiet = () => {}

test('alerts keep only the path, never the query string or visitor details', () => {
  assert.equal(cleanPath('/shows/show_abc?email=a@b.com#x'), '/shows/show_abc')
  assert.equal(cleanPath(''), '/')
  const details = alertDetails('page', { error: Object.assign(new Error('Airtable timed out\n  at stack'), { digest: '12345' }), path: '/shows?ref=qr', routePath: '/shows', routeType: 'render' })
  assert.equal(details.path, '/shows')
  assert.equal(details.message, 'Airtable timed out at stack')
  const message = alertMessage(details, { at: now, commit: env.VERCEL_GIT_COMMIT_SHA })
  assert.match(message.subject, /error on \/shows$/)
  assert.match(message.text, /Version: abcdef1/)
  assert.match(message.text, /Digest: 12345/)
  assert.doesNotMatch(message.text, /ref=qr/)
})

test('alert email escapes error text', () => {
  const message = alertMessage(alertDetails('page', { error: new Error('<script>x</script>'), path: '/' }), { at: now })
  assert.doesNotMatch(message.html, /<script>/)
  assert.match(message.html, /&lt;script&gt;/)
})

test('one email per problem every six hours, five a day at most', () => {
  const key = 'a'
  assert.equal(planAlert([], key, now).send, true)
  assert.equal(planAlert([{ key, at: now - 1000 }], key, now).reason, 'repeat')
  assert.equal(planAlert([{ key, at: now - ALERT_REPEAT_MS - 1 }], key, now).send, true)
  const full = Array.from({ length: ALERT_DAILY_CAP }, (_, i) => ({ key: `k${i}`, at: now - 1000 }))
  assert.equal(planAlert(full, 'new', now).reason, 'daily_cap')
  assert.equal(planAlert(full.map(row => ({ ...row, at: now - 86400001 })), 'new', now).send, true)
  assert.equal(planAlert('garbage', key, now).send, true)
})

test('the same failure on different pages of one route shares a key', () => {
  const a = alertDetails('page', { error: new Error('x'), path: '/shows/show_1', routePath: '/shows/[id]' })
  const b = alertDetails('page', { error: new Error('y'), path: '/shows/show_2', routePath: '/shows/[id]' })
  assert.equal(alertKey(a), alertKey(b))
  assert.notEqual(alertKey(a), alertKey(alertDetails('page', { error: new TypeError('x'), routePath: '/shows/[id]' })))
})

test('sends from the booking sender to Evan, then stays quiet on repeats', async () => {
  const journal = memoryJournal()
  const mail = resend()
  const details = alertDetails('page', { error: new Error('boom'), path: '/', routePath: '/' })
  assert.equal(await sendSiteAlert(details, { env, ...journal, fetchImpl: mail.fetchImpl, now, log: quiet }), 'sent')
  assert.equal(await sendSiteAlert(details, { env, ...journal, fetchImpl: mail.fetchImpl, now: now + 60000, log: quiet }), 'repeat')
  assert.equal(mail.calls.length, 1)
  const { body, init } = mail.calls[0]
  assert.deepEqual(body.to, ['eranallo@echoplay.live'])
  assert.equal(body.from, env.BOOKING_EMAIL_FROM)
  assert.equal(body.reply_to, undefined)
  assert.match(init.headers['Idempotency-Key'], /^site-alert\/[a-f0-9]{24}\/\d+$/)
})

test('previews, missing settings and failures never send or throw', async () => {
  const mail = resend()
  const details = alertDetails('booking', { path: '/api/inquiry', status: 502 })
  assert.equal(await sendSiteAlert(details, { env: { ...env, VERCEL_ENV: 'preview' }, fetchImpl: mail.fetchImpl, log: quiet }), 'not_production')
  assert.equal(await sendSiteAlert(details, { env: { ...env, BOOKING_EMAIL_FROM: 'someone@else.com' }, fetchImpl: mail.fetchImpl, log: quiet }), 'unconfigured')
  assert.equal(mail.calls.length, 0)
  const broken = { read: async () => { throw new Error('blob down') }, write: async () => {} }
  assert.equal(await sendSiteAlert(details, { env, ...broken, fetchImpl: mail.fetchImpl, now, log: quiet }), 'failed')
  const rejected = await sendSiteAlert(details, { env, ...memoryJournal(), fetchImpl: async () => ({ ok: false }), now, log: quiet })
  assert.equal(rejected, 'provider_rejected')
})

test('booking form failures read clearly', () => {
  const message = alertMessage(alertDetails('booking', { path: '/api/inquiry', status: 502 }), { at: now })
  assert.equal(message.subject, 'Website alert · the booking form failed')
  assert.match(message.text, /email address so they can reach you directly/)
  assert.match(message.text, /Status: 502/)
})

test('instances racing for the last alert slot cannot exceed the cap', async () => {
  const journal = memoryJournal({ sent: Array.from({ length: ALERT_DAILY_CAP - 1 }, (_, i) => ({ key: `k${i}`, at: now - 1000 })) })
  const mail = resend()
  const results = await Promise.all(['x', 'y', 'z'].map(name =>
    sendSiteAlert(alertDetails('page', { error: Object.assign(new Error(name), { name }), routePath: `/${name}` }), { env, ...journal, fetchImpl: mail.fetchImpl, now, log: quiet })))
  assert.equal(results.filter(r => r === 'sent').length, 1)
  assert.equal(journal.data.sent.length, ALERT_DAILY_CAP)
})
