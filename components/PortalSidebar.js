import Image from 'next/image'
import Link from 'next/link'
import { publicBandPresentation } from '@/lib/public/bands-presentation'
import { bandCardPhoto } from '@/lib/public/band-photos.mjs'

export function PortalBox({ title, children, className = '' }) {
  return <section className={`portal-box ${className}`}>
    <div className="scene-section-bar"><h2>{title}</h2></div>
    <div className="portal-box-body">{children}</div>
  </section>
}

// A note only earns its place when it says something the page itself doesn't.
// Pages with nothing to add just get the band list (docs/VOICE_AND_COPY.md).
const notes = {
  help: ['Find your way', 'Try one of our bands, or see where we’re playing next.', 'Find a show →', '/shows'],
  bands: ['Not sure which one?', 'Tell us the music and the crowd, and we’ll point you to a band.', 'Find your band →', '#find-band'],
  press: ['Need something else?', 'For a stage plot, input list or more photos, tell us the show, how you’ll use it and when you need it.', 'eranallo@echoplay.live ↗', 'mailto:eranallo@echoplay.live'],
  booking: ['Prefer email?', 'Send Evan your date, venue and the music you have in mind.', 'eranallo@echoplay.live ↗', 'mailto:eranallo@echoplay.live'],
  episode: ['About the podcast', 'Evan Ranallo and Aaron Allen talk about playing in bands, working with venues and the DFW music scene.', '← All episodes', '/podcast'],
  merch: ['See us first', 'Come hang out at a show while we get merch sorted out.', 'Find a show →', '/shows'],
  upload: ['Before you send', 'Your files stay private. We only repost them if you say it’s okay.', 'How we handle your files →', '/privacy'],
  terms: ['Questions?', 'Not sure about something here? Get in touch with Evan.', 'eranallo@echoplay.live ↗', 'mailto:eranallo@echoplay.live'],
  privacy: ['Your information', 'Questions about a submission, your choices or your information? Get in touch with Evan.', 'eranallo@echoplay.live ↗', 'mailto:eranallo@echoplay.live'],
}
// These pages already list the four bands, or have nothing to do with them.
const noDirectory = ['bands', 'press', 'booking', 'privacy', 'terms', 'upload']

// Everything here leads off the page; the page's own menu covers what's on it.
function bandLinks({ slug }, section) {
  return section === 'kit'
    ? [['Meet the band', `/bands/${slug}`], ['All shows', `/shows?band=${slug}`], ['Links & QR code', `/${slug}`]]
    : [['Request a song', `/requests?band=${slug}`], ['Meet the musicians', '/musicians'], ['Band kit', `/press/${slug}`], ['Links & QR code', `/${slug}`]]
}

export default function PortalSidebar({ section = 'bands', band }) {
  const note = notes[section]
  return <aside className="portal-sidebar" aria-label={band ? `${band.name} information` : 'Page information'}>
    {band && <PortalBox title={`More from ${band.name}`}>
      <div className="portal-link-list">
        {bandLinks(band, section).map(([label, href]) => <Link key={href} href={href}>{label} <span aria-hidden="true">→</span></Link>)}
      </div>
    </PortalBox>}
    {!band && note && <PortalBox title={note[0]}>
      <p>{note[1]}</p><Link className="text-link" href={note[3]}>{note[2]}</Link>
    </PortalBox>}
    {!noDirectory.includes(section) && <PortalBox title={band ? 'Our other bands' : 'Our bands'}>
      <div className="portal-directory">{publicBandPresentation.filter(item => item.slug !== band?.slug).map(item => <Link key={item.slug} href={`/bands/${item.slug}`}>
        <Image src={bandCardPhoto(item.slug)} width={40} height={40} alt="" />
        <span>{item.name}</span><span aria-hidden="true">›</span>
      </Link>)}</div>
    </PortalBox>}
  </aside>
}
