import { getPerformance } from './performances.mjs'
import { bandKits, kitAssetPath } from '../press/kit-content.mjs'
import { publicBandPresentation } from './bands-presentation.js'
import { bandCardPhoto } from './band-photos.mjs'

// The QR pages are light and the logos sit right on them, so the two white
// logos use their dark versions here.
const LIGHT_PAGE_LOGOS = { jambi: 'logos/logo-dark.png', elite: 'logos/logo-black.png' }

// Permanent owned destinations for printed codes. Public editorial data only.
export const linkHubs = [
  {
    slug: 'hub',
    name: 'Echo Play Live',
    path: '/hub',
    label: 'Tribute & cover bands · Fort Worth, Texas',
    intro: 'Glad you’re here. Find a show, meet the bands or get in touch about booking.',
    cover: '/bands/so-long-goodnight/feature.jpg',
    coverPosition: 'center 45%',
    logo: '/brand/epl-seal-black.png',
    logoStyle: 'seal',
    bookingEmail: 'eranallo@echoplay.live',
    links: [
      ['Book a band', 'Tell us about your event', '/contact'],
      ['Request a song', 'Help us choose what to learn next', '/requests'],
      ['Band kits', 'Photos, logos and bios', '/press'],
      ['Echo Play Podcast', 'Band life with Evan & Aaron', '/podcast'],
      ['Meet the musicians', 'The people in our bands', '/musicians'],
      ['Our story', 'Who we are and what we stand for', '/about'],
    ],
    social: {
      Facebook: 'https://www.facebook.com/echoplaylive',
      Instagram: 'https://www.instagram.com/echoplaylive/',
      LinkedIn: 'https://www.linkedin.com/company/echoplaylive',
    },
  },
  ...bandKits.map((kit) => ({
    slug: kit.slug,
    name: kit.name,
    path: `/${kit.slug}`,
    label: kit.label,
    intro: kit.intro,
    cover: bandCardPhoto(kit.slug),
    coverPosition: kit.coverPosition,
    // Versioned, so a new logo replaces the saved copy as soon as it's published.
    logo: kitAssetPath(kit.slug, LIGHT_PAGE_LOGOS[kit.slug] || 'logo.png'),
    logoStyle: kit.logoStyle,
    bookingEmail: kit.bookingEmail,
    links: [
      ...(getPerformance(kit.slug) ? [['Watch us live', 'A full song at Granada Theater', `/bands/${kit.slug}#watch`]] : []),
      ['Request a song', 'Help us choose what to learn next', `/requests?band=${kit.slug}`],
      ['The songs we play', 'With album art and Spotify links', `/bands/${kit.slug}#music`],
      ['Meet the band', 'Photos and what the show is about', `/bands/${kit.slug}`],
      [`Book ${kit.name}`, 'Tell us about your event', `/contact?band=${kit.slug}`],
      ['Band kit', 'Download photos, logos and a bio', `/press/${kit.slug}`],
    ],
    social: {
      ...kit.social,
      Bandsintown: publicBandPresentation.find((band) => band.slug === kit.slug).bandsintown,
    },
  })),
]
export const getLinkHub = (slug) => linkHubs.find((hub) => hub.slug === slug) || null
export function nextHubShow(shows, slug) {
  if (!getLinkHub(slug)) return null
  return (
    shows.find(
      (show) =>
        show.state !== 'canceled' &&
        (slug === 'hub' || show.bands.some((band) => band.slug === slug)),
    ) || null
  )
}
