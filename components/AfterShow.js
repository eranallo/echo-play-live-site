import Link from 'next/link'
import { Page } from './SiteParts'
import PortalSidebar from './PortalSidebar'
import ShareShow from './ShareShow'
import TrackedLink from './TrackedLink'
import ShowRow from './ShowRow'
import FanSignup from './FanSignup'
import ShowPhotos from './ShowPhotos'
import { FanPhotoGrid } from './FanPhotos'
import { getPublicShows } from '@/lib/public/shows'
import { nextShowsFor, thankYouTitle } from '@/lib/public/after-show.mjs'
import { getShowPhotos } from '@/lib/public/fan-photos.mjs'
import { nameList, otherActs, showDate, showPath, showTitle } from '@/lib/public/show-presentation.mjs'
import { uploadPath } from '@/lib/uploads/preselect.mjs'
import { uploadsEnabled } from '@/lib/uploads/service.mjs'

// What a show's page turns into the morning after (docs/SHOW_PAGES.md).
export default async function AfterShow({ show }) {
  const upcoming = await getPublicShows()
  const next = nextShowsFor(show, upcoming.shows)
  const photos = getShowPhotos(show)
  const guests = otherActs(show).map((act) => act.name)
  const weekday = showDate(show).split(',')[0]
  const oneBand = show.bands.length === 1 ? show.bands[0] : null
  const canUpload = uploadsEnabled()
  return (
    <Page section="event" sidebar={<PortalSidebar section="after" />}>
      <section className="shell event-intro">
        <Link className="text-link" href="/shows" prefetch={false}>← All shows</Link>
        <ShowPhotos bands={show.bands} />
        <p className="eyebrow">{showDate(show)}</p>
        <h1>{thankYouTitle(show)}</h1>
        <p className="event-venue">{showTitle(show)}</p>
        <p className="event-thanks">
          Thanks for spending your {weekday} with us.
          {guests.length > 0 && ` Thanks to ${nameList(guests)} for sharing the bill, too.`}
        </p>
        {show.recaps && (
          <div className="button-row event-actions">
            {show.recaps.map((recap) => (
              <TrackedLink key={recap.url} className="button button-outline" href={recap.url} target="_blank" rel="noopener noreferrer" event="Recap click" showId={show.id}>
                {`See ${show.recaps.length > 1 ? `${nameList(recap.bands)}’s` : 'the'} recap on ${recap.site} ↗`}
              </TrackedLink>
            ))}
          </div>
        )}
        <ShareShow title={`${thankYouTitle(show)} ${showTitle(show)}`} path={showPath(show)} showId={show.id} label="Share this page ↗" />
      </section>
      <section className="shell section-bottom event-more">
        {(canUpload || photos.length > 0) && (
          <div className="content-panel" id="photos">
            <p className="eyebrow">From your side of the stage</p>
            <h2>{photos.length ? 'The night, from where you stood.' : 'Got any good photos or videos?'}</h2>
            <FanPhotoGrid photos={photos} />
            {canUpload && (
              <>
                <p>{photos.length ? 'Got more? ' : ''}Send them to us. We want to see the show from where you stood. If you say it’s okay to repost, yours could end up on this page.</p>
                <div className="button-row event-actions">
                  {show.bands.map((band) => (
                    <TrackedLink key={band.slug} className="button" href={uploadPath(band.slug, show.date)} event="After-show upload" band={band.slug} showId={show.id}>
                      {oneBand ? 'Share your photos & videos ↑' : `Share ${band.name} photos ↑`}
                    </TrackedLink>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
        <div className="content-panel event-next">
          <p className="eyebrow">See us again</p>
          <h2>{next.length > 1 ? 'Our next shows.' : next.length ? 'Our next show.' : 'More dates are on the way.'}</h2>
          {next.map((item) => <ShowRow key={item.id} show={item} />)}
          <p>
            {next.length ? 'Want the rest?' : 'We’ll post new shows as soon as they’re announced.'}{' '}
            <Link className="text-link" href={`/shows${oneBand ? `?band=${oneBand.slug}` : ''}#follow-calendar`} prefetch={false}>Follow our calendar ↗</Link>
          </p>
        </div>
      </section>
      <FanSignup bandSlug={oneBand?.slug || ''} />
    </Page>
  )
}
