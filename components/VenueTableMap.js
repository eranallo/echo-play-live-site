'use client'
import { useState } from 'react'
import { sampleTables, sampleTicketPrice } from '@/lib/public/venue-services.mjs'

// A sample seating map to try. Nothing here is for sale and nothing is sent.
export default function VenueTableMap({ styles }) {
  const [picked, setPicked] = useState(6)
  const { seats } = sampleTables[picked]
  return (
    <>
      <div className={styles.map} role="group" aria-label="Sample table map">
        <span className={styles.stage}>Stage</span>
        {sampleTables.map((table, i) => (
          <button
            key={i}
            type="button"
            style={{ left: `${table.x}%`, top: `${table.y}%` }}
            aria-label={`Table ${i + 1}, seats ${table.seats}${table.taken ? ', taken' : ''}`}
            aria-pressed={i === picked}
            disabled={table.taken}
            onClick={() => setPicked(i)}
          >
            {i + 1}
          </button>
        ))}
      </div>
      <p className={styles.pick} aria-live="polite">
        <span>Table {picked + 1}, seats {seats}</span>
        <span>${seats * sampleTicketPrice}</span>
      </p>
    </>
  )
}
