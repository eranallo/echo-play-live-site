import { pageMetadata } from '@/lib/public/seo.mjs'
import { notFound, redirect } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { Page } from '@/components/SiteParts'
import ShareShow from '@/components/ShareShow'
import TrackedLink from '@/components/TrackedLink'
import ShowPurchaseLinks from '@/components/ShowPurchaseLinks'
import FanSignup from '@/components/FanSignup'
import { getPublicShow } from '@/lib/public/show-detail'
import { otherActsText, showAddress, showPath, showPurchaseLinks, showTitle, showDate, showTime, showShareImagePath } from '@/lib/public/show-presentation.mjs'
import { chicagoDate, publicShowToEventJsonLd } from '@/lib/public/shows-contract.mjs'
import { bandCardPhoto } from '@/lib/public/band-photos.mjs'
import { getPerformance } from '@/lib/public/performances.mjs'
import { getBand } from '@/lib/bands'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function generateMetadata({ params }) {
  const { id } = await params
  const { show } = await getPublicShow(id)
  if (!show) return { title: 'Show unavailable', robots: { index: false, follow: false } }
  const date = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${show.date}T12:00:00Z`))
  return pageMetadata({ title: `${show.state === 'canceled' ? 'Canceled: ' : ''}${showTitle(show)} · ${date}`, description: `${show.state === 'canceled' ? 'This show has been canceled. ' : ''}${showDate(show)} · ${showTime(show)}. ${otherActsText(show) ? `${otherActsText(show)}. ` : ''}See the lineup and venue details.`, path: showPath(show), image: showShareImagePath(show), imageAlt: show.bands.map(band => band.name).join(' + ') })
}

export default async function EventPage({ params }) {
  const { id } = await params
  const result = await getPublicShow(id)
  if (!result.ok) throw new Error('Show details are temporarily unavailable')
  if (!result.show) notFound()
  const show = result.show
  // Older links (coded, or shared before a venue or lineup change) forward to
  // the current address. Temporary on purpose: the address can change again.
  if (id !== showAddress(show)) redirect(showPath(show))
  const canceled = show.state === 'canceled'
  const today = show.date === chicagoDate()
  const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([show.venue.name, show.venue.address].filter(Boolean).join(', '))}`
  // Without a write-up the lineup is just our bands, in their own words.
  const lineup = show.lineup || show.bands
  const others = otherActsText(show)
  const hasEntryLink = showPurchaseLinks(show).some((link) => link.event !== 'Facebook RSVP click')
  return (
    <Page section="event">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(publicShowToEventJsonLd(show)).replace(/</g, '\\u003c'),
        }}
      />
      <section className="shell event-intro">
        <Link className="text-link" href="/shows" prefetch={false}>
          ← All shows
        </Link>
        <div className="event-photos" data-count={show.bands.length}>
          {show.bands.map((band) => (
            <div className="event-photo" key={band.slug}>
              <Image
                src={bandCardPhoto(band.slug)}
                alt={band.name}
                fill
                priority
                quality={60}
                sizes={show.bands.length === 1 ? '(max-width: 1100px) 100vw, 960px' : '(max-width: 1100px) 50vw, 480px'}
                style={{ objectFit: 'cover', objectPosition: 'center 30%' }}
              />
              {show.bands.length > 1 && <span aria-hidden="true">{band.name}</span>}
            </div>
          ))}
        </div>
        <p className="eyebrow">{canceled ? 'Canceled show' : today ? 'Playing today' : 'Upcoming show'}</p>
        <h1>{show.bands.map((band) => band.name).join(' + ')}</h1>
        {others && <p className="event-with">{others}</p>}
        <p className="event-venue">{show.venue.name}</p>
        <div className="event-facts">
          <div>
            <span>Date</span>
            <strong>{showDate(show)}</strong>
          </div>
          {show.doorsTime && <div><span>Doors</span><strong>{showTime({ ...show, startTime: show.doorsTime })}</strong></div>}
          <div>
            <span>Start time</span>
            <strong>{showTime(show)}</strong>
          </div>
          {show.venue.ageRestriction && <div><span>Ages</span><strong>{show.venue.ageRestriction}</strong></div>}
        </div>
        {canceled ? (
          <div className="quiet-state">
            <h2>This show has been canceled.</h2>
            <p>For ticket or refund questions, contact the ticket provider or venue.</p>
          </div>
        ) : (
          <>
            <div className="button-row event-actions">
              <ShowPurchaseLinks show={show} secondaryClassName="button button-outline" />
              <TrackedLink
                className="button button-outline"
                href={`${showPath(show)}/calendar`}
                event="Calendar download"
                showId={show.id}
                download
              >
                {show.startTime ? 'Add to calendar ↓' : 'Save the date ↓'}
              </TrackedLink>
              <a className="button button-outline" href={directions} target="_blank" rel="noopener noreferrer">
                Get directions ↗
              </a>
            </div>
            {!hasEntryLink && (
              <p className="form-note event-note">
                We don’t have a ticket link for this one yet. Check with {show.venue.name} before you head out.
              </p>
            )}
          </>
        )}
        <ShareShow title={showTitle(show)} path={showPath(show)} showId={show.id} />
      </section>
      <section className="shell section-bottom event-more">
        {show.about && !canceled && (
          <div className="content-panel event-about">
            <p className="eyebrow">About the show</p>
            <h2>What to expect.</h2>
            {show.about.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </div>
        )}
        <div className="content-panel">
          <p className="eyebrow">The lineup</p>
          <h2>{lineup.length === 1 ? 'Meet the band.' : 'Meet the bands.'}</h2>
          {lineup.map((band) => (
            <div className="event-band" key={band.name}>
              <h3>{band.name}{band.note && <span className="event-band-note"> · {band.note}</span>}</h3>
              {(band.text || band.slug) && <p>{band.text || getBand(band.slug)?.description}</p>}
              {band.slug && <div className="inline-links">
                <Link href={`/bands/${band.slug}`}>About the band ↗</Link>
                {getPerformance(band.slug) && <Link href={`/bands/${band.slug}#watch`}>Watch them live ↗</Link>}
                <Link href={`/requests?band=${band.slug}`}>Request a song ↗</Link>
              </div>}
            </div>
          ))}
        </div>
        <div className="content-panel">
          <p className="eyebrow">Before you go</p>
          <h2>Plan your night.</h2>
          <p>{[show.venue.name, show.venue.address].filter(Boolean).join(' · ')}</p>
          <p>
            Check with the venue for the latest entry requirements, parking, and accessibility
            information.
          </p>
        </div>
      </section>
      <FanSignup bandSlug={show.bands.length === 1 ? show.bands[0].slug : ''} />
    </Page>
  )
}
