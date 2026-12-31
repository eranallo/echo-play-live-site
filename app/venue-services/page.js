import Image from 'next/image'
import Link from 'next/link'
import Nav from '@/components/Nav'
import Footer from '@/components/Footer'
import VenueInquiryForm from '@/components/VenueInquiryForm'
import VenueTableMap from '@/components/VenueTableMap'
import { kitAssetPath } from '@/lib/press/kit-content.mjs'
import { pageMetadata } from '@/lib/public/seo.mjs'
import { VENUE_PATH, firstSteps, problems, sampleBand, sampleNight, sampleSheet, sampleShows, sampleTicketPrice, sampleVenue, venueQuestions, weDo, youKeep } from '@/lib/public/venue-services.mjs'
import styles from './venue-services.module.css'

export const metadata = pageMetadata({
  title: 'Flyers, Ticket Pages & Show Prep for Venues',
  description: 'We make the flyers, ticket pages and Facebook events for your venue’s shows, send each band the details they need, and show you how every night did.',
  path: VENUE_PATH,
})

const dollars = (amount) => `$${amount.toLocaleString('en-US')}`
const best = Math.max(...sampleShows.map((show) => show.sales))
const total = sampleShows.reduce((sum, show) => sum + show.sales, 0)
const saturdays = sampleShows.filter((show) => show.date.startsWith('Sat')).reduce((sum, show) => sum + show.sales, 0)
const TalkButton = () => <a className="button" href="#talk">Tell us about your venue</a>
const Status = ({ ready, waiting }) => ready ? <span className={styles.ready}>Ready</span> : <span className={styles.waiting}>{waiting}</span>

// Drawn here on purpose: a sample flyer with no real photo, band or venue in it.
function Flyer({ wide = false }) {
  return (
    <div className={`${styles.flyer} ${wide ? styles.flyerWide : styles.flyerTall}`} role="img" aria-label={`Sample flyer for ${sampleBand}${wide ? ', sized for a Facebook event' : ''}`}>
      <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path fill="#2b4550" d="M0 0h400v400H0z" />
        {!wide && <circle cx="205" cy="232" r="88" fill="#efc47c" />}
        <path fill="#1b2f38" d="M0 238l70-34 62 26 74-40 78 44 60-24 56 28v162H0z" />
        <path fill="#11191d" d="M214 246h14l150 154H40z" />
        <path fill="#f5f0e8" d="M219 254h3l3 22h-7zM215 290h10l5 34h-18zM207 342h24l9 58h-40z" />
        <path fill="#0c1215" d="M301 300h8v100h-8z" />
        <path fill="#e2843c" d="M254 238h102v62H254z" />
        <path fill="#11191d" d="M266 262h50v-13l28 20-28 20v-13h-50z" />
      </svg>
      <b aria-hidden="true">{sampleBand}</b>
      {!wide && <span aria-hidden="true">Sat, March 13<br />8:00 PM, ${sampleTicketPrice}</span>}
    </div>
  )
}

