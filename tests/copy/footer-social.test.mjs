import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { bandKits } from '../../lib/press/kit-content.mjs'
import { companySocial } from '../../lib/public/company-social.mjs'
import { getLinkHub } from '../../lib/public/link-hubs.mjs'

const footer = readFileSync(new URL('../../components/Footer.js', import.meta.url), 'utf8')

test('the footer links Echo Play Live’s own three pages', () => {
  assert.deepEqual(companySocial, {
    Facebook: 'https://www.facebook.com/echoplaylive',
    Instagram: 'https://www.instagram.com/echoplaylive/',
    LinkedIn: 'https://www.linkedin.com/company/echoplaylive',
  })
  assert.match(footer, /Object\.entries\(companySocial\)/)
  assert.match(footer, />Follow Echo Play Live</)
  assert.match(footer, /aria-label=\{`Echo Play Live on \$\{name\}`\}/)
})

test('the company pages stay separate from the band pages', () => {
  const bandPages = bandKits.flatMap((kit) => Object.values(kit.social))
  for (const url of Object.values(companySocial)) assert.ok(!bandPages.includes(url), url)
  assert.equal(getLinkHub('hub').social, companySocial)
})
