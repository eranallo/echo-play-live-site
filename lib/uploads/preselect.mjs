import { validDateOnly } from '../public/shows-contract.mjs'

// Upload links can name the band and night: /upload?band=jambi&date=2027-01-09
export const uploadPath = (band, date) => `/upload?${band ? `band=${band}&` : ''}date=${date}`
export const uploadDate = (value) => (validDateOnly(value) ? value : '')

// The one show a link means. Two matches, or none, are left for the fan to pick.
export function preselectedShow(shows, band, date) {
  if (!date) return ''
  const matches = shows.filter((show) => show.date === date && (!band || show.bands.some(({ slug }) => slug === band)))
  return matches.length === 1 ? matches[0].id : ''
}
