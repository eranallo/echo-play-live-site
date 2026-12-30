// Turns a show's write-up (the Event Description field in Airtable) into the
// parts a show page needs. The write-ups follow one format, shared with the
// Facebook event:
//
//   Saturday, January 30th. Elite live at Trees in Dallas, TX.
//
//   A paragraph or two about the night.
//
//   🤘 THE LINEUP 🤘
//
//   🔥 The English Channels (The Cure tribute)
//   A few sentences about them.
//
//   📅 EVENT DETAILS 📅
//   • Date: …
//
// The site keeps the paragraphs and the 🔥 acts. It skips the opening line and
// everything from EVENT DETAILS down, because the page already shows the date,
// times, ages and ticket button from their own fields. The one detail it reads
// is a plain "Cover: $10" or "Cover: No cover" line.
const MAX_LENGTH = 6000
const MAX_PARAGRAPHS = 4
const MAX_ACTS = 10
const ACT_MARK = '🔥'
const LINEUP_HEADING = /^[^\p{L}\p{N}]*(?:the\s+)?line-?up[^\p{L}\p{N}]*$/iu
const DETAILS_HEADING = /^[^\p{L}\p{N}]*event\s+details[^\p{L}\p{N}]*$/iu
const COVER_LINE = /^[^\p{L}\p{N}]*cover\s*:\s*(.+)$/iu
const OPENING_DATE =
  /^(?:(?:mon|tues|wednes|thurs|fri|satur|sun)day|january|february|march|april|may|june|july|august|september|october|november|december)\b[^\n]*\d/i

const paragraphs = (lines) =>
  lines
    .join('\n')
    .split(/\n\s*\n/)
    .map((part) => part.replace(/\s+/g, ' ').trim())
    .filter(Boolean)

// "Elite (Deftones tribute)" and "Elite - Deftones tribute" both give a name
// and a note.
function actHeading(line) {
  const text = line.replace(ACT_MARK, '').replace(/\s+/g, ' ').trim()
  const [, name, note] = text.match(/^(.+?)\s+[–—-]\s+(.+)$/) || text.match(/^(.+?)\s*\(([^()]+)\)$/) || [null, text, '']
  return { name: name.slice(0, 80).trim(), note: note.slice(0, 80).trim() }
}

// "$10" stays "$10", "No cover" becomes "Free". Anything longer, like an early
// price and a later one, is left out rather than cut down to something wrong.
function coverPrice(text) {
  if (/^(?:free|no cover|none|\$0)[.!]?$/i.test(text)) return 'Free'
  return text.match(/^\$[1-9]\d{0,2}(?:\.\d{2})?$/)?.[0] || ''
}

export function parseWriteUp(value) {
  if (typeof value !== 'string') return { about: [], acts: [] }
  const lines = value
    .slice(0, MAX_LENGTH)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ')
    .split('\n')
  const aboutLines = []
  const acts = []
  let section = 'about'
  let cover = ''
  for (const line of lines) {
    const text = line.trim()
    if (DETAILS_HEADING.test(text)) section = 'details'
    else if (section === 'details') cover ||= coverPrice(text.match(COVER_LINE)?.[1].trim() || '')
    else if (LINEUP_HEADING.test(text)) section = 'lineup'
    else if (text.startsWith(ACT_MARK)) {
      section = 'lineup'
      acts.push({ ...actHeading(text), lines: [] })
    } else if (section === 'lineup') acts.at(-1)?.lines.push(line)
    else aboutLines.push(line)
  }
  let about = paragraphs(aboutLines)
  if (about.length > 1 && OPENING_DATE.test(about[0])) about = about.slice(1)
  return {
    about: about.slice(0, MAX_PARAGRAPHS),
    acts: acts
      .filter((act) => act.name)
      .slice(0, MAX_ACTS)
      .map(({ name, note, lines: body }) => {
        const text = paragraphs(body).join(' ')
        return { name, ...(note ? { note } : {}), ...(text ? { text } : {}) }
      }),
    ...(cover ? { cover } : {}),
  }
}

const nameKey = (name) =>
  name
    .normalize('NFKD')
    .toLowerCase()
    .replace(/^the\s+/, '')
    .replace(/[^a-z0-9]+/g, '')

// The full bill, in the order the write-up lists it. Our own bands get their
// page address; one the write-up forgot is added at the end so it never
// disappears from its own show.
export function fullLineup(acts, bands) {
  if (!acts.length) return null
  const ours = new Map(bands.map((band) => [nameKey(band.name), band]))
  const seen = new Set()
  const lineup = []
  for (const act of acts) {
    const key = nameKey(act.name)
    if (!key || seen.has(key)) continue
    seen.add(key)
    const band = ours.get(key)
    lineup.push(band ? { ...act, name: band.name, slug: band.slug } : act)
  }
  for (const [key, band] of ours) if (!seen.has(key)) lineup.push({ name: band.name, slug: band.slug })
  return lineup
}
