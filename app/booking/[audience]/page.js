import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Page, Intro } from '@/components/SiteParts'
import FanReviews from '@/components/FanReviews'
import VenuesPlayed from '@/components/VenuesPlayed'
import { bookingPages, bandFits, bookingIncludes } from '@/lib/public/booking-pages.mjs'
import { pageMetadata } from '@/lib/public/seo.mjs'

export const dynamicParams = false
// The venues list comes from Airtable; rebuild the page once a day.
export const revalidate = 86400
export const generateStaticParams = () => Object.keys(bookingPages).map(audience => ({ audience }))
export async function generateMetadata({ params }) {
  const { audience } = await params
  const page = bookingPages[audience]
  return page ? pageMetadata({ title: page.title, description: page.description, path: `/booking/${audience}` }) : {}
}
export default async function BuyerPage({ params }) {
  const { audience } = await params
  const page = bookingPages[audience]
  if (!page) notFound()
  return <Page section="booking">
    <Intro eyebrow={page.eyebrow} title={page.headline}><p>{page.intro}</p></Intro>
    <section className="shell section-bottom">
      <div className="button-row">{page.eventTypes.map(([label, type]) => <Link key={type} href={`/contact?event=${encodeURIComponent(type)}`} className="button">Book a {label.toLowerCase()}</Link>)}</div>
    </section>
    <section className="shell section-bottom">
      <h2 className="section-title">Find your sound</h2>
      <div className="buyer-band-grid">{bandFits.map(([slug, name, sound, fit]) => <article key={slug} className="buyer-band-card">
        <p className="eyebrow">{sound}</p><h3>{name}</h3><p>{fit}</p>
        <div className="inline-links"><Link href={`/bands/${slug}`}>Meet the band</Link><Link href={`/press/${slug}`}>Band kit</Link></div>
      </article>)}</div>
    </section>
    <section className="shell section-bottom">
      <h2 className="section-title">What we can bring</h2>
      <ul className="booking-includes">{bookingIncludes.map(([title, body]) => <li key={title}><h3>{title}</h3><p>{body}</p></li>)}</ul>
    </section>
    <section className="shell section-bottom">
      <h2 className="section-title">How we get started</h2>
      <div className="kit-planning-grid">{page.steps.map(([title, body], i) => <article key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{body}</p></article>)}</div>
      <p className="form-note">We confirm availability, pricing and production for each event. Sending an inquiry doesn’t lock in the date.</p>
    </section>
    {page.servicesNote && <section className="shell section-bottom">
      <h2 className="section-title">{page.servicesNote.title}</h2>
      <p>{page.servicesNote.body} <Link className="text-link" href="/venue-services">Services for venues</Link></p>
    </section>}
    <VenuesPlayed />
    <FanReviews />
    <section className="shell section-bottom buyer-close"><h2 className="section-title">Want to see us first?</h2><p>Come out to a show, or watch us play on the band pages.</p><div className="button-row"><Link className="button" href="/shows">Find a show</Link><Link className="text-link" href="/contact">Book a band</Link></div></section>
  </Page>
}
