'use client'
import { useState } from 'react'
import TrackedLink from './TrackedLink'
import { calendarFollowLinks } from '@/lib/public/calendar-feeds.mjs'
import { track } from '@/lib/track'

export default function CalendarFollow({ band }) {
  const links = calendarFollowLinks(band?.slug)
  const [copied, setCopied] = useState('')
  async function copy() {
    try {
      await navigator.clipboard.writeText(links.copy)
      setCopied('Link copied.')
      track('Calendar follow', { band: band?.slug })
    } catch {
      setCopied(links.copy)
    }
  }
  return (
    <section id="follow-calendar" className="shell section-bottom">
      <div className="scene-section-bar portal-module-heading"><h2>Follow our calendar</h2></div>
      <div className="content-panel calendar-follow">
        <h3>{band ? `Get ${band.name} dates on your phone.` : 'Get our dates on your phone.'}</h3>
        <p>
          Follow once and new shows land on your calendar after we announce them. If a time changes, that updates too.
        </p>
        <div className="button-row">
          <TrackedLink className="button" href={links.apple} event="Calendar follow" band={band?.slug}>iPhone or Mac calendar</TrackedLink>
          <TrackedLink className="button button-outline" href={links.google} target="_blank" rel="noopener noreferrer" event="Calendar follow" band={band?.slug}>Google Calendar ↗</TrackedLink>
          <button type="button" className="button button-outline" onClick={copy}>Copy the link</button>
        </div>
        <p className="form-note" role="status">{copied}</p>
        <p className="form-note">
          Google Calendar works best from a computer. After that, the dates show up in the app on your phone. Calendar apps check for changes on their own, so a new date can take up to a day.
        </p>
      </div>
    </section>
  )
}
