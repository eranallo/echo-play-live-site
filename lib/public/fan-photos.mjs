import published from './fan-photos.json' with { type: 'json' }

// Fan photos that are cleared for the website, newest first. A photo only gets
// into fan-photos.json when the fan ticked the repost box on the upload form
// AND Evan approved it. See docs/FAN_PHOTOS.md.
export function getFanPhotos(slug, records = published) {
  if (!Object.hasOwn(records, slug)) return []
  return records[slug]
    .filter((photo) => photo.fanAgreed === true && photo.approvedOn)
    .map(({ src, width, height, alt, credit, show, date }) => ({ src, width, height, alt, ...(credit ? { credit } : {}), show, date }))
}

// The cleared photos from one night, for its after-show page.
export const getShowPhotos = (show, records = published) =>
  show.bands.flatMap((band) => getFanPhotos(band.slug, records).filter((photo) => photo.date === show.date))
