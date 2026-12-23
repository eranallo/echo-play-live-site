import { KIT_REVISION } from '../press/revision.mjs'

// The one photo that stands for a band on cards, side menus and QR pages.
// cover.jpg is a live shot of whoever was closest to the camera, so a band can
// name a better file from its kit. So Long Goodnight uses the full-band portrait.
const cardPhotos = Object.freeze({ 'so-long-goodnight': 'band.jpg' })

export const bandCardPhoto = (slug) =>
  `/press/bands/${slug}/${cardPhotos[slug] || 'cover.jpg'}?v=${KIT_REVISION}`
