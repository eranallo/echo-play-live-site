import { pageMetadata } from '@/lib/public/seo.mjs'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Page } from '@/components/SiteParts'
import TrackedLink from '@/components/TrackedLink'
import CopyText from '@/components/CopyText'
import KitFacts from '@/components/KitFacts'
import PerformanceVideo from '@/components/PerformanceVideo'
import { getPerformance } from '@/lib/public/performances.mjs'
import {
  bandKits,
  downloadName,
  fileSize,
  getBandKit,
  kitAssetPath,
  kitDownloadsPath,
  kitPackPath,
  kitPdfPath,
  kitShortLink,
} from '@/lib/press/kit-content.mjs'

export const dynamicParams = false
export function generateStaticParams() {
  return bandKits.map(({ slug }) => ({ slug }))
}
export async function generateMetadata({ params }) {
  const { slug } = await params
  const kit = getBandKit(slug)
  if (!kit) return { title: 'Band downloads not found' }
  return pageMetadata({
    title: `${kit.name} · Photos, Logos & Bio`,
    description: `Download ${kit.name} band photos, logos, short and full bios, and the band kit PDF. Quick facts and booking contact included.`,
    path: kitDownloadsPath(slug),
    image: `/social/${slug}.png`,
    imageAlt: kit.name,
  })
}

const pixels = ({ width, height }) => `${width} × ${height}`

