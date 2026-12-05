import { BlobPreconditionFailedError } from '@vercel/blob'
import { createHash } from 'node:crypto'
import { BOOKING_EMAIL } from './public/booking.mjs'

// Emails Evan when the live site breaks, through the same Resend sender the
// booking form uses. A shared ledger keeps it quiet: one email per problem
// every six hours, and at most five a day, so booking (50) + fan uploads (40)
// + alerts (5) stay under Resend's 100-a-day allowance. Nothing about the
// visitor (IP, headers, query string, form contents) is ever included.
export const ALERT_DAILY_CAP = 5
export const ALERT_REPEAT_MS = 6 * 60 * 60 * 1000
const DAY_MS = 24 * 60 * 60 * 1000
const LEDGER = 'site-alerts/v1.json'
const FROM = /^Echo Play Live website <bookings@notify\.echoplay\.live>$/

const clip = (value, max) => {
  const text = String(value ?? '').replace(/\s+/g, ' ').trim()
  return text.length > max ? `${text.slice(0, max - 1)}…` : text
}
const escapeHtml = value =>
  String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

// Only the path is kept: a query string or fragment can carry personal details.
export function cleanPath(value) {
  let path = String(value || '/')
  try {
    path = new URL(path, 'https://echoplay.live').pathname
  } catch {
    path = path.split(/[?#]/)[0]
  }
  return clip(path || '/', 160)
}

export function alertDetails(kind, { error, path, routePath, routeType, status } = {}) {
  const name = clip(error?.name || (kind === 'booking' ? 'BookingFormFailure' : 'Error'), 60)
  return {
    kind,
    path: cleanPath(path),
    route: clip(routePath || '', 120),
    routeType: clip(routeType || '', 20),
    status: Number.isInteger(status) ? status : undefined,
    name,
    message: clip(error?.message || '', 300),
    digest: clip(typeof error?.digest === 'string' ? error.digest : '', 40),
  }
}

// The same problem on many pages (e.g. Airtable down) shares a route + error
// name, so it sends one email rather than one per page.
export function alertKey(details) {
  const raw = [details.kind, details.route || details.path, details.name, details.status ?? ''].join('|')
  return createHash('sha256').update(raw).digest('hex').slice(0, 24)
}

export function planAlert(entries, key, now) {
  if (!Array.isArray(entries) || entries.some(row => !row || typeof row.key !== 'string' || !Number.isSafeInteger(row.at) || row.at > now + 60000))
    entries = []
  const active = entries.filter(row => row.at > now - DAY_MS)
  if (active.length >= ALERT_DAILY_CAP) return { send: false, reason: 'daily_cap', active }
  if (active.some(row => row.key === key && row.at > now - ALERT_REPEAT_MS)) return { send: false, reason: 'repeat', active }
  return { send: true, active: [...active, { key, at: now }] }
}

const central = at =>
  new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Chicago' }).format(new Date(at))

export function alertMessage(details, { at, commit } = {}) {
  const booking = details.kind === 'booking'
  const subject = booking
    ? 'Website alert · the booking form failed'
    : `Website alert · error on ${details.path}`
  const facts = [
    `When: ${central(at)} Central`,
    `Page: ${details.path}`,
    details.route && details.route !== details.path ? `Route: ${details.route}` : '',
    details.status ? `Status: ${details.status}` : '',
    `Error: ${details.name}${details.message ? `: ${details.message}` : ''}`,
    details.digest ? `Digest: ${details.digest}` : '',
    commit ? `Version: ${String(commit).slice(0, 7)}` : '',
  ].filter(Boolean)
  const lines = [
    booking
      ? 'A booker tried to send an inquiry and neither the email nor the Airtable save went through. They were shown your email address so they can reach you directly.'
      : 'A page on echoplay.live failed for a visitor.',
    '',
    ...facts,
    '',
    "You'll get at most one email per problem every 6 hours, and at most 5 a day. Vercel's runtime logs have the full details.",
  ]
  const html = `<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#111">${lines
    .map(line => (line ? `<p style="margin:0 0 6px">${escapeHtml(line)}</p>` : '<br>'))
    .join('')}</div>`
  return { subject, text: lines.join('\n'), html }
}

async function reserve(key, now, read, write) {
  for (let attempt = 0; attempt < 4; attempt++) {
    const row = await read(LEDGER, { maxBytes: 20000 })
    const plan = planAlert(row?.data?.sent, key, now)
    if (!plan.send) return plan.reason
    try {
      await write(LEDGER, { sent: plan.active }, row?.etag)
      return 'reserved'
    } catch (error) {
      if (!(error instanceof BlobPreconditionFailedError) && !/already exists/i.test(error?.message || '')) throw error
    }
  }
  return 'busy'
}

// Never throws: an alert must not turn one failure into two.
export async function sendSiteAlert(details, {
  env = process.env,
  read,
  write,
  fetchImpl = fetch,
  now = Date.now(),
  log = event => console.info('[site-alert]', event),
} = {}) {
  try {
    if (env.VERCEL_ENV !== 'production') return 'not_production'
    if (!env.RESEND_API_KEY || !FROM.test(env.BOOKING_EMAIL_FROM || '')) return 'unconfigured'
    if (!read || !write) {
      const journal = await import('./uploads/journal.mjs')
      read ??= journal.readJournal
      write ??= journal.writeJournal
    }
    const key = alertKey(details)
    const reserved = await reserve(key, now, read, write)
    if (reserved !== 'reserved') {
      log({ event: reserved })
      return reserved
    }
    const message = alertMessage(details, { at: now, commit: env.VERCEL_GIT_COMMIT_SHA })
    const response = await fetchImpl('https://api.resend.com/emails', {
      method: 'POST',
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
        'Idempotency-Key': `site-alert/${key}/${Math.floor(now / ALERT_REPEAT_MS)}`,
      },
      body: JSON.stringify({
        from: env.BOOKING_EMAIL_FROM,
        to: [BOOKING_EMAIL],
        subject: message.subject,
        text: message.text,
        html: message.html,
        tags: [{ name: 'source', value: 'website-alert' }],
      }),
    })
    log({ event: response.ok ? 'sent' : 'provider_rejected' })
    return response.ok ? 'sent' : 'provider_rejected'
  } catch {
    log({ event: 'failed' })
    return 'failed'
  }
}
