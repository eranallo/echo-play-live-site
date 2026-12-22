'use client'
import { useEffect, useState } from 'react'

const longDate = (date) =>
  new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(
    new Date(`${date}T12:00:00Z`),
  )

function answer(status, date, bandName) {
  const day = longDate(date)
  return {
    taken: `${bandName ? `${bandName} already has` : 'We already have'} a show on ${day}. If your date can move, tell us below. You can still send your inquiry and we’ll see what we can work out.`,
    maybe: `${day} might be tricky for us. Send your inquiry and we’ll check with everyone.`,
    open: `Nothing on ${bandName ? `${bandName}’s` : 'our'} calendar for ${day} so far. Send your inquiry and we’ll confirm it with you.`,
    past: `${day} has already passed. Take another look at the date.`,
  }[status]
}

// Looks up the picked date and says whether it's free. If the lookup fails it
// stays quiet: the form works the same with or without it.
export default function DateCheck({ date, band }) {
  const [result, setResult] = useState(null)
  const slug = band?.slug || ''
  const key = `${date}|${slug}`
  useEffect(() => {
    // Typing a year passes through 0002, 0020 and 0202 on the way to 2027.
    if (!/^20\d{2}-\d{2}-\d{2}$/.test(date)) return
    const controller = new AbortController()
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/availability?${new URLSearchParams({ date, band: slug })}`, { cache: 'no-store', signal: controller.signal })
        const data = await response.json()
        setResult({ key: `${date}|${slug}`, status: response.ok ? data.status : null })
      } catch {}
    }, 350)
    return () => {
      clearTimeout(timer)
      controller.abort()
    }
  }, [date, slug])
  const status = result?.key === key ? result.status : null
  const text = status ? answer(status, date, band?.name) : null
  return (
    <p className="date-check" role="status" data-status={text ? status : undefined}>
      {text}
    </p>
  )
}
