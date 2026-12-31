import Link from 'next/link'
import BrandLogo from '@/components/BrandLogo'
import { BOOKING_EMAIL } from '@/lib/public/booking.mjs'
import { publicBandPresentation } from '@/lib/public/bands-presentation'
import { companySocial } from '@/lib/public/company-social.mjs'
export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-top">
        <div>
          <Link className="wordmark" href="/" aria-label="Echo Play Live home">
            <BrandLogo size={112} />
          </Link>
          <p>
            Thanks for supporting live music.
            <br />
            Come say hi at a show.
          </p>
          <span className="muted">Fort Worth, Texas · Est. 2023</span>
          <a className="footer-email" href={`mailto:${BOOKING_EMAIL}`}>{BOOKING_EMAIL}</a>
          <h2 className="footer-social-title">Follow Echo Play Live</h2>
          <ul className="footer-social">
            {Object.entries(companySocial).map(([name, url]) => (
              <li key={name}>
                <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Echo Play Live on ${name}`}>{name}</a>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>The bands</h2>
          {publicBandPresentation.map((b) => (
            <Link key={b.slug} href={`/bands/${b.slug}`}>
              {b.name}
            </Link>
          ))}
        </div>
        <div>
          <h2>Explore</h2>
          <Link href="/shows">Find a show</Link>
          <Link href="/about">Our story</Link>
          <Link href="/musicians">Meet the musicians</Link>
          <Link href="/podcast">Echo Play Podcast</Link>
          <Link href="/merch">Merch (coming soon)</Link>
          <Link href="/hub">Links & QR codes</Link>
          <Link href="/shows#stay-in-loop">Get show updates by email</Link>
        </div>
        <div>
          <h2>Let’s work together.</h2>
          <Link href="/contact">Book a band</Link>
          <Link href="/press">Band kits</Link>
          <Link href="/booking/venues-festivals">Venues & festivals</Link>
          <Link href="/booking/private-corporate">Private & corporate events</Link>
          <Link href="/venue-services">Services for venues</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </div>
      </div>
      <div className="shell footer-bottom">
        <span>© {new Date().getFullYear()} Echo Play Live.</span>
        <span>Quality. Hustle. Love for the show.</span>
      </div>
    </footer>
  )
}