export default function VenueServicesPage() {
  return (
    <>
      <Nav />
      <main id="main-content" tabIndex={-1} className={`public-page ${styles.page}`}>
        <section className={styles.hero}>
          <Image src={kitAssetPath('jambi', 'live-guitar.jpg')} width={3000} height={2000} sizes="(max-width: 820px) 100vw, 1080px" quality={75} priority fetchPriority="high"
            alt="Evan Ranallo playing guitar on stage with Jambi, lit from behind by white stage lights." />
          <div className={styles.heroCopy}>
            <h1><span>You book the bands.</span> <span>We get the shows ready.</span></h1>
            <p>We make the flyers, ticket pages and Facebook events, send each band the details they need, and show you how every night did.</p>
            <div className={styles.actions}><TalkButton /><a href="#show">See one show, start to finish</a></div>
          </div>
          <small>Evan on stage with Jambi, one of our own bands</small>
        </section>

        <section className={styles.section}>
          <h2>Sound familiar?</h2>
          <div className={styles.problems}>{problems.map((problem) => <p key={problem}>{problem}</p>)}</div>
          <p>None of it is hard. It just has to get done for every show, on top of running the place. That’s the part we take off your hands.</p>
        </section>

        <section id="show">
          <div className={styles.lead}>
            <h2>One show, start to finish</h2>
            <p>Follow a Saturday at {sampleVenue} to see what you’d get. The venue, bands and numbers are sample data, shown for display purposes.</p>
          </div>

          <article className={styles.step}>
            <div className={styles.words}>
              <h3>Every date in one place</h3>
              <p>You tell us who’s playing. We keep the booking sheet filled in, so you can see which shows are ready and which ones are waiting on something.</p>
            </div>
            <div className={`${styles.picture} ${styles.onSlate}`}>
              <div className={`${styles.paper} ${styles.sheet}`}>
                <table>
                  <caption>March at {sampleVenue}</caption>
                  <thead><tr><th scope="col">Date</th><th scope="col">Band</th><th scope="col">Flyer</th><th scope="col">Tickets</th></tr></thead>
                  <tbody>{sampleShows.map((show) => (
                    <tr key={show.date} className={show.band === sampleBand ? styles.featured : undefined}>
                      <td>{show.date}</td><td>{show.band}</td>
                      <td><Status ready={show.flyer} waiting="Need photo" /></td>
                      <td><Status ready={show.tickets} waiting="Need price" /></td>
                    </tr>
                  ))}</tbody>
                </table>
              </div>
            </div>
          </article>

          <article className={styles.step}>
            <div className={styles.words}>
              <h3>A flyer, a ticket page and a Facebook event that all match</h3>
              <p>They have the same date, time and price, because the same people make all three. Flyers come in the sizes you need, and people can pick their table from a map.</p>
              <p>Go ahead and tap one.</p>
            </div>
            <div className={`${styles.picture} ${styles.onAmber}`}>
              <div className={styles.promo}>
                <div className={styles.flyers}>
                  <Flyer />
                  <div className={`${styles.paper} ${styles.event}`}><Flyer wide /><p>Saturday, March 13 at 8:00 PM<b>{sampleBand} at {sampleVenue}</b>Event, ${sampleTicketPrice}</p></div>
                </div>
                <div className={`${styles.paper} ${styles.tickets}`}>
                  <p className={styles.big}>{sampleBand}</p>
                  <p>Saturday, March 13 at 8:00 PM<br />{sampleVenue}, ${sampleTicketPrice}</p>
                  <VenueTableMap styles={{ map: styles.map, stage: styles.stage, pick: styles.pick }} />
                </div>
              </div>
            </div>
          </article>

          <article className={styles.step}>
            <div className={styles.words}>
              <h3>One clear sheet for the band</h3>
              <p>Load-in, sound, parking and your house rules, sent ahead of time. You and the band work from the same plan.</p>
            </div>
            <div className={`${styles.picture} ${styles.onStone}`}>
              <div className={`${styles.paper} ${styles.bandSheet}`}>
                <p className={styles.big}>{sampleBand}</p>
                <p>Saturday, March 13 at {sampleVenue}</p>
                <dl>{sampleSheet.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
                {/* Blank on purpose. The rest of a real sheet stays off the page. */}
                <i style={{ width: '88%' }} /><i style={{ width: '64%' }} /><i style={{ width: '76%' }} />
              </div>
            </div>
          </article>

          <article className={styles.step}>
            <div className={styles.words}>
              <h3>How the night did</h3>
              <p>Ticket, door and bar sales go into one sheet, so the good nights and the slow ones are easy to spot. We’ll also tell you what we’d try next, in plain English.</p>
            </div>
            <div className={`${styles.picture} ${styles.onNight}`}>
              <div className={styles.results}>
                <p className={styles.big}>The Detours had the best night so far</p>
                <p>Total sales by show, sample numbers</p>
                <ul className={styles.bars}>{sampleShows.map((show) => (
                  <li key={show.date} className={show.sales === best ? styles.top : undefined}>
                    <span>{show.band}<small>{show.date}</small></span>
                    <span><i style={{ width: `calc((100% - 66px) * ${(show.sales / best).toFixed(3)})` }} /><em>{dollars(show.sales)}</em></span>
                  </li>
                ))}</ul>
                <dl className={styles.totals}>{sampleNight.map(([label, amount]) => <div key={label}><dt>{label}</dt><dd>{dollars(amount)}</dd></div>)}</dl>
                <p className={styles.note}>Saturdays made about {Math.round((saturdays / total) * 100)}% of the sales from these six shows. We’d ask the Detours back first, and try Neon Casserole on a Friday to see if it helps.</p>
              </div>
            </div>
          </article>
        </section>

        <section className={`${styles.section} ${styles.split}`}>
          <h2>You still run your venue</h2>
          <div className={styles.columns}>
            <div><h3>What we take care of</h3><ul className={styles.two}>{weDo.map((item) => <li key={item}>{item}</li>)}</ul></div>
            <div><h3>What stays with you</h3><ul>{youKeep.map((item) => <li key={item}>{item}</li>)}</ul></div>
          </div>
          <p>We don’t run paid ads, take over your daily social media or work the show itself.</p>
          <TalkButton />
        </section>

        <section className={styles.section}>
          <h2>How we’d start</h2>
          <div className={styles.start}>{firstSteps.map(([title, copy]) => <div key={title}><h3>{title}</h3><p>{copy}</p></div>)}</div>
        </section>

        <section className={styles.us}>
          <Image src={kitAssetPath('elite', 'stage.jpg')} width={3000} height={2000} sizes="(max-width: 820px) 100vw, 750px" quality={75}
            alt="Elite on a large stage under red, yellow and green lights, with a crowd in front." />
          <div>
            <h2>We play these stages too</h2>
            <p>Echo Play Live is four bands out of DFW. We load in, sound check and play at venues ourselves, so we know what a band needs to hear before show day and what makes a venue easy to work with.</p>
            <p><Link href="/bands">Our bands</Link></p>
          </div>
        </section>

        <section className={`${styles.section} ${styles.faq}`}>
          <h2>Good questions</h2>
          <div>{venueQuestions.map(([question, answer], i) => <details key={question} open={i === 0}><summary>{question}</summary><p>{answer}</p></details>)}</div>
        </section>

        <section className={`${styles.section} ${styles.talk}`} id="talk">
          <div><h2>Tell us about your venue</h2><p>Your message goes to Evan, who’ll get back to you to set up a time to talk.</p></div>
          <VenueInquiryForm styles={{ form: styles.form, fields: styles.fields, help: styles.help, error: styles.error, send: styles.send, fine: styles.fine, sent: styles.sent }} />
        </section>
      </main>
      <Footer />
    </>
  )
}
