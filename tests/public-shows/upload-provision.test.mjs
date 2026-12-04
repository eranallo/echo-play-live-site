import test from 'node:test'
import assert from 'node:assert/strict'
import { provisionUploadFolders } from '../../lib/uploads/provision.mjs'

const show = (folder) => ({ showFolder: folder, recordId: 'recAAAAAAAAAAAAAA', public: {} })
const FOLDER = 'application/vnd.google-apps.folder'
const writable = { mimeType: FOLDER, trashed: false, capabilities: { canAddChildren: true } }

function journal(initial) {
  let row = { data: initial, etag: '"1"' }
  const writes = []
  return {
    writes,
    get data() { return row.data },
    read: async () => row,
    write: async (_path, data, etag) => {
      if (etag !== row.etag) throw new Error('precondition failed')
      writes.push(data)
      row = { data, etag: `"${writes.length + 1}"` }
      return row
    },
  }
}

test('new published shows get a Fan uploads folder registered without manual setup', async () => {
  const store = journal({ version: 1, folders: [{ fanFolder: 'fanOld0000000', showFolder: 'showOld000000' }] })
  const created = []
  const result = await provisionUploadFolders({
    loadShows: async () => [show('showOld000000'), show('showNew000001'), show('showHas000002')],
    read: store.read, write: store.write,
    metadata: async () => writable,
    listChildren: async (id) => (id === 'showHas000002' ? [{ id: 'fanHas0000002', parents: [id], capabilities: { canAddChildren: true } }] : []),
    createFolder: async (id) => { created.push(id); return 'fanNew0000001' },
    now: () => new Date('2026-12-04T15:00:00Z'),
  })
  assert.deepEqual(created, ['showNew000001'])
  assert.deepEqual(result, { missing: 2, registered: 2, created: 1, skipped: {} })
  assert.deepEqual(store.data.folders.slice(1).map(({ fanFolder, showFolder, source }) => ({ fanFolder, showFolder, source })), [
    { fanFolder: 'fanNew0000001', showFolder: 'showNew000001', source: 'automatic' },
    { fanFolder: 'fanHas0000002', showFolder: 'showHas000002', source: 'automatic' },
  ])
  assert.equal(store.data.folders[0].fanFolder, 'fanOld0000000')
})

test('show folders the website cannot open, or with two Fan uploads folders, are left alone', async () => {
  const store = journal({ version: 1, folders: [] })
  let created = 0
  const result = await provisionUploadFolders({
    loadShows: async () => [show('showPrivate01'), show('showTwice0001'), show('showReadOnly1')],
    read: store.read, write: store.write,
    metadata: async (id) => (id === 'showPrivate01' ? null : id === 'showReadOnly1' ? { ...writable, capabilities: { canAddChildren: false } } : writable),
    listChildren: async () => [{ id: 'fanA000000001', capabilities: { canAddChildren: true } }, { id: 'fanB000000001', capabilities: { canAddChildren: true } }],
    createFolder: async () => { created++; return 'never00000000' },
  })
  assert.equal(created, 0)
  assert.equal(store.writes.length, 0)
  assert.deepEqual(result.skipped, { not_shared: 2, duplicate_folders: 1 })
})

test('a map edited at the same moment is merged, not overwritten', async () => {
  const store = journal({ version: 1, folders: [] })
  let raced = false
  const result = await provisionUploadFolders({
    loadShows: async () => [show('showNew000001')],
    read: async () => {
      const row = await store.read()
      if (!raced) { raced = true; await store.write('destinations.json', { version: 1, folders: [{ fanFolder: 'fanHand000001', showFolder: 'showHand00001' }] }, row.etag) ; return row }
      return row
    },
    write: store.write,
    metadata: async () => writable, listChildren: async () => [], createFolder: async () => 'fanNew0000001',
  })
  assert.equal(result.registered, 1)
  assert.deepEqual(store.data.folders.map((f) => f.showFolder), ['showHand00001', 'showNew000001'])
})

test('an unconfigured folder map stops the job instead of creating a new one', async () => {
  await assert.rejects(provisionUploadFolders({ read: async () => null, loadShows: async () => [] }), /drive_routes_unconfigured/)
})
