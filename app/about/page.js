import Link from 'next/link'
import Image from 'next/image'
import { Page, Intro, BookingCta } from '@/components/SiteParts'
import CoreValues from '@/components/CoreValues'
export default function AboutPage() {
  return (
    <Page section="about">
      <Intro
        eyebrow="Echo Play Live · Est. 2023"
        title={
          <>
            Hi, we’re
            <br />
            Echo Play Live.
          </>
        }
      >
        <p>
          We’re based in Fort Worth, Texas, and we book four tribute and cover bands. We’re musicians
          ourselves, so we handle the business side and let our bands focus on playing.
        </p>
      </Intro>
      <section className="shell section-bottom">
        <div className="scene-section-bar portal-module-heading"><h2>From the stage</h2></div>
        <div className="fan-image" style={{ minHeight: 280 }}>
          <Image
            src="/bands/so-long-goodnight/feature.jpg"
            alt="So Long Goodnight sharing a live music moment with the audience"
            fill
            sizes="90vw"
            style={{ objectFit: 'cover' }}
          />
        </div>
      </section>
      <section className="shell section-bottom band-description">
        <h2>How we got here.</h2>
        <div className="text-body">
          <p>
            Evan Ranallo started Echo Play Live in 2023. Today we book So Long Goodnight, The Dick
            Beldings, Jambi and Elite. Each band has its own history and plays music its
            members love, from 90s alternative and 2000s emo to TOOL and Deftones.
          </p>
          <p>
            We know how much goes into a show before anyone takes the stage. So we rehearse, show up
            on time and keep the venue and production team in the loop. We want the crowd to have a
            great night, and we want the people putting it together to want us back. If we can’t do
            a show right, we’ll tell you up front.
          </p>
          <Link className="text-link" href="/musicians">
            Meet the musicians →
          </Link>
        </div>
      </section>
      <div className="shell section-bottom">
        <CoreValues id="about-values-heading" aside="Fort Worth, TX" />
      </div>
      <section className="shell section-bottom">
        <div className="content-panel">
          <p className="eyebrow">More from Evan & Aaron</p>
          <h2>Echo Play Podcast.</h2>
          <p>Evan Ranallo and Aaron Allen talk cover bands, tributes, and the DFW music scene.</p>
          <Link className="text-link" href="/podcast">
            Listen in →
          </Link>
        </div>
      </section>
      <BookingCta />
    </Page>
  )
}
