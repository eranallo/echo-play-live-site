import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

// Evan approved B's cleaner detail only for small website placements on 2026-09-09.
// Keep the designer's letter paths and woven record contours; do not trace the PNG concept.
const root = fileURLToPath(new URL('../', import.meta.url))
const source = await readFile(path.join(root, 'public/brand/epl-seal-white.svg'), 'utf8')
const expectedSource = '587c33b3ef7745775b1a9dffdcbef2c7113ef416ea68e7552355aca2f5ee174f'
if (createHash('sha256').update(source).digest('hex') !== expectedSource) {
  throw new Error('Original seal changed. Review the source geometry before rebuilding small-use assets.')
}
const shapes = source.match(/<(?:path|polygon|rect)\b[\s\S]*?\/>/g)
if (shapes?.length !== 44) throw new Error('Unexpected original seal structure')

const borders = shapes.slice(0, 2).join('\n')
const letteringAndDots = shapes.slice(2, 31).join('\n')
const wovenRecordContours = shapes[39]
// Retain the first and third groove in each record; remove six finer interior paths.
const grooves = [31, 32, 35, 36, 41, 43].map(index => shapes[index]).join('\n')

for (const [variant, color] of [['white', '#FFFFFF'], ['black', '#000000']]) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="280 280 1440 1440" width="1440" height="1440">
<!-- Small-use B refinement. Original master and letter/record path coordinates preserved. -->
<g fill="${color}" stroke="${color}" stroke-linejoin="round">
<g stroke-width="7">${borders}</g>
<g stroke="none">${letteringAndDots}</g>
<g stroke-width="10">${wovenRecordContours}</g>
<g stroke-width="12">${grooves}</g>
</g>
</svg>
`
  await writeFile(path.join(root, `public/brand/epl-seal-small-${variant}.svg`), svg)
}
console.log('Built monochrome small-use SVGs; original files unchanged.')
