import Link from 'next/link'
import TrackedLink from './TrackedLink'
import { kitPdfPath } from '@/lib/press/kit-content.mjs'

const formats = {
  'so-long-goodnight': [
    'The Warped Tour era',
    '2000s emo, pop punk and post-hardcore. Come out and sing with us.',
  ],
  'the-dick-beldings': [
    'Your 90s playlist, live',
    '90s alternative and grunge from a Fort Worth band that has been playing together for more than a decade.',
  ],
  jambi: [
    'A TOOL tribute experience',
    'TOOL’s music takes work. We put in the rehearsal time to get the rhythms, dynamics and feel right.',
  ],
  elite: [
    'A Deftones tribute experience',
    'A Fort Worth Deftones tribute playing the heavy riffs and quieter songs since 2017.',
  ],
}

export default function BookingEssentials({ band, compact = false }) {
  const format = formats[band.slug]
  if (!format) return null
  return (
    <section
      id="booking"
      className={compact ? 'booking-essentials' : 'shell section-bottom booking-essentials'}
    >
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">For venues & event planners</p>
          <h2 className="section-title">Book {band.name}.</h2>
        </div>
      </div>
      <div className="booking-facts-grid">
        <article>
          <span>01 / The show</span>
          <h3>{format[0]}</h3>
          <p>{format[1]}</p>
        </article>
        <article>
          <span>02 / The set</span>
          <h3>Up to 3 hours.</h3>
          <p>
            One long set or several with breaks, up to 3 hours in all. Tell us your schedule and the
            music you have in mind.
          </p>
        </article>
        <article>
          <span>03 / The location</span>
          <h3>DFW, and anywhere in the country.</h3>
          <p>
            We’re based in DFW and travel nationwide when the show makes sense. Send us your venue
            and city so we can talk through travel.
          </p>
        </article>
        <article>
          <span>04 / The production</span>
          <h3>Your sound, or ours.</h3>
          <p>
            We play on your venue’s sound, or bring our own system and engineer for an added fee.
            Ask us for the current stage plot and input list.
          </p>
        </article>
      </div>
      <div className="booking-resource-row">
        <Link className="button" href={`/contact?band=${band.slug}`}>
          Start a booking inquiry ↗
        </Link>
        <TrackedLink
          className="text-link"
          href={kitPdfPath(band.slug)}
          event="Press download"
          band={band.slug}
          download
        >
          Download band kit ↓
        </TrackedLink>
        <Link className="text-link" href={`/press/${band.slug}`}>
          Explore the full band kit ↗
        </Link>
        <a
          className="text-link"
          href={`mailto:${band.bookingEmail}?subject=${encodeURIComponent(`${band.name} — production information request`)}`}
        >
          Request production details ↗
        </a>
      </div>
    </section>
  )
}
