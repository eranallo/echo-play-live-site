// Everything the venue services page says and shows.
//
// The venue, bands and numbers are invented, and must stay that way. Never put a
// real venue's shows, sales, contacts or paperwork here: this repository and the
// page are both public. See docs/VENUE_SERVICES.md.
export const VENUE_PATH = '/venue-services'
export const VENUE_FORM = 'venue-services'
export const VENUE_SOURCE = 'Venue services page'
export const SHOWS_A_MONTH = ['1 to 4', '5 to 8', '9 to 12', 'More than 12']
export const HELP_OPTIONS = ['Flyers', 'Ticket pages', 'Facebook events', 'Show sheets', 'Results']

export const problems = [
  'The flyer says 8:00, the ticket page says 9:00, and the Facebook event never went up.',
  'A band calls the day of the show to ask what time they can load in.',
  'Ticket sales are in one place, bar sales are in another, and nobody has put them together.',
]

export const sampleVenue = 'The Velvet Badger'
export const sampleBand = 'The Saturday Detours'
export const sampleShows = [
  { date: 'Fri 5', band: 'Mild Salsa Incident', sales: 3120, flyer: true, tickets: true },
  { date: 'Sat 6', band: 'Neon Casserole', sales: 5480, flyer: true, tickets: true },
  { date: 'Fri 12', band: 'Uncle Gary’s Boat', sales: 2640, flyer: false, tickets: true },
  { date: 'Sat 13', band: sampleBand, sales: 7350, flyer: true, tickets: true },
  { date: 'Fri 19', band: 'Extra Ranch Please', sales: 3900, flyer: true, tickets: false },
  { date: 'Sat 20', band: 'Dad’s Other Band', sales: 4760, flyer: false, tickets: false },
]
// The featured night. These three add up to its total above.
export const sampleNight = [['Tickets sold ahead', 960], ['Paid at the door', 540], ['Bar sales that night', 5850]]
export const sampleTicketPrice = 10
// x and y are percentages across and down the map.
export const sampleTables = [
  { x: 18, y: 32, seats: 2 }, { x: 38, y: 34, seats: 4, taken: true }, { x: 62, y: 34, seats: 4 }, { x: 82, y: 32, seats: 2, taken: true },
  { x: 15, y: 58, seats: 4 }, { x: 38, y: 60, seats: 6, taken: true }, { x: 62, y: 60, seats: 6 }, { x: 85, y: 58, seats: 4 },
  { x: 27, y: 84, seats: 4 }, { x: 50, y: 86, seats: 4, taken: true }, { x: 73, y: 84, seats: 4 },
]
export const sampleSheet = [['Load-in', '4:30 PM, back door'], ['Sound check', '5:30 PM'], ['Doors', '7:00 PM'], ['Show', '8:00 PM']]

export const weDo = ['Flyers', 'Ticket pages, table maps and FAQs', 'Facebook events', 'Show sheets for the bands', 'Finding out who’s bringing the sound', 'Keeping the booking sheet up to date', 'Results after each show', 'Suggestions for what to try next']
export const youKeep = ['Picking and booking the bands', 'Cover prices and band pay', 'Your staff, your door and your sound', 'The final say']

export const firstSteps = [
  ['We talk', 'Tell us how your shows run now and which parts eat up your week.'],
  ['We take a look', 'We check that people can find your shows, buy a ticket and pick a table, and that the details match everywhere.'],
  ['We do your next few shows', 'You’ll see how we work on real dates, then we can talk about what to add.'],
]

export const venueQuestions = [
  ['What does it cost?', 'It depends on how many shows you have and how much you want us to handle. Tell us about your venue and we’ll put together a price.'],
  ['Will you bring in bigger crowds?', 'We can’t promise that, and we’d be careful with anyone who does. We can make your shows easy to find and easy to buy a ticket for, and show you which ones worked.'],
  ['Do you book the bands?', 'No, that stays with you. If you’re looking for a band, we do have four of our own.'],
  ['Who sees our numbers?', 'You do, and we do. We don’t share one venue’s numbers with another. The figures on this page are sample data.'],
  ['What if a band makes its own flyer?', 'We’ll use it, and check that the date, time and price match everything else.'],
]
