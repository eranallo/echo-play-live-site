import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { getPublicShow } from '@/lib/public/show-detail'
import { showCardText } from '@/lib/public/show-presentation.mjs'

export const runtime = 'nodejs'
export const alt = 'Echo Play Live show'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const SLUG = /^[a-z0-9-]{1,60}$/

// The headliner's live shot (the band page's video poster, which has no text
// on it) when we have one; the share card still works without it.
async function bandPhoto(slug) {
  if (!SLUG.test(slug || '')) return null
  try {
    const data = await readFile(path.join(process.cwd(), 'public/bands', slug, 'hero-video-poster.jpg'))
    return `data:image/jpeg;base64,${data.toString('base64')}`
  } catch {
    return null
  }
}

export default async function ShowOpengraphImage({ params }) {
  const { id } = await params
  const [result, font, bodyFont, logo] = await Promise.all([
    getPublicShow(id).catch(() => ({ show: null })),
    readFile(path.join(process.cwd(), 'app/fonts/CabinetGrotesk-Bold.ttf')),
    readFile(path.join(process.cwd(), 'app/fonts/DMSans-Regular.ttf')),
    readFile(path.join(process.cwd(), 'public/brand/epl-seal-white.png')),
  ])
  const card = showCardText(result?.show)
  const played = result?.show?.state === 'played'
  const photo = await bandPhoto(result?.show?.bands?.[0]?.slug)
  const logoSrc = `data:image/png;base64,${logo.toString('base64')}`
  const bandSize = !card ? 72 : card.bands.length > 40 ? 50 : card.bands.length > 22 ? 62 : 80

  const render = withPhoto => new ImageResponse(
    <div style={{ width: '100%', height: '100%', display: 'flex', position: 'relative', background: '#11191D', color: '#F5F0E8', fontFamily: 'DM Sans' }}>
      {withPhoto && <img src={withPhoto} width={1200} height={630} style={{ position: 'absolute', top: 0, left: 0, objectFit: 'cover' }} alt="" />}
      <div style={{ position: 'absolute', top: 0, left: 0, width: 1200, height: 630, display: 'flex', background: withPhoto ? 'linear-gradient(90deg, rgba(17,25,29,0.95) 0%, rgba(17,25,29,0.78) 45%, rgba(17,25,29,0.2) 100%)' : '#11191D' }} />
      <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: '46px 56px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <img src={logoSrc} width={78} height={78} alt="" />
          <div style={{ display: 'flex', fontSize: 22, letterSpacing: '0.08em', color: card?.canceled ? '#B6B9B8' : '#EFC47C' }}>
            {card ? `${card.canceled ? 'CANCELED' : played ? 'THANK YOU' : 'LIVE'} · ${card.date}` : 'LIVE MUSIC THE WAY IT SHOULD FEEL'}
          </div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18, maxWidth: 900 }}>
          <div style={{ display: 'flex', fontFamily: 'Cabinet Grotesk', fontWeight: 700, fontSize: bandSize, lineHeight: 1.05, letterSpacing: '-0.02em', textDecoration: card?.canceled ? 'line-through' : 'none' }}>
            {card ? card.bands : 'Echo Play Live'}
          </div>
          <div style={{ display: 'flex', fontSize: 32, lineHeight: 1.3 }}>{card ? card.venue : 'Shows across Dallas–Fort Worth'}</div>
          {card && (
            <div style={{ display: 'flex', fontSize: 24, color: '#B6B9B8' }}>
              {played ? 'Got photos or videos from the show? Send them to us.' : [card.time, card.age].filter(Boolean).join(' · ')}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', fontSize: 22, color: '#EFC47C' }}>echoplay.live</div>
      </div>
    </div>,
    { ...size, fonts: [
      { name: 'Cabinet Grotesk', data: font.buffer.slice(font.byteOffset, font.byteOffset + font.byteLength), weight: 700, style: 'normal' },
      { name: 'DM Sans', data: bodyFont.buffer.slice(bodyFont.byteOffset, bodyFont.byteOffset + bodyFont.byteLength), weight: 400, style: 'normal' },
    ] },
  )
  try {
    const image = render(photo)
    return new Response(await image.arrayBuffer(), { headers: image.headers })
  } catch {
    const fallback = render(null)
    return new Response(await fallback.arrayBuffer(), { headers: fallback.headers })
  }
}
