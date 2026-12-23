// Some venues only gave us white logos, which vanish on the site's light pages.
// This draws dark copies: public/venues/<name>-dark.png. The originals stay put.
// Run: node scripts/build-dark-venue-logos.mjs
import path from 'node:path'
import sharp from 'sharp'

const folder = path.join(process.cwd(), 'public/venues')
const NIGHT = [17, 25, 29]

// One-color logos: everything light turns dark, and dark details turn clear.
const oneColor = ['haltom-theater', 'legacy-hall', 'ridglea-room', 'roanoke-tavern', 'the-rustic']
// Logos with other colors: only the white parts change. `keep` marks white that
// already sits on a color, as [left, top, right, bottom] shares of the picture.
const whiteParts = { 'station-330': null, 'hurricane-alley': null, 'wild-acre-live': [0.36, 0.6, 0.64, 1] }

const smooth = (low, high, value) => {
  const t = Math.min(1, Math.max(0, (value - low) / (high - low)))
  return t * t * (3 - 2 * t)
}

// Haltom Theater's logo carries stray dots that stand out once they're dark.
function dropSpecks(data, width, height, smallest) {
  const seen = new Uint8Array(width * height)
  for (let start = 0; start < seen.length; start++) {
    if (seen[start] || data[start * 4 + 3] < 16) continue
    const group = [start]
    seen[start] = 1
    for (let at = 0; at < group.length; at++) {
      const x = group[at] % width
      const y = (group[at] - x) / width
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const next = (y + dy) * width + x + dx
        if (x + dx < 0 || x + dx >= width || y + dy < 0 || y + dy >= height || seen[next] || data[next * 4 + 3] < 16) continue
        seen[next] = 1
        group.push(next)
      }
    }
    if (group.length < smallest) for (const pixel of group) data[pixel * 4 + 3] = 0
  }
}

async function build(name, change) {
  const { data, info } = await sharp(path.join(folder, `${name}.png`)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  change(data, info)
  await sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).png({ compressionLevel: 9 }).toFile(path.join(folder, `${name}-dark.png`))
  console.log(`${name}-dark.png ${info.width}x${info.height}`)
}

for (const name of oneColor) {
  await build(name, (data, { width, height }) => {
    const light = []
    for (let i = 0; i < data.length; i += 4) if (data[i + 3] > 200) light.push(Math.max(data[i], data[i + 1], data[i + 2]))
    light.sort((a, b) => a - b)
    const usual = light[Math.floor(light.length * 0.6)] || 255
    for (let i = 0; i < data.length; i += 4) {
      const share = Math.min(1, Math.max(data[i], data[i + 1], data[i + 2]) / usual)
      data[i + 3] = Math.round(data[i + 3] * share)
      ;[data[i], data[i + 1], data[i + 2]] = NIGHT
    }
    if (name === 'haltom-theater') dropSpecks(data, width, height, 12)
  })
}

for (const [name, keep] of Object.entries(whiteParts)) {
  await build(name, (data, { width, height }) => {
    for (let i = 0; i < data.length; i += 4) {
      const x = ((i / 4) % width) / width
      const y = Math.floor(i / 4 / width) / height
      if (keep && x > keep[0] && y > keep[1] && x < keep[2] && y < keep[3]) continue
      const white = smooth(0.5, 0.8, Math.min(data[i], data[i + 1], data[i + 2]) / 255)
      for (let c = 0; c < 3; c++) data[i + c] = Math.round(data[i + c] * (1 - white) + NIGHT[c] * white)
    }
  })
}
