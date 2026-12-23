import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import test from 'node:test'

// iPhones draw some plain-looking characters, like the diagonal arrow, the play
// triangle and the envelope, as color emoji. Evan doesn't want emoji on the
// site. Use → ← ↑ ↓, or a drawn icon from components/Icons.js.
const ROOTS = ['app', 'components', 'lib']
// Reads the emoji headings in Airtable write-ups so the pages can leave them out.
const ALLOWED_FILES = new Set([join('lib', 'public', 'show-writeup.mjs')])
const ALLOWED_CHARACTERS = /[0-9#*©®™]/

const files = ROOTS.flatMap((root) =>
  readdirSync(root, { recursive: true })
    .map((name) => join(root, String(name)))
    .filter((name) => /\.(m?js|css)$/.test(name) && !ALLOWED_FILES.has(name)),
)

test('no page uses a character that phones turn into an emoji', () => {
  assert.ok(files.length > 100, 'expected to find the site files')
  const found = files.flatMap((file) =>
    readFileSync(file, 'utf8')
      .split('\n')
      .flatMap((line, index) =>
        [...line.matchAll(/\p{Emoji}/gu)]
          .filter(([character]) => !ALLOWED_CHARACTERS.test(character))
          .map(([character]) => `${file}:${index + 1} ${character}`),
      ),
  )
  assert.deepEqual(found, [])
})
