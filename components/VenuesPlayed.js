import Image from 'next/image'
import { getVenuesPlayed } from '@/lib/public/venues-played.mjs'

// Stages our bands have played, pulled from completed shows in Airtable.
// Renders nothing if the list can't be loaded.
export default async function VenuesPlayed() {
  const { ok, withLogos, byName } = await getVenuesPlayed()
  if (!ok || withLogos.length + byName.length === 0) return null
  return (
    <section className="shell section-bottom venues-played" aria-labelledby="venues-played-title">
      <p className="eyebrow">Where our bands have played</p>
      <h2 className="section-title" id="venues-played-title">Stages we know.</h2>
      {withLogos.length > 0 && (
        <ul className="venue-logo-grid">
          {withLogos.map((venue) => (
            <li key={venue.name}>
              <Image src={venue.logo} alt={venue.name} width={200} height={200} sizes="120px" />
            </li>
          ))}
        </ul>
      )}
      {byName.length > 0 && (
        <p className="venue-name-list">
          Also: {byName.map((venue) => venue.name).join(' · ')}
        </p>
      )}
    </section>
  )
}
