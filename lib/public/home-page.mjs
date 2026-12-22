import { bandCardPhoto } from './band-photos.mjs'

// Home page content. The page serves fans and bookers equally (Evan, Dec 4
// 2026): one hero with two equal paths, "Find a show" and "Book a band".
// Band facts are the ones Evan confirmed on Dec 4; no band numbers anywhere.
// Headline and subhead are the ones Evan picked on Dec 4: the spirit of
// Echo Play Live, not a rundown of the lineup.

export const HOME_HERO = Object.freeze({
  eyebrow: 'Tribute & cover bands · Fort Worth, Texas',
  title: 'Live music the way it should feel.',
  intro: 'Real rock energy, played loud by working musicians who love these songs as much as you do.',
  image: '/bands/so-long-goodnight/hero-stage.jpg',
  // Phones crop the sides, so keep the singer (on the right) in the frame.
  imagePosition: '100% 22%',
  imageAlt: 'So Long Goodnight on stage, with the singer reaching out to a packed crowd',
})

export const HOME_PATHS = Object.freeze({
  fans: Object.freeze({ label: 'Find a show', href: '/shows' }),
  bookers: Object.freeze({ label: 'Book a band', href: '/contact' }),
})

// "Playing since" reads best with the year after it; the rest read as
// "3+ hours per show", "100+ songs", "10+ years together".
export function factLine(fact) {
  const value = typeof fact?.value === 'string' ? fact.value.trim() : ''
  const label = typeof fact?.label === 'string' ? fact.label.trim() : ''
  if (!value || !label) return ''
  if (/^playing since$/i.test(label)) return `Playing since ${value}`
  return `${value} ${label.toLowerCase()}`
}

export function homeBandCards(bands = []) {
  return bands
    .filter((band) => band && !band.hidden && typeof band.slug === 'string' && /^[a-z0-9-]+$/.test(band.slug))
    .map((band) => ({
      slug: band.slug,
      name: band.name,
      href: `/bands/${band.slug}`,
      image: bandCardPhoto(band.slug),
      kind: band.tributeArtistName ? `${band.tributeArtistName} tribute` : (band.genre || []).slice(0, 2).join(' / '),
      tagline: band.tagline || '',
      facts: (band.facts || []).map(factLine).filter(Boolean),
    }))
}
