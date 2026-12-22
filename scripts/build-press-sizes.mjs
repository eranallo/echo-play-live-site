import { readdir, readFile, writeFile, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

// Records the real pixel and file size of every press download, so the pages
// always describe what people get. Run it after any photo, logo, PDF or ZIP changes.
const press = fileURLToPath(new URL('../public/press/', import.meta.url))
const sizes = {}
for (const folder of ['bands', 'kits', 'packs']) {
  const files = (await readdir(path.join(press, folder), { recursive: true })).filter((file) => /\.(jpg|png|svg|pdf|zip)$/.test(file)).sort()
  for (const file of files) {
    const full = path.join(press, folder, file)
    const entry = { bytes: (await stat(full)).size }
    if (/\.(jpg|png)$/.test(file)) {
      const { width, height } = await sharp(await readFile(full)).metadata()
      Object.assign(entry, { width, height })
    }
    sizes[`${folder}/${file}`] = entry
  }
}
await writeFile(new URL('../lib/press/media-sizes.json', import.meta.url), JSON.stringify(sizes, null, 2) + '\n')
console.log(`Recorded ${Object.keys(sizes).length} press files`)
