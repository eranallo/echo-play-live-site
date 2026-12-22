import { readFile, mkdir, writeFile } from 'node:fs/promises'
import { crc32 } from 'node:zlib'
import { bandKits, bioText, downloadName, KIT_EDITION, kitShortLink } from '../lib/press/kit-content.mjs'

// Stored ZIP entries: PDFs/JPEGs/PNGs are already compressed. Standard headers
// keep this build independent of a system zip command or an extra runtime package.
function archive(entries) {
  const files = [], directory = []
  let offset = 0
  for (const [name, bytes] of entries) {
    const filename = Buffer.from(name), checksum = crc32(bytes)
    const local = Buffer.alloc(30)
    local.writeUInt32LE(0x04034b50); local.writeUInt16LE(20, 4)
    local.writeUInt16LE(0x0800, 6); local.writeUInt16LE(0x5d28, 12)
    local.writeUInt32LE(checksum, 14); local.writeUInt32LE(bytes.length, 18)
    local.writeUInt32LE(bytes.length, 22); local.writeUInt16LE(filename.length, 26)
    const central = Buffer.alloc(46)
    central.writeUInt32LE(0x02014b50); central.writeUInt16LE(20, 4); central.writeUInt16LE(20, 6)
    central.writeUInt16LE(0x0800, 8); central.writeUInt16LE(0x5d28, 14)
    central.writeUInt32LE(checksum, 16); central.writeUInt32LE(bytes.length, 20)
    central.writeUInt32LE(bytes.length, 24); central.writeUInt16LE(filename.length, 28)
    central.writeUInt32LE(offset, 42)
    files.push(local, filename, bytes); directory.push(central, filename)
    offset += local.length + filename.length + bytes.length
  }
  const end = Buffer.alloc(22), central = Buffer.concat(directory)
  end.writeUInt32LE(0x06054b50); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10)
  end.writeUInt32LE(central.length, 12); end.writeUInt32LE(offset, 16)
  return Buffer.concat([...files, central, end])
}
const publicRoot = new URL('../public/', import.meta.url)
await mkdir(new URL('press/packs/', publicRoot), { recursive: true })
const requestedSlugs = process.argv.slice(2)
if (requestedSlugs.some(slug => !bandKits.some(kit => kit.slug === slug))) {
  throw new Error('Unknown band requested. Use a public band slug or omit arguments for all kits.')
}
for (const kit of bandKits.filter(kit => !requestedSlugs.length || requestedSlugs.includes(kit.slug))) {
  // The same photos and logos as the download page, sorted into folders.
  const asset = async (folder, file) => [`${kit.slug}/${folder}/${downloadName(kit.slug, file)}`, await readFile(new URL(`press/bands/${kit.slug}/${file}`, publicRoot))]
  const entries = [
    [`${kit.slug}/${kit.slug}-band-kit.pdf`, await readFile(new URL(`press/kits/${kit.slug}.pdf`, publicRoot))],
    [`${kit.slug}/${kit.slug}-bio.txt`, Buffer.from(bioText(kit))],
    ...(await Promise.all(kit.photos.map(({ file }) => asset('photos', file)))),
    ...(await Promise.all(kit.logos.flatMap(({ files }) => files.map(({ file }) => asset('logos', file))))),
  ]
  const photoList = kit.photos.map(({ file, label, detail }) => `- ${downloadName(kit.slug, file)}: ${label}. ${detail}.`).join('\n')
  entries.push([`${kit.slug}/READ-ME.txt`, Buffer.from(`${kit.name} press materials\nEcho Play Live, ${KIT_EDITION}\n\nPHOTOS\n${photoList}\n\nLOGOS\nPlease keep the shape and colors as they are.\n\nNEED SOMETHING ELSE?\nEmail ${kit.bookingEmail} for the current stage plot, input list, live video or a different file.\n\nThe latest files are always at https://${kitShortLink(kit.slug)}\n`)])
  await writeFile(new URL(`press/packs/${kit.slug}.zip`, publicRoot), archive(entries))
  console.log(`Built ${kit.slug} press pack (${entries.length} files)`)
}
