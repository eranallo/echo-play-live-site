// Automatic "Fan uploads" folders for newly published shows.
//
// Before: each show folder needed a person to create a "Fan uploads" folder,
// share it with the website's Drive account and register it in the private
// folder map (destinations.json). Shows without that setup never appeared in
// the upload picker, which is why the list stopped at Sep 26.
//
// Now the daily job looks at every show that is eligible for uploads but has
// no registered folder. When the website's Drive account can open that show's
// folder, it reuses the one "Fan uploads" folder inside it, or creates it, and
// registers it. A show folder the account cannot open is left alone and
// counted, so nothing changes until the owner chooses to share it.
import { BlobPreconditionFailedError } from '@vercel/blob'
import { loadUploadShows } from './source.mjs'
import { driveJson, driveRequest, fileMetadata } from './google.mjs'
import { readJournal, writeJournal } from './journal.mjs'

const FOLDER = 'application/vnd.google-apps.folder'
const ID = /^[-\w]{10,100}$/
const ROUTES = 'destinations.json'
const MAX_PER_RUN = 25

export async function fanFolderChildren(showFolder) {
  if (!ID.test(showFolder || '')) throw new Error('drive_folder_invalid')
  const params = new URLSearchParams({
    q: `'${showFolder}' in parents and name = 'Fan uploads' and mimeType = '${FOLDER}' and trashed = false`,
    fields: 'files(id,parents,capabilities(canAddChildren))', pageSize: '10',
    supportsAllDrives: 'true', includeItemsFromAllDrives: 'true',
  })
  const result = await driveJson(`/files?${params}`)
  if (!Array.isArray(result.files)) throw new Error('drive_folders_invalid')
  return result.files
}

export async function createFanFolder(showFolder) {
  if (!ID.test(showFolder || '')) throw new Error('drive_folder_invalid')
  const response = await driveRequest('/files?supportsAllDrives=true&fields=id', {
    method: 'POST',
    body: JSON.stringify({ name: 'Fan uploads', mimeType: FOLDER, parents: [showFolder], description: 'Fan photos and videos sent from echoplay.live. Created automatically by the website.' }),
  })
  if (!response.ok) throw new Error(`drive_folder_${response.status}`)
  return (await response.json()).id
}

async function findOrCreate(showFolder, { metadata, listChildren, createFolder }) {
  const parent = await metadata(showFolder)
  if (!parent || parent.trashed || parent.mimeType !== FOLDER || parent.capabilities?.canAddChildren !== true) return { reason: 'not_shared' }
  const children = await listChildren(showFolder)
  // Two "Fan uploads" folders in one show is ambiguous; a person should pick one.
  if (children.length > 1) return { reason: 'duplicate_folders' }
  if (children.length === 1) {
    const child = children[0]
    if (child.capabilities?.canAddChildren !== true || (child.parents?.length && !child.parents.includes(showFolder))) return { reason: 'not_writable' }
    return ID.test(child.id || '') ? { fanFolder: child.id, created: false } : { reason: 'invalid_folder' }
  }
  const id = await createFolder(showFolder)
  return ID.test(id || '') ? { fanFolder: id, created: true } : { reason: 'invalid_folder' }
}

export async function provisionUploadFolders({
  loadShows = loadUploadShows, read = readJournal, write = writeJournal,
  metadata = fileMetadata, listChildren = fanFolderChildren, createFolder = createFanFolder,
  now = () => new Date(),
} = {}) {
  const first = await read(ROUTES)
  const routes = first?.data
  if (!routes || routes.version !== 1 || !Array.isArray(routes.folders)) throw new Error('drive_routes_unconfigured')
  const mapped = new Set(routes.folders.map((f) => f.showFolder))
  const shows = await loadShows()
  const missing = [...new Set(shows.map((s) => s.showFolder))].filter((id) => ID.test(id || '') && !mapped.has(id))
  const found = []
  const skipped = {}
  for (const showFolder of missing.slice(0, MAX_PER_RUN)) {
    let result
    try { result = await findOrCreate(showFolder, { metadata, listChildren, createFolder }) } catch { result = { reason: 'drive_error' } }
    if (result.fanFolder) found.push({ fanFolder: result.fanFolder, showFolder, created: result.created })
    else skipped[result.reason] = (skipped[result.reason] || 0) + 1
  }
  let registered = 0
  if (found.length) {
    // Compare-and-swap so a hand edit to the map made at the same time is never lost.
    for (let attempt = 0; ; attempt++) {
      const row = attempt === 0 ? first : await read(ROUTES)
      const data = row?.data
      if (!data || data.version !== 1 || !Array.isArray(data.folders)) throw new Error('drive_routes_unconfigured')
      const known = new Set(data.folders.map((f) => f.showFolder))
      const knownFan = new Set(data.folders.map((f) => f.fanFolder))
      const additions = found.filter((f) => !known.has(f.showFolder) && !knownFan.has(f.fanFolder))
        .map(({ fanFolder, showFolder }) => ({ fanFolder, showFolder, source: 'automatic', addedAt: now().toISOString() }))
      if (!additions.length) break
      try {
        await write(ROUTES, { ...data, folders: [...data.folders, ...additions] }, row.etag)
        registered = additions.length
        break
      } catch (error) {
        if (attempt >= 5 || (!(error instanceof BlobPreconditionFailedError) && !/already exists|precondition/i.test(error?.message || ''))) throw error
      }
    }
  }
  return { missing: missing.length, registered, created: found.filter((f) => f.created).length, skipped }
}
