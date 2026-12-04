import { memberPhotoResponse } from '@/lib/member-photos.mjs'

// Stable address for a musician photo. See lib/member-photos.mjs.
export const dynamic = 'force-dynamic'

export async function GET(_request, { params }) {
  return memberPhotoResponse(await params)
}
