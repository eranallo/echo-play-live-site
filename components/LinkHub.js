import Image from 'next/image'
import Link from 'next/link'
import { Suspense } from 'react'
import TrackedLink from './TrackedLink'
import ShowPurchaseLinks from './ShowPurchaseLinks'
import FanSignup from './FanSignup'
import HubShare from './HubShare'
import BrandLogo from './BrandLogo'
import LatestRecap from './LatestRecap'
import { linkHubs, nextHubShow } from '@/lib/public/link-hubs.mjs'
import { getPlayedShows, getPublicShows } from '@/lib/public/shows'
import { recentShow } from '@/lib/public/after-show.mjs'
import { showPath, showTime } from '@/lib/public/show-presentation.mjs'
import { showDay } from '@/lib/public/shows-contract.mjs'
import { uploadPath } from '@/lib/uploads/preselect.mjs'
import { uploadsEnabled } from '@/lib/uploads/service.mjs'

const showsHref = (hub) => (hub.slug === 'hub' ? '/shows' : `/shows?band=${hub.slug}`)
function ShowLink({ hub, loading = false }) {
  return (
    <TrackedLink className="hub-next-show" href={showsHref(hub)} event="Hub shows" band={hub.slug}>
      <div>
        <span className="hub-kicker">Come see us play</span>
        <h2>Upcoming shows</h2>
        <p>{loading ? 'Checking the latest dates…' : 'See announced dates and show information.'}</p>
      </div>
      <span aria-hidden="true">↗</span>
    </TrackedLink>
  )
}
async function NextShow({ hub }) {
  const result = await getPublicShows()
  const show = result.ok ? nextHubShow(result.shows, hub.slug) : null
  if (!show) return <ShowLink hub={hub} />
  const today = show.date === showDay()
  const date = new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${show.date}T12:00:00Z`))
  return (
    <div className="hub-show-group">
      <TrackedLink
        className="hub-next-show"
        href={showPath(show)}
        event="Hub next show"
        band={hub.slug}
        showId={show.id}
      >
        <div>
          <span className="hub-kicker">{today ? 'Today' : 'Next show'} · {date}</span>
          <h2>{show.venue.name}</h2>
          <p>
            {hub.slug === 'hub'
              ? show.bands.map((band) => band.name).join(' + ')
              : 'Show information'}
          </p>
          {today && <p>{showTime(show)}</p>}
        </div>
        <span aria-hidden="true">↗</span>
      </TrackedLink>
      {today && <div className="hub-today-actions">
        <Link href={showPath(show)}>Show details & directions ↗</Link>
        <ShowPurchaseLinks show={show} band={hub.slug} className="button" />
        {uploadsEnabled() && <Link href={uploadPath(hub.slug === 'hub' ? '' : hub.slug, show.date)} prefetch={false}>Share tonight’s photos ↑</Link>}
      </div>}
      <Link className="hub-all-shows" href={showsHref(hub)} prefetch={false}>
        All upcoming shows →
      </Link>
    </div>
  )
}
// For a week after a show, the QR page leads back to its thank-you page.
async function LastShow({ hub }) {
  const played = await getPlayedShows()
  const show = recentShow(played.shows, hub.slug, showDay())
  if (!show) return null
  return (
    <TrackedLink className="hub-link" href={showPath(show)} event="Hub last show" band={hub.slug} showId={show.id}>
      <span><strong>Were you at {show.venue.name}?</strong><small>Send us your photos and see where we’re playing next.</small></span>
      <span aria-hidden="true">↗</span>
    </TrackedLink>
  )
}
export default function LinkHub({ hub }) {
  const company = hub.slug === 'hub'
  return (
    <main id="main-content" className="link-hub" tabIndex={-1}>
      <div className="hub-cover" aria-hidden="true">
        <Image
          src={hub.cover}
          alt=""
          fill
          priority
          sizes="(max-width: 600px) 100vw, 600px"
          style={{ objectFit: 'cover', objectPosition: hub.coverPosition }}
        />
      </div>
      <div className="hub-body">
        <header className="hub-header">
          <Link className="hub-home" href={company ? '/' : '/hub'}>
            {company ? 'echoplay.live' : '← Echo Play Live'}
          </Link>
          <h1 className="sr-only">{hub.name} · Official links</h1>
          <div className={`hub-logo hub-logo-${hub.logoStyle}`}>
            <Image
              src={hub.logo}
              alt={hub.name}
              fill
              priority
              sizes="(max-width: 600px) 75vw, 320px"
              style={{ objectFit: 'contain' }}
            />
          </div>
          <p className="hub-label">{hub.label}</p>
          <p className="hub-intro">{hub.intro}</p>
        </header>
        <section aria-label="Upcoming shows" className="hub-show-slot">
          <div className="scene-section-bar hub-section-bar"><h2>Show calendar</h2></div>
          <Suspense fallback={<ShowLink hub={hub} loading />}>
            <NextShow hub={hub} />
          </Suspense>
        </section>
        {company && (
          <section className="hub-roster">
            <div className="scene-section-bar hub-section-bar"><h2>Artist directory</h2></div>
            <div>
              {linkHubs
                .filter((item) => item.slug !== 'hub')
                .map((band) => (
                  <Link href={band.path} key={band.slug} className="hub-roster-band">
                    <div>
                      <Image
                        src={band.logo}
                        alt=""
                        fill
                        sizes="140px"
                        style={{ objectFit: 'contain' }}
                      />
                    </div>
                    <strong>{band.name}</strong>
                    <small>{band.label}</small>
                  </Link>
                ))}
            </div>
          </section>
        )}
        <nav aria-label={`${hub.name} links`} className="hub-links">
          <div className="scene-section-bar hub-section-bar"><h2>Band links & fan desk</h2></div>
          <Suspense fallback={null}><LastShow hub={hub} /></Suspense>
          <Suspense fallback={null}><LatestRecap band={company ? undefined : hub.slug} compact /></Suspense>
          {uploadsEnabled() && <Link className="hub-link" href={company?'/upload':`/upload?band=${hub.slug}`} prefetch={false}><span><strong>Share your photos & videos</strong><small>Got a good shot from a show? Send it to us.</small></span><span aria-hidden="true">↑</span></Link>}
          <Link className="hub-link" href={`${showsHref(hub)}#follow-calendar`} prefetch={false}><span><strong>Follow our calendar</strong><small>New dates show up on your phone.</small></span><span aria-hidden="true">↗</span></Link>
          {hub.links.map(([label, detail, href]) => (
            <TrackedLink
              key={href}
              href={href}
              event="Hub link"
              band={hub.slug}
              className="hub-link"
            >
              <span>
                <strong>{label}</strong>
                <small>{detail}</small>
              </span>
              <span aria-hidden="true">↗</span>
            </TrackedLink>
          ))}
        </nav>
        <section className="hub-social" aria-label="Social profiles">
          {Object.entries(hub.social).map(([label, href]) => (
            <TrackedLink
              key={label}
              href={href}
              event="Hub social"
              band={hub.slug}
              target="_blank"
              rel="noopener noreferrer"
            >
              {label} ↗
            </TrackedLink>
          ))}
          <a href={`mailto:${hub.bookingEmail}`}>Email us ↗</a>
        </section>

        <details className="hub-signup">
          <summary>
            Get show updates by email <span aria-hidden="true">+</span>
          </summary>
          <FanSignup bandSlug={company ? '' : hub.slug} compact />
        </details>
        <HubShare name={hub.name} path={hub.path} slug={hub.slug} />
        <footer className="hub-footer">
          <Link href="/" aria-label="Echo Play Live home">
            <BrandLogo variant="white" size={65} compact />
          </Link>
          <p>Thanks for supporting live music.</p>
          <Link href="/">Visit echoplay.live ↗</Link>
          <Link href="/privacy">Privacy</Link>
        </footer>
      </div>
    </main>
  )
}
