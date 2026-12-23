import Image from 'next/image'
import { bandCardPhoto } from '@/lib/public/band-photos.mjs'

export default function ShowPhotos({ bands }) {
  return (
    <div className="event-photos" data-count={bands.length}>
      {bands.map((band) => (
        <div className="event-photo" key={band.slug}>
          <Image
            src={bandCardPhoto(band.slug)}
            alt={band.name}
            fill
            priority
            quality={60}
            sizes={bands.length === 1 ? '(max-width: 1100px) 100vw, 960px' : '(max-width: 1100px) 50vw, 480px'}
            style={{ objectFit: 'cover', objectPosition: 'center 30%' }}
          />
          {bands.length > 1 && <span aria-hidden="true">{band.name}</span>}
        </div>
      ))}
    </div>
  )
}
