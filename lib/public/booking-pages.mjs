export const bookingPages = {
  'venues-festivals': {
    title: 'Tribute & Cover Bands for Venues and Festivals',
    eyebrow: 'For venues & festivals', headline: 'Let’s put a good night on the calendar.',
    description: 'Book DFW tribute and cover bands for your venue or festival. Compare our four bands, watch live performances and talk dates with Echo Play Live.',
    intro: 'A 90s night, an emo singalong or a heavy TOOL and Deftones bill. Tell us about your room and your crowd, and we’ll find the right fit.',
    eventTypes: [['Venue show', 'Bar / Venue Show'], ['Festival', 'Festival']],
    steps: [
      ['Start with the room', 'Send the date, venue, city and expected attendance. Still building the bill? Tell us which bands you have in mind.'],
      ['Work through the show', 'We’ll talk through set length, the schedule, sound and lighting, and what the venue and band each need to provide. You’ll get our current production requirements during the advance.'],
      ['Get the word out', 'Our band kits have logos, photos and bios ready for your event listing. Just confirm the show details with us before you announce the date.'],
    ],
    servicesNote: { title: 'Already have your bands?', body: 'We can help with the rest of your calendar too, from flyers and ticket pages to the details each band needs.' },
  },
  'private-corporate': {
    title: 'Cover & Tribute Bands for Private and Corporate Events',
    eyebrow: 'For private & corporate events', headline: 'Give your people a night of music they love.',
    description: 'Find a DFW cover or tribute band for your private party or corporate event. Explore 90s rock, emo, TOOL and Deftones with Echo Play Live.',
    intro: 'Planning a company party, a birthday or a night out with friends? Each of our bands has its own sound. Let’s find the one that fits your crowd.',
    eventTypes: [['Private event', 'Private Event'], ['Corporate event', 'Corporate Event']],
    steps: [
      ['Tell us who’s coming', 'Share your date, location, guest count and the music your group likes. A budget range helps us work through the options with you.'],
      ['Plan around your event', 'Let us know about speeches, dinner, timing and any venue sound limits. We’ll plan the set and breaks with you before anything is confirmed.'],
      ['Sort out the setup', 'Sound, lighting, stage space, power and load-in depend on the location. Tell us what’s already there, and we’ll figure out what else the show needs.'],
    ],
  },
}
export const bandFits = [
  ['the-dick-beldings', 'The Dick Beldings', '90s rock & alternative', 'For a crowd that wants to sing along with a mix of 90s favorites.'],
  ['so-long-goodnight', 'So Long Goodnight', '2000s emo & pop punk', 'For the people who still know every word to their favorite emo and pop punk songs.'],
  ['jambi', 'Jambi', 'A tribute to TOOL', 'A dedicated TOOL show for fans of the band and its music.'],
  ['elite', 'Elite', 'A tribute to Deftones', 'A dedicated Deftones show, from the heavy songs to the quieter moments.'],
]
// What every booking can include. Confirmed by Evan, Dec 4 2026. No prices on
// the site; budget stays a field on the inquiry form.
export const bookingIncludes = [
  ['Sets up to 3 hours', 'One long set or several with breaks. Got a special event that runs longer? Just ask.'],
  ['Our sound, if you need it', 'We can bring our own sound system and an engineer for an added fee.'],
  ['Anywhere in the country', 'We’re based in DFW and travel nationwide when the show makes sense.'],
]
