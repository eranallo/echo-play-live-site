import Link from 'next/link'
import { getPublicShows } from '@/lib/public/shows'
import ShowRow from './ShowRow'

export default async function BandUpcomingShows({ slug, name, sectionId = 'shows' }) {
  const result = await getPublicShows()
  const shows = result.shows
    .filter((show) => show.bands.some((band) => band.slug === slug))
    .slice(0, 3)
  return (
    <section id={sectionId} className="section shell band-upcoming">
      <div className="section-heading-row">
        <div>
          <p className="eyebrow">See {name} live</p>
          <h2 className="section-title">Upcoming shows</h2>
        </div>
        <div className="inline-links">
          <Link href={`/shows?band=${slug}`} prefetch={false}>All announced dates ↗</Link>
          <Link href={`/shows?band=${slug}#follow-calendar`} prefetch={false}>Follow the calendar ↗</Link>
        </div>
      </div>
      {shows.length ? (
        shows.map((show) => <ShowRow key={show.id} show={show} />)
      ) : (
        <div className="quiet-state">
          <h3>{result.ok ? 'No shows announced yet.' : 'We couldn’t load the shows.'}</h3>
          <p>
            {result.ok
              ? 'New dates will appear here as they’re announced. Follow the band for the next one.'
              : 'We couldn’t load the calendar right now. Please try again shortly.'}
          </p>
          <Link className="text-link" href={`/shows?band=${slug}`} prefetch={false}>
            {result.ok ? 'Explore the show calendar ↗' : 'Try the show calendar ↗'}
          </Link>
        </div>
      )}
    </section>
  )
}
