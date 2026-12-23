import Link from 'next/link'
import { getPublicShows } from '@/lib/public/shows'
import ShowRow from './ShowRow'

export default async function BandUpcomingShows({ slug, slugs = [slug] }) {
  const result = await getPublicShows()
  const shows = result.shows
    .filter((show) => show.bands.some((band) => slugs.includes(band.slug)))
    .slice(0, slugs.length > 1 ? 4 : 3)
  const query = slugs.length === 1 ? `?band=${slugs[0]}` : ''
  return (
    <section id="shows" className="section shell band-upcoming">
      <div className="section-heading-row">
        <div>
          <h2 className="section-title">Upcoming shows</h2>
        </div>
        <div className="inline-links">
          <Link href={`/shows${query}`} prefetch={false}>All shows ↗</Link>
          <Link href={`/shows${query}#follow-calendar`} prefetch={false}>Follow our calendar ↗</Link>
        </div>
      </div>
      {shows.length ? (
        shows.map((show) => <ShowRow key={show.id} show={show} />)
      ) : (
        <div className="quiet-state">
          <h3>{result.ok ? 'No shows announced yet.' : 'We couldn’t load the shows.'}</h3>
          <p>
            {result.ok
              ? 'New dates will show up here as soon as they’re announced.'
              : 'We couldn’t load the calendar right now. Please try again shortly.'}
          </p>
          {result.ok && <Link className="text-link" href={`/shows${query}#stay-in-loop`} prefetch={false}>Get show updates by email ↗</Link>}
        </div>
      )}
    </section>
  )
}
