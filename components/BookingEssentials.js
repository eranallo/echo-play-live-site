import Link from 'next/link'

// The short version for a band's own page. The booking pages and the band kit
// carry the details, so this doesn't repeat them.
export default function BookingEssentials({ band }) {
  return (
    <section id="booking" className="shell section-bottom booking-essentials">
      <h2 className="section-title">Book {band.name}</h2>
      <p>
        One long set or several with breaks, whatever suits your night. We can use your sound
        system, or bring our own and an engineer for an added fee. We’re based in DFW and travel
        nationwide when the show makes sense.
      </p>
      <div className="booking-resource-row">
        <Link className="button" href={`/contact?band=${band.slug}`}>Book {band.name} ↗</Link>
        <Link className="text-link" href={`/press/${band.slug}`}>Band kit ↗</Link>
      </div>
    </section>
  )
}
