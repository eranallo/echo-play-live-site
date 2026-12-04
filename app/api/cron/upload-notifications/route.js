import { timingSafeEqual } from 'node:crypto'
import { retryUploadEmails } from '@/lib/uploads/notifications.mjs'
import { provisionUploadFolders } from '@/lib/uploads/provision.mjs'

export const runtime='nodejs'
export const dynamic='force-dynamic'
export const maxDuration=300
const headers={'Cache-Control':'private, no-store','X-Robots-Tag':'noindex, nofollow'}
export async function GET(request) {
  const secret=process.env.CRON_SECRET
  const received=Buffer.from(request.headers.get('authorization') || '')
  const expected=Buffer.from(`Bearer ${secret || ''}`)
  if(!secret || process.env.VERCEL_ENV!=='production' || received.length!==expected.length || !timingSafeEqual(received,expected))return Response.json({error:'Unauthorized'},{status:401,headers})
  // Daily, before evening shows: register "Fan uploads" folders for newly
  // published shows, then retry any upload emails. Each step fails on its own.
  let folders
  try {folders=await provisionUploadFolders();console.info('[uploads] folder setup',folders)}
  catch(error) {console.error('[uploads] folder setup unavailable',{code:/^[a-z_]+(?:_\d{3})?$/.test(error?.message || '')?error.message:'unavailable'});folders={error:'Folder setup unavailable'}}
  try {return Response.json({...await retryUploadEmails(),folders},{headers})}
  catch {console.error('[upload email] retry unavailable');return Response.json({error:'Retry unavailable',folders},{status:503,headers})}
}
