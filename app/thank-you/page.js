import Link from 'next/link'
import { Page, Intro } from '@/components/SiteParts'
import { PortalBox } from '@/components/PortalSidebar'
import InquiryConfirmation from '@/components/InquiryConfirmation'
import { BOOKING_EMAIL } from '@/lib/public/booking.mjs'
import { pageMetadata } from '@/lib/public/seo.mjs'

export const metadata = pageMetadata({ title: 'Thanks for Reaching Out', description: 'What happens after you send Echo Play Live a booking inquiry.', path: '/thank-you', noindex: true })

const nextSteps = [
  ['We check the calendar.', 'Evan reads every inquiry and looks at which band fits your date and crowd.'],
  ['We talk it through.', 'Sound, travel, set length and price all depend on the event, so we work those out with you.'],
  ['We confirm the show.', 'Sending an inquiry doesn’t lock in the date. Your booking is set once the details are settled and we’ve confirmed it with you.'],
]

export default function ThankYouPage() {
  return (
    <Page section="booking" sidebar={<aside className="portal-sidebar" aria-label="Booking contact"><PortalBox title="Booking desk">
      <h2>Need to add something?</h2>
      <p>Forgot a detail or need to change one? Send Evan an email.</p>
      <div className="direct-contact"><a href={`mailto:${BOOKING_EMAIL}`}>{BOOKING_EMAIL} ↗</a></div>
    </PortalBox></aside>}>
      <Intro eyebrow="Booking inquiries" title="Thanks for reaching out!">
        <p>We appreciate you thinking of us for your event.</p>
      </Intro>
      <section className="shell"><InquiryConfirmation /></section>
      <section className="shell section-bottom">
        <div className="scene-section-bar portal-module-heading"><h2>What happens next</h2></div>
        <div className="kit-planning-grid">{nextSteps.map(([title, copy], i) => <article key={title}><span>0{i + 1}</span><h3>{title}</h3><p>{copy}</p></article>)}</div>
      </section>
      <section className="shell section-bottom">
        <h2 className="section-title">While you wait</h2>
        <div className="button-row">
          <Link className="button" href="/shows">See us at a show →</Link>
          <Link className="text-link" href="/press">Look through the band kits →</Link>
        </div>
      </section>
    </Page>
  )
}
