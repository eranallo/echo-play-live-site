import Image from 'next/image'
import Link from 'next/link'
import { getFanPhotos } from '@/lib/public/fan-photos.mjs'
import { uploadsEnabled } from '@/lib/uploads/service.mjs'

const MAX_PHOTOS = 8

export function FanPhotoGrid({ photos }) {
  if (!photos.length) return null
  return (
    <div className="fan-photo-grid">
      {photos.map((photo) => (
        <figure key={photo.src}>
          <div><Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 650px) 45vw, 220px" style={{ objectFit: 'cover' }} /></div>
          <figcaption>{[photo.credit, photo.show].filter(Boolean).join(' · ')}</figcaption>
        </figure>
      ))}
    </div>
  )
}

export default function FanPhotos({ slug, name }) {
  const photos = getFanPhotos(slug).slice(0, MAX_PHOTOS)
  const canUpload = uploadsEnabled()
  if (!photos.length && !canUpload) return null
  return (
    <section id="fan-photos" className="shell section-bottom">
      <div className="scene-section-bar portal-module-heading"><h2>From your side of the stage</h2></div>
      <div className="content-panel">
        <FanPhotoGrid photos={photos} />
        {canUpload && (
          <>
            <h2>Got a good shot of {name}?</h2>
            <p>Send us your photos and videos from the show. If you say it’s okay to repost, yours could end up here.</p>
            <p><Link className="button" href={`/upload?band=${slug}`} prefetch={false}>Share your photos & videos ↑</Link></p>
          </>
        )}
      </div>
    </section>
  )
}
