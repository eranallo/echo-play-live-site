import Link from 'next/link'
import Image from 'next/image'
import { Suspense } from 'react'
import HomeUpcomingShows, { HomeUpcomingShowsLoading } from '@/components/HomeUpcomingShows'
import FanReviews from '@/components/FanReviews'
import LatestRecap from '@/components/LatestRecap'
import VenuesPlayed from '@/components/VenuesPlayed'
import CoreValues from '@/components/CoreValues'
import { Page } from '@/components/SiteParts'
import { bandsList } from '@/lib/bands'
import { performances } from '@/lib/public/performances.mjs'
import { bookingIncludes } from '@/lib/public/booking-pages.mjs'
import { HOME_HERO, HOME_PATHS, homeBandCards } from '@/lib/public/home-page.mjs'
import './home.css'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default function HomePage() {
  const bands = homeBandCards(bandsList)
  return (
    <Page className="scene-home">
      <section className="home-hero" aria-labelledby="home-title">
        <Image src={HOME_HERO.image} alt={HOME_HERO.imageAlt} fill priority fetchPriority="high" quality={60}
          sizes="(max-width: 1280px) 100vw, 1280px" style={{ objectFit: 'cover', objectPosition: HOME_HERO.imagePosition }} />
        <div className="home-hero-copy">
          <p className="eyebrow">{HOME_HERO.eyebrow}</p>
          <h1 id="home-title">{HOME_HERO.title}</h1>
          <p>{HOME_HERO.intro}</p>
          <div className="home-hero-actions">
            <Link className="button" href={HOME_PATHS.fans.href}>{HOME_PATHS.fans.label} <span aria-hidden="true">→</span></Link>
            <Link className="button home-hero-book" href={HOME_PATHS.bookers.href}>{HOME_PATHS.bookers.label} <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>

      <div className="home-paths shell">
        <Suspense fallback={<HomeUpcomingShowsLoading />}><HomeUpcomingShows /></Suspense>
        <section className="scene-panel home-path home-path-bookers" aria-labelledby="home-booking-heading">
          <div className="scene-section-bar">
            <h2 id="home-booking-heading">For venues & event planners</h2>
            <Link href="/press">Band kits →</Link>
          </div>
          <div className="home-path-body">
            <h3>Book a band for your stage.</h3>
            <p>Send us your date, venue and the kind of night you want. We’ll check the calendars and put together the right band for it.</p>
            <ul className="home-includes">
              {bookingIncludes.map(([title, detail]) => <li key={title}><strong>{title}</strong><span>{detail}</span></li>)}
            </ul>
            <div className="home-path-actions">
              <Link className="button" href={HOME_PATHS.bookers.href}>Start a booking inquiry <span aria-hidden="true">→</span></Link>
              <span className="inline-links">
                <Link href="/booking/venues-festivals">Venues & festivals ↗</Link>
                <Link href="/booking/private-corporate">Private & corporate ↗</Link>
              </span>
            </div>
          </div>
        </section>
      </div>

      <div className="home-values shell"><CoreValues /></div>

      <section className="home-bands shell" aria-labelledby="home-bands-heading">
        <div className="scene-section-bar"><h2 id="home-bands-heading">Our bands</h2><Link href="/bands">Meet the bands →</Link></div>
        <ul className="home-band-grid">
          {bands.map((band) => <li key={band.slug}>
            <Link className="home-band-card" href={band.href}>
              <span className="home-band-image">
                <Image src={band.image} alt="" fill sizes="(max-width: 380px) 92vw, (max-width: 1000px) 46vw, 300px" style={{ objectFit: 'cover' }} />
                <span className="scene-feature-tag">{band.kind}</span>
              </span>
              <span className="home-band-text">
                <strong>{band.name} <span aria-hidden="true">↗</span></strong>
                <small>{band.tagline}</small>
                {band.facts.length > 0 && <span className="home-band-facts">{band.facts.join(' · ')}</span>}
              </span>
            </Link>
          </li>)}
        </ul>
      </section>

      <div className="scene-columns shell">
        <aside className="scene-sidebar" aria-label="Get involved">
          <section className="scene-panel scene-community">
            <div className="scene-section-bar"><h2>Get involved</h2></div>
            <Link href="/requests"><span className="scene-action-icon" aria-hidden="true">♫</span><span><strong>What should we learn next?</strong><small>Request a song. Vote for your favorites.</small></span><span aria-hidden="true">›</span></Link>
            <Link href="/hub"><span className="scene-action-icon" aria-hidden="true">↗</span><span><strong>Keep up with the bands</strong><small>Official links, social pages & QR codes.</small></span><span aria-hidden="true">›</span></Link>
          </section>
          <section className="scene-panel scene-about">
            <div className="scene-section-bar"><h2>About us</h2><span>Fort Worth, TX</span></div>
            <div><h2>We’re musicians, too.</h2><p>Echo Play Live is run by players. We book the shows and sort out the details, so our bands can focus on the music and the venues and crews we work with get a band that shows up ready.</p><Link className="text-link" href="/about">Get to know Echo Play Live →</Link></div>
          </section>
        </aside>

        <div className="scene-main-column">
          <section className="scene-panel" aria-labelledby="live-heading">
            <div className="scene-section-bar"><h2 id="live-heading">From the stage</h2><span>Live performances</span></div>
            <div className="scene-live-grid">
              {Object.entries(performances).map(([slug, performance]) => <Link className="scene-live-card" href={`/bands/${slug}#watch`} key={slug}>
                <div className="scene-live-image"><Image src={performance.poster} alt={`${performance.band} performing at Granada Theater`} fill sizes="(max-width: 360px) 90vw, (max-width: 650px) 45vw, (max-width: 900px) 32vw, 470px" style={{objectFit:'cover'}} /><span className="scene-play" aria-hidden="true">▶</span></div>
                <div><h3>{performance.band} — “{performance.title}”</h3><p>{performance.venue}</p><span>Watch the full performance →</span></div>
              </Link>)}
            </div>
          </section>
          <Suspense fallback={null}><LatestRecap /></Suspense>
        </div>
      </div>
      <Suspense fallback={null}><VenuesPlayed /></Suspense>
      <FanReviews />
    </Page>
  )
}
