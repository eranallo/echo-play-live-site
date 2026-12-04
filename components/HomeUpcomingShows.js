import Link from 'next/link'
import { getPublicShows } from '@/lib/public/shows'
import ShowRow from './ShowRow'

// The fans' half of the home page: the next three published shows.
export default async function HomeUpcomingShows() {
  const result = await getPublicShows()
  const shows = result.shows.slice(0, 3)
  return (
    <section className="scene-panel home-path home-path-fans" aria-labelledby="home-shows-heading">
      <div className="scene-section-bar">
        <h2 id="home-shows-heading">Upcoming shows</h2>
        <Link href="/shows" prefetch={false}>All shows →</Link>
      </div>
      {shows.length ? (
        <div className="home-show-list">{shows.map((show) => <ShowRow key={show.id} show={show} />)}</div>
      ) : (
        <div className="home-path-body">
          <h3>{result.ok ? 'More dates are on the way.' : 'We couldn’t load the calendar.'}</h3>
          <p>{result.ok ? 'Sign up for updates and we’ll let you know when we’re playing.' : 'Please try the show calendar again shortly.'}</p>
        </div>
      )}
      <Link className="home-path-foot" href="/shows#stay-in-loop" prefetch={false}>
        <span aria-hidden="true">✉</span> Get new dates by email →
      </Link>
    </section>
  )
}

export function HomeUpcomingShowsLoading() {
  return (
    <section className="scene-panel home-path home-path-fans" aria-busy="true">
      <div className="scene-section-bar"><h2>Upcoming shows</h2><Link href="/shows" prefetch={false}>All shows →</Link></div>
      <p className="scene-loading">Checking the latest dates…</p>
    </section>
  )
}
