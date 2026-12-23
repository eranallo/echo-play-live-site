import Link from 'next/link'
import { getPublishedRecaps } from '@/lib/public/published-recaps'
export default async function LatestRecap({ compact = false }) {
  const result = await getPublishedRecaps()
  const recap = result.recaps[0]
  if (!recap) return null
  if (compact) return <Link className="hub-link" href={`/recaps/${recap.slug}`}><span><strong>Back at Granada</strong><small>Watch Elite & Jambi from July 10</small></span><span aria-hidden="true">↗</span></Link>
  return <Link href={`/recaps/${recap.slug}`}>More from Granada →</Link>
}
