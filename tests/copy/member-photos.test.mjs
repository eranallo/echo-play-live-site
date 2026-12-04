import test from 'node:test'
import assert from 'node:assert/strict'
import { memberPhotoPath, stablePhoto, memberPhotoResponse, approvedPhotoSource } from '../../lib/member-photos.mjs'

const REC = 'recAAAAAAAAAAAAAA'
const ATT = 'attBBBBBBBBBBBBBB'
const attachment = {
  id: ATT,
  url: 'https://v5.airtableusercontent.com/full-signed',
  thumbnails: { large: { url: 'https://v5.airtableusercontent.com/large-signed', width: 512, height: 640 } },
}
const record = (fields) => new Response(JSON.stringify({ id: REC, fields }), { headers: { 'content-type': 'application/json' } })

test('musician photos get stable site addresses instead of expiring Airtable links', () => {
  const photo = stablePhoto(REC, attachment)
  assert.equal(photo.url, `/api/member-photo/${REC}/${ATT}/full`)
  assert.equal(photo.thumb, `/api/member-photo/${REC}/${ATT}/large`)
  assert.equal(photo.width, 512)
  assert.deepEqual(photo.ref, { recordId: REC, attachmentId: ATT })
  assert.doesNotMatch(JSON.stringify({ url: photo.url, thumb: photo.thumb }), /airtableusercontent/)
})

test('photo addresses reject anything but Airtable record and attachment IDs', () => {
  assert.equal(memberPhotoPath('../etc', ATT, 'full'), null)
  assert.equal(memberPhotoPath(REC, 'att/../x', 'full'), null)
  assert.equal(memberPhotoPath(REC, ATT, 'huge'), null)
  assert.equal(approvedPhotoSource('https://example.com/x.jpg'), false)
  assert.equal(approvedPhotoSource('http://v5.airtableusercontent.com/x'), false)
})

test('the photo route streams a fresh Airtable link with long CDN caching', async () => {
  const calls = []
  const fetchImpl = async (url) => {
    calls.push(String(url))
    if (String(url).startsWith('https://api.airtable.com/')) return record({ Active: true, 'Profile Photos': [attachment] })
    return new Response(new Uint8Array([255, 216, 255]), { headers: { 'content-type': 'image/jpeg', 'content-length': '3' } })
  }
  const response = await memberPhotoResponse({ record: REC, attachment: ATT, size: 'large' }, { fetchImpl, token: 'test' })
  assert.equal(response.status, 200)
  assert.equal(response.headers.get('content-type'), 'image/jpeg')
  assert.match(response.headers.get('cache-control'), /s-maxage=31536000/)
  assert.equal(calls[0], `https://api.airtable.com/v0/appYUOoJgvRyZ7fLB/tbliQzVzmfMfcNpjI/${REC}`)
  assert.equal(calls[1], 'https://v5.airtableusercontent.com/large-signed')
})

test('the photo route refuses inactive members, unknown photos, unsafe files and bad IDs, without caching', async () => {
  const image = (type) => async (url) => String(url).startsWith('https://api.airtable.com/')
    ? record({ Active: true, 'Website Photos': [attachment] })
    : new Response('x', { headers: { 'content-type': type } })
  const cases = [
    [{ record: REC, attachment: ATT, size: 'full' }, async () => record({ Active: false, 'Profile Photos': [attachment] }), 404],
    [{ record: REC, attachment: 'attCCCCCCCCCCCCCC', size: 'full' }, image('image/jpeg'), 404],
    [{ record: REC, attachment: ATT, size: 'full' }, image('image/svg+xml'), 502],
    [{ record: REC, attachment: ATT, size: 'full' }, image('text/html'), 502],
    [{ record: 'bad', attachment: ATT, size: 'full' }, async () => { throw new Error('must not fetch') }, 404],
  ]
  for (const [params, fetchImpl, status] of cases) {
    const response = await memberPhotoResponse(params, { fetchImpl, token: 'test' })
    assert.equal(response.status, status)
    assert.equal(response.headers.get('cache-control'), 'no-store')
  }
})
