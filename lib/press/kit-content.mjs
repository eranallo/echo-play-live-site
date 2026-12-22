// Public editorial content only. Source notes live in docs/BAND_KITS.md and docs/VOICE_AND_COPY.md.
// Keep private contacts, source-system IDs, rates and availability out of this file.
import kitMedia from './media.json' with { type: 'json' }
import fileSizes from './media-sizes.json' with { type: 'json' }
export const KIT_REVISION = '20261222-full-band'
export const KIT_EDITION = 'December 2026'
export const kitPdfPath = (slug) => `/api/press/${slug}?v=${KIT_REVISION}`
export const bandKits = [
  {
    slug: 'so-long-goodnight',
    name: 'So Long Goodnight',
    label: '2000s emo / pop punk / post-hardcore',
    headline: ['For the', 'Warped Tour crowd.'],
    intro:
      'My Chemical Romance, Taking Back Sunday, The Used and more. A full band playing the songs you grew up with.',
    bio: 'Formed in 2022, So Long Goodnight has grown from sold-out local brewery shows to performing for 2,000 people at Hurricane Alley. The Dallas-Fort Worth band plays 2000s emo, pop punk and post-hardcore from My Chemical Romance, Taking Back Sunday, The Used and more. SLGN combines attention to the original songs with the energy and crowd interaction this music calls for. The show is a natural fit for emo nights, festival lineups and private events. Echo Play Live handles booking and production coordination, working with your team on set length, sound, lighting and the details that make a show run well.',
    modifiedDate: '2026-12-22',
    catalogLinkLabel: 'View the song catalog',
    catalogLinkNote: 'Browse songs, album artwork and Spotify links.',
    soundTitle: 'A few names you’ll recognize.',
    sound: [
      'My Chemical Romance',
      'Taking Back Sunday',
      'The Used',
      'Senses Fail',
      'Hawthorne Heights',
    ],
    soundNote:
      'A sample of the artists we cover. Browse the catalog, then talk with us about the songs and set length for your event.',
    features: [
      ['Since 2022', 'From sold-out local brewery shows to performing for 2,000 people at Hurricane Alley.'],
      ['The performance', 'Attention to the songs and transitions, with the energy and crowd interaction this music calls for.'],
      [
        'Booking support',
        'Echo Play Live coordinates the date, set length and production details with your team.',
      ],
    ],
    shortBio: 'So Long Goodnight is a DFW cover band playing the emo and pop punk we all grew up on. My Chemical Romance, Fall Out Boy, Paramore, Taking Back Sunday, The All-American Rejects and more. We play the songs people know every word to, and we play them like they deserve.',
    billing: 'So Long Goodnight · 2000s emo and pop punk',
    playingSince: '2022',
    setLength: '3+ hour shows, with 100+ songs to choose from',
    lineup: [
      ['James Harrah', 'vocals'],
      ['Robin Ranallo', 'vocals'],
      ['Paul Seidler', 'guitar'],
      ['Evan Ranallo', 'guitar'],
      ['Kevin Scott', 'bass'],
      ['Irfan Malik', 'drums'],
    ],
    stages: ['Texas Live!', 'Hurricane Alley', 'The District at Willow Park', 'Haltom Theater', 'The Revel'],
    bookingEmail: 'slgn@echoplay.live',
    color: '#A33157',
    coverPosition: 'center 42%',
    logoStyle: 'stacked',
    social: {
      Facebook: 'https://www.facebook.com/slgnband',
      Instagram: 'https://www.instagram.com/slgnband',
    },
  },
  {
    slug: 'the-dick-beldings',
    name: 'The Dick Beldings',
    label: '90s rock / alternative / grunge',
    headline: ['Your 90s playlist,', 'live.'],
    intro:
      '90s alternative and grunge from a Fort Worth band that has been at this for more than a decade.',
    bio: "The Dick Beldings have been playing 90s alternative rock and grunge for more than a decade. Rooted in Fort Worth, the band covers Stone Temple Pilots, Nirvana, Sublime, Weezer and more, giving bookers a recognizable mix that moves between heavier songs and familiar sing-alongs. The repertoire suits a 90s night, festival bill or private event built around the era. Years on local stages give the band experience bringing that music to a live audience. Echo Play Live handles booking and production coordination, working with your team on the set, schedule and technical details.",
    modifiedDate: '2026-12-22',
    catalogLinkLabel: 'View the song catalog',
    catalogLinkNote: 'Browse songs, album artwork and Spotify links.',
    soundTitle: "A few names you’ll recognize.",
    sound: ['Stone Temple Pilots', 'Sublime', 'Weezer', 'Nirvana', 'Green Day', 'Foo Fighters'],
    soundNote: "A sample of the artists we cover. Browse the catalog, then ask about the set for your event.",
    features: [
        [
            "Fort Worth roots",
            "More than a decade of playing 90s rock, with roots in the local bar scene."
        ],
        [
            "A recognizable repertoire",
            "Alternative rock and grunge, from Stone Temple Pilots and Nirvana to Sublime and Weezer."
        ],
        [
            "Booking support",
            "Echo Play Live coordinates the date, set length and production details with your team."
        ]
    ],
    shortBio: 'The Dick Beldings are a 90s cover band from Fort Worth, together for more than 10 years. We play Nirvana, Stone Temple Pilots, Sublime, Weezer, Green Day, Foo Fighters and more. If you grew up on 90s rock, you’ll know these songs.',
    billing: 'The Dick Beldings · 90s rock and alternative',
    playingSince: 'Together for 10+ years',
    setLength: 'Up to 3 hours',
    lineup: [
      ['Aaron Allen', 'vocals'],
      ['Paul Seidler', 'guitar'],
      ['Matt Swancy', 'guitar'],
      ['Evan Ranallo', 'bass'],
      ['Michael Harper', 'drums'],
    ],
    stages: ['Texas Live!', 'Panther Island Pavilion', 'Magnolia Motor Lounge', 'TUPPS Brewery', 'O’Sheas'],
    bookingEmail: 'dickbeldings@echoplay.live',
    color: '#AD292D',
    coverPosition: 'center 25%',
    logoStyle: 'badge',
    social: {
      Facebook: 'https://www.facebook.com/TheDickBeldings',
      Instagram: 'https://www.instagram.com/thedickbeldings',
    },
  },
  {
    slug: 'jambi',
    name: 'Jambi',
    label: 'TOOL tribute / progressive metal',
    headline: ['A TOOL tribute', 'from DFW.'],
    intro:
      'TOOL’s music takes work. Jambi puts in the rehearsal time to get the rhythms, dynamics and feel right.',
    bio: "Jambi is a Dallas-Fort Worth TOOL tribute with years of rehearsal and live performance behind it, including appearances at Granada Theater and Legacy Hall. The band works through the intricate rhythms, dynamics and transitions that make TOOL’s music demanding to perform. The quieter passages receive the same care as the heavy sections, giving the set room to build. For bookers planning a dedicated tribute night or a progressive-metal bill, Jambi brings a focused show around TOOL’s catalog. Echo Play Live coordinates booking and production with your team. Watch the Granada performance and explore the repertoire to assess the fit for your event.",
    modifiedDate: '2026-12-22',
    catalogLinkLabel: 'View the song catalog',
    catalogLinkNote: 'Browse songs, album artwork and Spotify links.',
    soundTitle: 'Getting the songs right.',
    sound: [
      'Intricate rhythms and time changes',
      'Long songs with room to build',
      'Quiet passages and heavy riffs',
    ],
    soundNote: "Watch the live performance and explore the catalog. We’ll work through the set and production with your team.",
    features: [
        [
            "Attention to the detail",
            "Rehearsal focuses on TOOL’s rhythms, transitions and dynamics, including the quieter passages."
        ],
        [
            "See the band on stage",
            "The Granada Theater performance gives bookers a direct look at the live show."
        ],
        [
            "Booking support",
            "Echo Play Live coordinates the lineup, show length and production requirements with your team."
        ]
    ],
    shortBio: 'Jambi is a TOOL tribute from Dallas-Fort Worth. We put in the rehearsal time to get the rhythms, dynamics and atmosphere right, from the crushing riffs to the quiet parts. It’s a show built for true TOOL fans.',
    billing: 'Jambi · A tribute to TOOL',
    tributeTo: 'TOOL',
    playingSince: '2019, with 50+ shows',
    setLength: 'Up to 3 hours',
    lineup: [
      ['Josh Miller', 'vocals'],
      ['Evan Ranallo', 'guitar'],
      ['Kevin Scott', 'bass'],
      ['Kenny Koulabouth', 'drums'],
      ['Patrick McLemore', 'visuals'],
    ],
    stages: ['Granada Theater', 'Legacy Hall', 'Beer City Music Hall', 'Ozark Music Hall', 'Haltom Theater'],
    bookingEmail: 'jambi@echoplay.live',
    color: '#9C4B37',
    coverPosition: 'center 45%',
    logoStyle: 'wide',
    social: {
      Facebook: 'https://www.facebook.com/JambiToolTribute',
      YouTube: 'https://www.youtube.com/@JambiLive',
    },
  },
  {
    slug: 'elite',
    name: 'Elite',
    label: 'Deftones tribute / alternative metal',
    headline: ['A Texas tribute', 'to Deftones.'],
    intro:
      'A Fort Worth band playing Deftones since 2017, from the heavy riffs to the quieter, atmospheric songs.',
    bio: "Elite has been performing Deftones’ music since 2017. Based in Fort Worth, the band brings years of tribute experience to a show that gives equal attention to heavy riffs, atmospheric textures and the changes between them. Its stage history includes Granada Theater in Dallas and O’Sheas in Hurst. For venues and talent buyers, Elite offers a dedicated Deftones show for tribute nights, alternative-metal bills and private events. The Granada performance gives a direct look at the band on stage. Echo Play Live handles booking and production coordination, working with your team on the set length and technical requirements.",
    modifiedDate: '2026-12-22',
    catalogLinkLabel: 'View the song catalog',
    catalogLinkNote: 'Browse songs, album artwork and Spotify links.',
    soundTitle: 'Both sides of Deftones.',
    sound: [
      'Heavy riffs and quiet passages',
      'Alternative metal and shoegaze',
      'The changes that make the songs work',
    ],
    soundNote: "Watch the live performance and explore the catalog. We’ll work through the set and production with your team.",
    features: [
        [
            "Performing since 2017",
            "A Fort Worth tribute with years of live experience playing Deftones."
        ],
        [
            "Heavy and atmospheric",
            "The quieter textures and changes receive the same attention as the heavy riffs."
        ],
        [
            "Booking support",
            "Echo Play Live coordinates the lineup, show length and production requirements with your team."
        ]
    ],
    shortBio: 'Elite is a Fort Worth tribute to Deftones, playing their music live since 2017. We cover the heavy riffs, the quieter atmospheric songs and everything in between.',
    billing: 'Elite · A Texas tribute to Deftones',
    tributeTo: 'Deftones',
    playingSince: '2017',
    setLength: 'Up to 3 hours',
    lineup: [
      ['James Harrah', 'vocals'],
      ['Evan Ranallo', 'guitar'],
      ['Kevin Scott', 'bass'],
      ['Kenny Koulabouth', 'drums'],
    ],
    stages: ['Granada Theater', 'Come and Take It Live', 'Haltom Theater', 'O’Sheas', 'Pour Shack'],
    bookingEmail: 'elite@echoplay.live',
    color: '#9D3443',
    coverPosition: 'center 35%',
    logoStyle: 'wide',
    social: {
      Facebook: 'https://www.facebook.com/EliteDeftones',
      Instagram: 'https://www.instagram.com/elitedeftones',
      YouTube: 'https://www.youtube.com/@Elite-TributeToDeftones',
    },
  },
].map((kit) => {
  // Photographer names stay in media.json as an internal record. The kits don't show them.
  const { photos, pair, logos } = kitMedia[kit.slug]
  const sized = (file) => ({ file, ...fileSizes[`bands/${kit.slug}/${file}`] })
  const kitPhotos = photos.map((photo) => ({ ...photo, ...sized(photo.file) }))
  return {
    ...kit,
    photos: kitPhotos,
    // The first photo is always the full band. It's the one to use for announcements.
    bandPhoto: kitPhotos[0],
    photoPair: pair.map((file) => kitPhotos.find((photo) => photo.file === file)),
    logos: logos.map(({ file, formats, ...logo }) => ({
      ...logo,
      files: formats.map((format) => ({ format, ...sized(`logos/${file}.${format}`) })),
    })),
    pdfBytes: fileSizes[`kits/${kit.slug}.pdf`]?.bytes,
    packBytes: fileSizes[`packs/${kit.slug}.zip`]?.bytes,
  }
})
export const getBandKit = (slug) => bandKits.find((kit) => kit.slug === slug) || null
export const kitAssetPath = (slug, asset) => `/press/bands/${slug}/${asset}?v=${KIT_REVISION}`
export const kitPackPath = (slug) => `/press/packs/${slug}.zip?v=${KIT_REVISION}`
export const kitDownloadsPath = (slug) => `/press/${slug}/downloads`
// Easy to say, type and paste into an email: echoplay.live/epk/jambi
export const kitShortLink = (slug) => `echoplay.live/epk/${slug}`
// Saved files keep the band's name: jambi-band.jpg, elite-logo-white.png
export const downloadName = (slug, file) => `${slug}-${file.split('/').pop()}`
export const fileSize = (bytes) => {
  if (!bytes) return ''
  return bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`
}
export const lineupText = (kit) => kit.lineup.map(([name, part]) => `${name} (${part})`).join(', ')
// The basics a venue needs for a listing or an offer. Only settled, public facts belong here.
export const quickFacts = (kit) => [
  ['Style', kit.label],
  ['Based in', 'Dallas-Fort Worth, Texas'],
  ['Playing since', kit.playingSince],
  ['Lineup', lineupText(kit)],
  ['Set length', kit.setLength],
  ['Sound', 'Your system, or our own sound and engineer for an added fee'],
  ['Travel', 'Nationwide when the show makes sense'],
  ['Stages played', kit.stages.join(', ')],
]
// One text file for the bio download and the ZIP, so the two can't drift apart.
export const bioText = (kit) =>
  [
    kit.name,
    `SHORT BIO\n${kit.shortBio}`,
    `FULL BIO\n${kit.bio}`,
    `HOW TO LIST THE SHOW\n${kit.billing}`,
    `QUICK FACTS\n${quickFacts(kit).map(([label, value]) => `${label}: ${value}`).join('\n')}`,
    `LINKS\nhttps://echoplay.live/bands/${kit.slug}\n${Object.values(kit.social).join('\n')}`,
    `BOOKING\n${kit.bookingEmail}\nhttps://${kitShortLink(kit.slug)}`,
  ].join('\n\n') + '\n'
export const planningDetails = [
  ['Your event', 'Send us the date, venue, city and kind of event you’re planning.'],
  ['The set', 'Let us know how long you’d like us to play and any music you have in mind.'],
  [
    'Production',
    'We’ll discuss sound, lighting, stage space and load-in. Ask us for the current stage plot and input list.',
  ],
  [
    'Next steps',
    'We’ll check availability and work through travel, pricing and the booking details with you.',
  ],
]
