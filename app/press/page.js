import Link from 'next/link'
import Image from 'next/image'
import { Page, Intro } from '@/components/SiteParts'
import { bandKits, kitAssetPath, kitDownloadsPath } from '@/lib/press/kit-content.mjs'
import { FAQ_PRESS } from '@/lib/faqs'
export default function PressPage() {
  return (
    <Page section="press">
      <Intro
        eyebrow="For venues, promoters & media"
        title="Band kits."
      >
        <p>
          Need a bio, photo or logo for an upcoming show?
          <br />
          You can download them here, along with each band’s kit.
        </p>
      </Intro>
      <section className="shell section-bottom">
        <div className="scene-section-bar portal-module-heading"><h2>Pick a band</h2></div>
        <div className="press-kit-grid">
          {bandKits.map((kit) => (
            <article className="press-kit-card" key={kit.slug}>
              <Link
                href={`/press/${kit.slug}`}
                className="press-kit-image"
                aria-label={`Explore ${kit.name} band kit`}
              >
                <Image
                  src={kitAssetPath(kit.slug, kit.bandPhoto.file)}
                  alt={kit.bandPhoto.alt}
                  fill
                  sizes="(max-width: 650px) 90vw, (max-width: 900px) 65vw, (max-width: 1100px) 150px, 480px"
                  style={{ objectFit: 'cover', objectPosition: `${kit.bandPhoto.focus[0]}% ${kit.bandPhoto.focus[1]}%` }}
                />
              </Link>
              <div className="press-kit-copy">
                <p className="eyebrow">{kit.label}</p>
                <h2>{kit.name}</h2>
                <p>{kit.intro}</p>
                <div className="kit-actions">
                  <Link className="button" href={`/press/${kit.slug}`}>
                    Band kit
                  </Link>
                  <Link className="text-link" href={kitDownloadsPath(kit.slug)}>
                    Photos, logos & bio ↓
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="shell section-bottom">
        <h2 className="section-title">Echo Play Live logos</h2>
        <p className="text-body" style={{ marginBottom: 30 }}>
          The official seal, in black and white. Keep its proportions and leave clear space around
          it.
        </p>
        <div className="two-columns">
          {[
            ['white', 'White', true],
            ['black', 'Black', false],
          ].map(([color, label, dark]) => (
            <article key={color} className="content-panel">
              <div
                style={{
                  height: 180,
                  position: 'relative',
                  background: dark ? 'var(--night)' : 'transparent',
                  borderRadius: 2,
                  marginBottom: 22,
                }}
              >
                <Image
                  src={`/brand/epl-seal-${color}.svg`}
                  alt={`Echo Play Live ${label.toLowerCase()} logo`}
                  fill
                  sizes="300px"
                  style={{ objectFit: 'contain', padding: 28 }}
                />
              </div>
              <h2>{label}</h2>
              <div className="inline-links">
                <a href={`/brand/epl-seal-${color}.svg`} download>
                  SVG ↓
                </a>
                <a href={`/brand/epl-seal-${color}.png`} download>
                  PNG ↓
                </a>
              </div>
            </article>
          ))}
        </div>
        <a
          className="text-link"
          href="/brand/epl-logo-master.svg"
          download
          style={{ marginTop: 24 }}
        >
          Download original vector artwork · SVG ↓
        </a>
      </section>
      <section className="shell section-bottom">
        <h2 className="section-title">Band kit questions</h2>
        <div className="faq-list">
          {FAQ_PRESS.map((f) => (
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
