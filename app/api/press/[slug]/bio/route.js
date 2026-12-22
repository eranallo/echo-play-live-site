import { bioText, getBandKit } from '@/lib/press/kit-content.mjs'
export async function GET(request, { params }) {
  const { slug } = await params
  const band = getBandKit(slug)
  if (!band) return new Response('Band not found', { status: 404 })
  return new Response(bioText(band), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Content-Disposition': `attachment; filename="${slug}-bio.txt"`,
      'Cache-Control': 'public, max-age=3600',
    },
  })
}
