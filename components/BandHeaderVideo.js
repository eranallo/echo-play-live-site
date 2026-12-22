'use client'

import { useEffect, useRef, useState } from 'react'

// Phones (900px wide or less) get the lighter 480p file when a band has one;
// everything else gets the 720p file. The first <source> that matches wins.
export const MOBILE_VIDEO_QUERY = '(max-width: 900px)'

// The band photo sits underneath and shows first. The video waits until the page
// has finished loading, then fades in once it is really playing, so it never
// competes with the photo for a slow phone connection.
export default function BandHeaderVideo({ src, mobileSrc, objectPosition }) {
  const videoRef = useRef(null)
  const [motionAllowed, setMotionAllowed] = useState(false)
  const [pageLoaded, setPageLoaded] = useState(false)
  const [started, setStarted] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setMotionAllowed(!preference.matches)
    update()
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (document.readyState === 'complete') {
      setPageLoaded(true)
      return
    }
    const loaded = () => setPageLoaded(true)
    window.addEventListener('load', loaded, { once: true })
    return () => window.removeEventListener('load', loaded)
  }, [])

  if (!motionAllowed || !pageLoaded || failed) return null

  function togglePlayback() {
    const video = videoRef.current
    if (!video) return
    if (video.paused) video.play().catch(() => setPlaying(false))
    else video.pause()
  }

  return (
    <>
      <video
        ref={videoRef}
        className={`band-header-video${started ? ' is-playing' : ''}`}
        style={{ objectPosition }}
        autoPlay
        muted
        loop
        playsInline
        preload="none"
        aria-hidden="true"
        onPlay={() => setPlaying(true)}
        onPlaying={() => setStarted(true)}
        onPause={() => setPlaying(false)}
        // A skipped <source> (the phone file on desktop) fires "error" too, and
        // React bubbles it here. Only the video's own error turns motion off.
        onError={(event) => {
          if (event.target === event.currentTarget) setFailed(true)
        }}
      >
        {mobileSrc && <source src={mobileSrc} type="video/mp4" media={MOBILE_VIDEO_QUERY} />}
        <source src={src} type="video/mp4" onError={() => setFailed(true)} />
      </video>
      <button
        type="button"
        className="band-header-motion"
        onClick={togglePlayback}
      >
        <span aria-hidden="true">{playing ? 'Ⅱ' : '▷'}</span>
        {playing ? 'Pause motion' : 'Play motion'}
      </button>
    </>
  )
}
