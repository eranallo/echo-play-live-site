import { cache } from 'react'
import { getPlayedShows, getPublicShows } from './shows.js'
import { mayHavePlayed } from './after-show.mjs'
import { showDay } from './shows-contract.mjs'
import { findShow } from './show-presentation.mjs'

// React cache deduplicates metadata/page reads within a request, not across visitors.
// An upcoming show wins. Otherwise the address may belong to one that already
// happened, which comes back with state 'played'.
export const getPublicShow = cache(async (address) => {
  const upcoming = await getPublicShows()
  const next = upcoming.ok ? findShow(upcoming.shows, address) : null
  if (next || !mayHavePlayed(address, showDay())) return { ok: upcoming.ok, show: next }
  const played = await getPlayedShows()
  const show = played.ok ? findShow(played.shows, address) : null
  return { ok: Boolean(show) || (upcoming.ok && played.ok), show }
})