export default async function BandDownloadsPage({ params }) {
  const { slug } = await params
  const kit = getBandKit(slug)
  if (!kit) notFound()
  const performance = getPerformance(slug)
  const [bandPhoto, ...morePhotos] = kit.photos
  const photoLink = (photo, className) => (
    <TrackedLink
      className={className}
      href={kitAssetPath(slug, photo.file)}
      event="Photo download"
      band={slug}
      download={downloadName(slug, photo.file)}
      aria-label={`Download photo: ${photo.label}`}
    >
      Download JPG ↓
    </TrackedLink>
  )
  return (
    <Page section="kit" band={kit}>
      <section className="shell section-bottom downloads-intro">
        <Link className="text-link" href={`/press/${slug}`}>
          ← {kit.name} band kit
        </Link>
        <p className="eyebrow">For venues, promoters & media</p>
        <h1>{kit.name} downloads</h1>
        <p>
          Everything you need to announce the show: band photos, logos, a short and full bio, and
          the band kit. Take it all at once or grab just what you need.
        </p>
        <div className="kit-actions">
          <TrackedLink className="button" href={kitPackPath(slug)} event="Press pack download" band={slug} download={`${slug}-press-pack.zip`}>
            Download everything · ZIP, {fileSize(kit.packBytes)} ↓
          </TrackedLink>
          <TrackedLink className="text-link" href={kitPdfPath(slug)} event="Press download" band={slug} download>
            Band kit · PDF, {fileSize(kit.pdfBytes)} ↓
          </TrackedLink>
        </div>
        <CopyText text={`https://${kitShortLink(slug)}`} label={`Copy this page’s link: ${kitShortLink(slug)}`} done="Link copied." />
      </section>
      <nav className="shell kit-jump-links" aria-label="Download sections">
        <a href="#photos">Photos</a>
        <a href="#logos">Logos</a>
        <a href="#bio">Bios</a>
        <a href="#facts">Quick facts</a>
        {performance && <a href="#watch">Live video</a>}
        <a href="#booking">Booking</a>
      </nav>
      <section id="photos" className="shell section-bottom">
        <h2 className="section-title">Photos</h2>
        <figure className="download-photo download-photo-lead">
          <div style={{ aspectRatio: `${bandPhoto.width} / ${bandPhoto.height}` }}>
            <Image src={kitAssetPath(slug, bandPhoto.file)} alt={bandPhoto.alt} fill priority sizes="(max-width: 650px) 92vw, 900px" />
          </div>
          <figcaption>
            <span>
              <strong>{bandPhoto.label}</strong>
              <small>{bandPhoto.detail}. {pixels(bandPhoto)} pixels, {fileSize(bandPhoto.bytes)}. Use this one for announcements.</small>
            </span>
            {photoLink(bandPhoto, 'button')}
          </figcaption>
        </figure>
        <div className="download-photo-grid">
          {morePhotos.map((photo) => (
            <figure className="download-photo" key={photo.file}>
              <div>
                <Image
                  src={kitAssetPath(slug, photo.file)}
                  alt={photo.alt}
                  fill
                  sizes="(max-width: 650px) 92vw, 440px"
                  style={{ objectFit: 'cover', objectPosition: `${photo.focus[0]}% ${photo.focus[1]}%` }}
                />
              </div>
              <figcaption>
                <span>
                  <strong>{photo.label}</strong>
                  <small>{photo.detail}. {pixels(photo)}, {fileSize(photo.bytes)}</small>
                </span>
                {photoLink(photo, 'text-link')}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
      <section id="logos" className="shell section-bottom">
        <h2 className="section-title">Logos</h2>
        <p className="form-note">
          Every logo has a clear background. Please keep the shape and colors as they are.
          {kit.logos.some(({ files }) => files.some(({ format }) => format === 'svg')) && ' Use SVG for print, banners and big screens.'}
        </p>
        <div className="download-logo-grid">
          {kit.logos.map(({ label, on, files }) => (
            <article key={label}>
              <div className={`download-logo-tile download-logo-on-${on}`}>
                <Image src={kitAssetPath(slug, files[0].file)} alt={`${kit.name} logo, ${label.toLowerCase()}`} fill sizes="300px" />
              </div>
              <strong>{label}</strong>
              <div className="inline-links">
                {files.map(({ file, format, bytes }) => (
                  <TrackedLink
                    key={file}
                    href={kitAssetPath(slug, file)}
                    event="Logo download"
                    band={slug}
                    download={downloadName(slug, file)}
                    aria-label={`Download ${label} logo as ${format.toUpperCase()}`}
                  >
                    {format.toUpperCase()}, {fileSize(bytes)} ↓
                  </TrackedLink>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>
      <section id="bio" className="shell section-bottom">
        <h2 className="section-title">Bios</h2>
        <div className="download-bios">
          <article>
            <h3>Short bio</h3>
            <p>{kit.shortBio}</p>
            <CopyText text={kit.shortBio} label="Copy short bio" />
          </article>
          <article>
            <h3>Full bio</h3>
            <p>{kit.bio}</p>
            <CopyText text={kit.bio} label="Copy full bio" />
          </article>
        </div>
        <TrackedLink className="text-link" href={`/api/press/${slug}/bio`} event="Bio download" band={slug} download>
          Download both bios and quick facts · text file ↓
        </TrackedLink>
      </section>
      <section id="facts" className="shell section-bottom">
        <h2 className="section-title">Quick facts</h2>
        <KitFacts kit={kit} />
      </section>
      {performance && <PerformanceVideo performance={performance} slug={slug} />}
      <section id="booking" className="shell section-bottom">
        <h2 className="section-title">Booking and production</h2>
        <p>
          Need a stage plot, input list, live video or a different file? Email us with your show
          date and we’ll get you the right one.
        </p>
        <div className="kit-booking-bar">
          <div>
            <a href={`mailto:${kit.bookingEmail}`}>{kit.bookingEmail}</a>
          </div>
          <Link className="button" href={`/contact?band=${slug}`}>
            Start a booking inquiry ↗
          </Link>
        </div>
        <div className="inline-links download-social">
          <Link href={`/shows?band=${slug}`}>Announced shows ↗</Link>
          {Object.entries(kit.social).map(([label, url]) => (
            <a key={label} href={url} target="_blank" rel="noopener noreferrer">
              {label} ↗
            </a>
          ))}
        </div>
      </section>
    </Page>
  )
}
