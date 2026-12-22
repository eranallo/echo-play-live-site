import Link from 'next/link'
import { Page, Intro } from '@/components/SiteParts'
import { BOOKING_EMAIL } from '@/lib/public/booking.mjs'
import { pageMetadata } from '@/lib/public/seo.mjs'

export const metadata = pageMetadata({ title: 'Terms', description: 'The ground rules for using echoplay.live, including show information, booking inquiries, photo uploads and song requests.', path: '/terms' })

export default function TermsPage() {
  return (
    <Page section="terms">
      <Intro eyebrow="Website information" title="Terms of use.">
        <p>The ground rules for using echoplay.live. Last updated December 22, 2026.</p>
      </Intro>
      <section className="shell section-bottom text-body legal-copy">
        <h2 className="section-title">About these terms</h2>
        <p>Echo Play Live is based in Fort Worth, Texas, and runs this website for our four bands. By using the site, you agree to these terms. They cover the website only. When we book a show with you, the agreement for that show covers the show.</p>

        <h2 className="section-title">Shows and tickets</h2>
        <p>We work to keep the calendar right, but dates, times, lineups and venues can change, and shows can be canceled. Check with the venue before you make the trip.</p>
        <p>Tickets and table reservations are sold by the venue or its ticket company, not through this site. Their prices, rules and refund policies apply.</p>

        <h2 className="section-title">Booking inquiries</h2>
        <p>Sending an inquiry starts the conversation. It doesn’t hold a date or confirm a booking. A show is booked once we’ve settled the details and confirmed it with you.</p>

        <h2 className="section-title">Photos and videos you send us</h2>
        <p>Your photos and videos stay yours. When you send them, you’re telling us that you took them or have permission to share them with us. We’ll only repost them if you check the box that says we can.</p>
        <p>If you change your mind about reposting, email us. Please don’t send anything illegal or anything that invades someone’s privacy.</p>

        <h2 className="section-title">Song requests and votes</h2>
        <p>Vote for the songs you want to hear. We look at the picks, but we can’t promise a song will be played at a show. Songs you add may show on a public chart, so we may remove anything that doesn’t belong there.</p>

        <h2 className="section-title">Using our photos, logos and music</h2>
        <p>The band names, logos, photos, videos and writing on this site belong to Echo Play Live, our bands or the people who made them. You’re welcome to use the <Link href="/press">band kits</Link> to promote a show we’re playing or to write about our bands. Please keep the logos as they are. For anything else, ask us first.</p>

        <h2 className="section-title">The artists we cover</h2>
        <p>We play music by artists we love. Our bands aren’t connected to or endorsed by TOOL, Deftones or any other original artist we cover. Their names and songs belong to them.</p>

        <h2 className="section-title">Fair use of the site</h2>
        <p>Please don’t try to break into the site, overload it, send spam through our forms or pretend to be someone else.</p>

        <h2 className="section-title">Other websites</h2>
        <p>We link to ticket sellers, social media, music services and podcast apps. Those sites have their own terms, and we don’t control them.</p>

        <h2 className="section-title">No guarantees</h2>
        <p>We do our best to keep this site accurate and running, but we offer it as is and can’t promise it will always be available or free of mistakes. As far as the law allows, Echo Play Live isn’t responsible for losses that come from using the website.</p>

        <h2 className="section-title">Changes and questions</h2>
        <p>We may update these terms, and the date at the top will change when we do. Texas law applies to them. Our <Link href="/privacy">privacy page</Link> explains how we handle your information.</p>
        <p>Questions? Email <a href={`mailto:${BOOKING_EMAIL}`}>{BOOKING_EMAIL}</a>.</p>
      </section>
    </Page>
  )
}
