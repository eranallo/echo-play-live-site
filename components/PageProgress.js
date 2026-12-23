'use client'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'

// A thin bar across the top while the next page loads. Pages that read live
// data can take a moment on venue Wi-Fi, and a tap should never look ignored.
// This is a click signal rather than a loading.js file on purpose: a loading
// file makes missing shows and bands answer "200 OK" instead of "404".
const SHOW_AFTER_MS = 150
const GIVE_UP_AFTER_MS = 12000

export default function PageProgress() {
  const pathname = usePathname()
  const [startedFrom, setStartedFrom] = useState(null)
  const loading = startedFrom === pathname

  // Arriving anywhere ends the wait, so pressing Back can't bring the bar back.
  useEffect(() => setStartedFrom(null), [pathname])

  useEffect(() => {
    let show
    let giveUp
    const stop = () => {
      clearTimeout(show)
      clearTimeout(giveUp)
      setStartedFrom(null)
    }
    const onClick = (event) => {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target?.closest?.('a[href]')
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
      const url = new URL(link.href, window.location.href)
      if (url.origin !== window.location.origin || url.pathname === window.location.pathname) return
      if (url.pathname.startsWith('/api/') || /\.[a-z0-9]{2,5}$/i.test(url.pathname) || url.pathname.endsWith('/calendar')) return
      const from = window.location.pathname
      stop()
      show = setTimeout(() => { if (window.location.pathname === from) setStartedFrom(from) }, SHOW_AFTER_MS)
      giveUp = setTimeout(stop, GIVE_UP_AFTER_MS)
    }
    document.addEventListener('click', onClick)
    window.addEventListener('pageshow', stop)
    return () => {
      stop()
      document.removeEventListener('click', onClick)
      window.removeEventListener('pageshow', stop)
    }
  }, [])

  return loading ? <div className="page-progress" role="progressbar" aria-label="Loading page"><span /></div> : null
}
