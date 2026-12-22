import { cache } from 'react'
import { getPublicShows } from './shows.js'
import { findShow } from './show-presentation.mjs'

// React cache deduplicates metadata/page reads within a request, not across visitors.
export const getPublicShow = cache(async (address) => {
  const result = await getPublicShows()
  return { ok: result.ok, show: result.ok ? findShow(result.shows, address) : null }
})
