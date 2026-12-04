// Stable musician photo URLs.
//
// Airtable attachment links are signed and expire after about two hours, but
// musician pages are cached for longer than that between visits. A cached page
// could therefore point at a dead photo for the first visitor after a quiet
// spell (and for Google and link previews).
//
// Pages now point at /api/member-photo/{record}/{attachment}/{size}. That
// address never changes for a given photo. The route asks Airtable for a fresh
// signed link, streams the image, and lets the CDN keep it. A replaced photo
// gets a new Airtable attachment ID, so it gets a new address automatically.

import { AIRTABLE_BASE, TABLES } from './airtable.js'

const RECORD = /^rec[A-Za-z0-9]{14}$/
const ATTACHMENT = /^att[A-Za-z0-9]{14}$/
export const PHOTO_SIZES = Object.freeze(['full', 'large'])
const PHOTO_FIELDS = [
  'Profile Photos', 'Profile Photo', 'profile photos', 'profile photo',
  'Website Photos', 'Website Photo', 'website photos', 'website photo',
]
// SVG is excluded on purpose: it can carry script and this is served from our own origin.
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'])
const MAX_BYTES = 25 * 1024 * 1024
const TIMEOUT_MS = 8000
const CACHE_HIT = 'public, max-age=86400, s-maxage=31536000, immutable'
const CACHE_MISS = 'no-store'

export function memberPhotoPath(recordId, attachmentId, size) {
  if (!RECORD.test(recordId || '') || !ATTACHMENT.test(attachmentId || '') || !PHOTO_SIZES.includes(size)) return null
  return `/api/member-photo/${recordId}/${attachmentId}/${size}`
}

// Shape one Airtable attachment for the pages. Falls back to the raw signed
// link only if Airtable ever returns an attachment without a usable ID.
export function stablePhoto(recordId, attachment) {
  const full = memberPhotoPath(recordId, attachment?.id, 'full')
  const hasLarge = Boolean(attachment?.thumbnails?.large?.url)
  const width = attachment?.thumbnails?.large?.width || attachment?.width
  const height = attachment?.thumbnails?.large?.height || attachment?.height
  if (!full) {
    const url = attachment?.url
    return url ? { url, thumb: attachment?.thumbnails?.large?.url || url, width, height } : null
  }
  return {
    url: full,
    thumb: hasLarge ? memberPhotoPath(recordId, attachment.id, 'large') : full,
    width,
    height,
    ref: { recordId, attachmentId: attachment.id },
  }
}

export function approvedPhotoSource(value) {
  try {
    const url = new URL(value)
    return url.protocol === 'https:' && !url.username && !url.password &&
      (url.hostname.endsWith('.airtableusercontent.com') || url.hostname === 'dl.airtable.com')
  } catch {
    return false
  }
}

export function attachmentSource(fields, attachmentId, size) {
  for (const name of PHOTO_FIELDS) {
    const list = fields?.[name]
    if (!Array.isArray(list)) continue
    const match = list.find((item) => item?.id === attachmentId)
    if (!match) continue
    const url = size === 'large' ? match.thumbnails?.large?.url || match.url : match.url
    return typeof url === 'string' ? url : null
  }
  return null
}

// Ask Airtable for a fresh signed link to one photo of an active member.
export async function resolveMemberPhoto(
  { recordId, attachmentId, size },
  { fetchImpl = fetch, token = process.env.AIRTABLE_API_TOKEN || process.env.AIRTABLE_PERSONAL_ACCESS_TOKEN } = {},
) {
  if (!memberPhotoPath(recordId, attachmentId, size) || !token) return null
  try {
    const response = await fetchImpl(
      `https://api.airtable.com/v0/${AIRTABLE_BASE}/${TABLES.MEMBERS}/${recordId}`,
      { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store', signal: AbortSignal.timeout(TIMEOUT_MS) },
    )
    if (!response.ok) return null
    const record = await response.json()
    if (record?.id !== recordId || record.fields?.Active !== true) return null
    const source = attachmentSource(record.fields, attachmentId, size)
    return approvedPhotoSource(source) ? source : null
  } catch {
    return null
  }
}

const miss = (status) => new Response(null, { status, headers: { 'Cache-Control': CACHE_MISS } })

export async function memberPhotoResponse(params, options = {}) {
  const { record: recordId, attachment: attachmentId, size } = params || {}
  const fetchImpl = options.fetchImpl || fetch
  const source = await resolveMemberPhoto({ recordId, attachmentId, size }, { ...options, fetchImpl })
  if (!source) return miss(404)
  let upstream
  try {
    upstream = await fetchImpl(source, { cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(TIMEOUT_MS) })
  } catch {
    return miss(502)
  }
  const type = (upstream.headers.get('content-type') || '').split(';')[0].trim().toLowerCase()
  const length = Number(upstream.headers.get('content-length'))
  if (!upstream.ok || !upstream.body || !IMAGE_TYPES.has(type) || length > MAX_BYTES) {
    await upstream.body?.cancel()
    return miss(502)
  }
  const headers = { 'Content-Type': type, 'Cache-Control': CACHE_HIT, 'X-Content-Type-Options': 'nosniff' }
  if (Number.isFinite(length) && length > 0) headers['Content-Length'] = String(length)
  return new Response(upstream.body, { status: 200, headers })
}
