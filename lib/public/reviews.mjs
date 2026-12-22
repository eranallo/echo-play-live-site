// Public Facebook recommendations inspected September 8, 2026.
// Exact excerpts from fans; no buyer role, star rating or aggregate rating implied.
// Leave `source` out when the post is no longer public, so nobody lands on a dead page.
// Shawnee Elise's post stopped being public by December 22, 2026.
export const fanReviews = Object.freeze([
  { band: 'the-dick-beldings', bandName: 'The Dick Beldings', author: 'Shawnee Elise',
    quote: 'These guys put on a killer show!' },
  { band: 'so-long-goodnight', bandName: 'So Long Goodnight', author: 'Chris Odom',
    quote: 'much higher energy than I expected- they played a great show in Bossier!',
    source: 'https://www.facebook.com/chris.odom.54011/posts/pfbid032o9JeZByndrDyvYXhwfKhYYYETHVGjZY34UT4NHZEZArbw71XRGc288r6pQsTxM1l' },
])
export const reviewsForBand = band => fanReviews.filter(review => !band || review.band === band)
