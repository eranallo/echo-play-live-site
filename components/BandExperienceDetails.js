'use client'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useId, useState } from 'react'
const Songs=dynamic(()=>import('./SongsSection'),{loading:()=> <p>Loading the song library…</p>})
const Discography=dynamic(()=>import('./TributeDiscographySection'),{loading:()=> <p>Loading the discography…</p>})
export default function BandExperienceDetails({band}) {
  const [open,setOpen]=useState(false), [view,setView]=useState('catalog')
  const id=useId()
  return <div className="band-listen">
    <h3>The songs we play.</h3>
    <p className="muted">What we play now and what we’ve played before, with album art and Spotify links.</p>
    <div className="band-catalog-actions">
      <button className="button" aria-expanded={open} aria-controls={id} onClick={()=>setOpen(!open)}>{open?'Close the songs ↑':'See the songs ↓'}</button>
      {!band.hidden&&<Link className="text-link" href={`/requests?band=${band.slug}`}>Request a song ↗</Link>}
    </div>
    {open&&<div className="music-library" id={id}>
      {band.tributeMode&&<div className="library-mode" role="group" aria-label="Choose a music library">
        <button type="button" aria-pressed={view==='catalog'} onClick={()=>setView('catalog')}>The songs we play</button>
        <button type="button" aria-pressed={view==='discography'} onClick={()=>setView('discography')}>Explore {band.tributeArtistName} albums</button>
      </div>}
      {view==='discography'?<Discography band={band}/>:<Songs band={band} defaultExpanded/>}
    </div>}
  </div>
}
