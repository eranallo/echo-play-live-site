import Image from 'next/image'
import Link from 'next/link'
import ShowPurchaseLinks from './ShowPurchaseLinks'
import { otherActsText, showPath, showTime } from '@/lib/public/show-presentation.mjs'
import { bandCardPhoto } from '@/lib/public/band-photos.mjs'

export default function ShowRow({ show }) {
  const date = new Date(`${show.date}T12:00:00Z`)
  return (
    <article className="show-row">
      <time className="show-date" dateTime={show.date}>
        <span>
          {new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' }).format(date)}
        </span>
        <strong>{date.getUTCDate()}</strong>
        <span>
          {new Intl.DateTimeFormat('en-US', {
            weekday: 'short',
            year: 'numeric',
            timeZone: 'UTC',
          }).format(date)}
        </span>
      </time>
      {/* The show title right after it is the same link, so this one stays out
          of the tab order and away from screen readers. */}
      <Link className="show-photos" href={showPath(show)} prefetch={false} tabIndex={-1} aria-hidden="true" data-count={Math.min(show.bands.length, 4)}>
        {show.bands.slice(0, 4).map((band) => (
          <span key={band.slug}><Image src={bandCardPhoto(band.slug)} alt="" fill quality={60} sizes="120px" style={{ objectFit: 'cover', objectPosition: 'center 30%' }} /></span>
        ))}
      </Link>
      <div className="show-info">
        <h2>
          <Link href={showPath(show)} prefetch={false}>
            {show.bands.map((band) => band.name).join(' + ')}
          </Link>
          {show.state === 'canceled' && <span className="show-canceled">Canceled</span>}
        </h2>
        {otherActsText(show) && <p className="show-with">{otherActsText(show)}</p>}
        <p>{show.venue.name}</p>
        <p className="show-note">
          {showTime(show)}
        </p>
        <Link className="show-details-link" href={showPath(show)} prefetch={false}>
          Show details ↗
        </Link>
      </div>
      {show.state === 'canceled' ? (
        <span className="muted">Canceled</span>
      ) : (show.ticket || show.reservation || show.rsvp) ? (
        <div className="show-purchase-actions"><ShowPurchaseLinks show={show} /></div>
      ) : null}
    </article>
  )
}
