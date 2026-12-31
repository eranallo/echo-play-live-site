'use client'
import Link from 'next/link'
import { useRef, useState } from 'react'
import { BOOKING_EMAIL } from '@/lib/public/booking.mjs'
import { HELP_OPTIONS, SHOWS_A_MONTH, VENUE_FORM } from '@/lib/public/venue-services.mjs'
import { track } from '@/lib/track'

const empty = { venue: '', name: '', email: '', showsAMonth: '', website: '' }

export default function VenueInquiryForm({ styles }) {
  const [form, setForm] = useState(empty)
  const [help, setHelp] = useState([])
  const [state, setState] = useState('idle')
  const [error, setError] = useState('')
  const statusRef = useRef(null)
  const submissionId = useRef(null)
  const showStatus = () => requestAnimationFrame(() => statusRef.current?.focus())
  const update = (e) => {
    submissionId.current = null
    setForm({ ...form, [e.target.name]: e.target.value })
  }
  const toggle = (option) => {
    submissionId.current = null
    setHelp(HELP_OPTIONS.filter((item) => (item === option) !== help.includes(item)))
  }
  const emailLink = `mailto:${BOOKING_EMAIL}?subject=${encodeURIComponent(`Services for ${form.venue || 'our venue'}`)}&body=${encodeURIComponent(`Venue: ${form.venue}\nName: ${form.name}\nEmail: ${form.email}\nShows a month: ${form.showsAMonth || 'Not sure yet'}\nWhat would help most: ${help.join(', ') || 'Not sure yet'}\n`)}`

  async function submit(e) {
    e.preventDefault()
    if (state === 'sending') return
    setState('sending')
    setError('')
    try {
      submissionId.current ||= crypto.randomUUID()
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, help, form: VENUE_FORM, requestId: submissionId.current }),
        signal: AbortSignal.timeout(15000),
      })
      const data = await response.json()
      if (!response.ok || data.success !== true) throw new Error(data.error || 'We couldn’t send your message. Please try again.')
      track('Venue inquiry sent')
      setState('sent')
    } catch (err) {
      setState('error')
      setError(
        err.name === 'TimeoutError'
          ? 'We couldn’t confirm that your message was sent. Your details are still here. Try again or email Evan below.'
          : err.message || 'We couldn’t confirm that your message was sent. Your details are still here.',
      )
    }
    showStatus()
  }

  if (state === 'sent')
    return (
      <div className={styles.sent} role="status" tabIndex={-1} ref={statusRef}>
        <h3>Thanks for reaching out!</h3>
        <p>Your message is on its way to Evan. He’ll get back to you at <strong>{form.email}</strong> to set up a time to talk.</p>
      </div>
    )
  return (
    <form className={styles.form} onSubmit={submit} aria-label="Tell us about your venue">
      <fieldset className={styles.fields} disabled={state === 'sending'}>
        <div className="hp-field" aria-hidden="true">
          <label htmlFor="website">Website</label>
          <input id="website" name="website" value={form.website} onChange={update} tabIndex={-1} autoComplete="off" />
        </div>
        <label>Venue *<input name="venue" required maxLength={120} autoComplete="organization" value={form.venue} onChange={update} /></label>
        <label>Your name *<input name="name" required maxLength={80} autoComplete="name" value={form.name} onChange={update} /></label>
        <label>Email address *<input name="email" type="email" required maxLength={120} autoComplete="email" value={form.email} onChange={update} /></label>
        <label>Shows a month
          <select name="showsAMonth" value={form.showsAMonth} onChange={update}>
            <option value="">Not sure yet</option>
            {SHOWS_A_MONTH.map((count) => <option key={count}>{count}</option>)}
          </select>
        </label>
        <fieldset className={styles.help}>
          <legend>What would help most?</legend>
          {HELP_OPTIONS.map((option) => (
            <label key={option}><input type="checkbox" checked={help.includes(option)} onChange={() => toggle(option)} />{option}</label>
          ))}
        </fieldset>
      </fieldset>
      {error && (
        <div className={styles.error} ref={statusRef} role="alert" tabIndex={-1}>
          <p>{error}</p>
          <p><a href={emailLink}>Open an email draft instead</a></p>
        </div>
      )}
      <button className={`button ${styles.send}`} type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send'}</button>
      <p className={styles.fine}>* Required. <Link href="/privacy">Privacy details</Link></p>
    </form>
  )
}
