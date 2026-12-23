import { Page, Intro } from '@/components/SiteParts'
import { PortalBox } from '@/components/PortalSidebar'
import BookingForm from '@/components/BookingForm'
import { bandsList } from '@/lib/bands'
import { FAQ_CONTACT } from '@/lib/faqs'
import { BOOKING_EMAIL } from '@/lib/public/booking.mjs'
import Link from 'next/link'
export default async function ContactPage({ searchParams }) {
  const query = await searchParams
  const selected = bandsList.find((b) => b.slug === query?.band)?.name || ''
  const selectedEvent = ['Bar / Venue Show', 'Festival', 'Private Event', 'Corporate Event', 'Other'].includes(query?.event) ? query.event : ''
  return (
    <Page section="booking" sidebar={<aside className="portal-sidebar"><PortalBox title="Not sure which band?">
          <p>Tell us the music and the crowd, and we’ll point you to one.</p>
          <p><Link className="text-link" href="/bands#find-band">Find your band ↗</Link></p>
          <p>Prefer email? Send it straight to Evan.</p>
          <div className="direct-contact">
            <a href={`mailto:${BOOKING_EMAIL}`}>{BOOKING_EMAIL} ↗</a>
          </div>
        </PortalBox></aside>}>
      <Intro
        eyebrow="Booking inquiries"
        title={
          <>
            Let’s book
            <br />a show.
          </>
        }
      >
        <p>
          Tell us about your event. We’ll check the calendar and get back to you.
        </p>
      </Intro>
      <section className="shell booking-layout">
        <div className="scene-section-bar portal-module-heading"><h2>Your event</h2></div>
        <BookingForm
          initialBand={selected}
          initialEvent={selectedEvent}
          inquirySource={query?.source === 'band-chooser' ? 'Band chooser' : 'Contact page'}
          bands={bandsList.map((b) => ({ name: b.name, slug: b.slug }))}
        />

      </section>
      <section className="shell section-bottom">
        <h2 className="section-title">Common booking questions</h2>
        <div className="faq-list">
          {FAQ_CONTACT.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </Page>
  )
}
