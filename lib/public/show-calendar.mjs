import { showPath, showTitle } from './show-presentation.mjs'

const escapeText = (value) =>
  String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\r\n|\r|\n/g, '\\n')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
const timestamp = (value) =>
  new Date(value)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}Z$/, 'Z')

// RFC 5545 limits physical lines to 75 octets, including the continuation space.
function fold(line) {
  let output = '',
    size = 0
  for (const char of line) {
    const bytes = Buffer.byteLength(char)
    if (size + bytes > 75) {
      output += '\r\n '
      size = 1
    }
    output += char
    size += bytes
  }
  return output
}

function eventLines(show, now) {
  const url = `https://echoplay.live${showPath(show)}`
  const canceled = show.state === 'canceled'
  return [
    'BEGIN:VEVENT',
    `UID:${show.id}@echoplay.live`,
    `DTSTAMP:${timestamp(now)}`,
    show.startTime
      ? `DTSTART:${timestamp(show.startTime)}`
      : `DTSTART;VALUE=DATE:${show.date.replace(/-/g, '')}`,
    ...(show.startTime && show.endTime ? [`DTEND:${timestamp(show.endTime)}`] : []),
    `SUMMARY:${escapeText((canceled ? 'Canceled: ' : '') + showTitle(show) + (!show.startTime ? ' (time TBA)' : ''))}`,
    `LOCATION:${escapeText([show.venue.name, show.venue.address].filter(Boolean).join(', '))}`,
    `DESCRIPTION:${escapeText(`${canceled ? 'Canceled. ' : ''}${!show.startTime ? 'Date reminder only. Start time has not been announced. ' : ''}Check the event page for current details: ${url}`)}`,
    `URL:${url}`,
    `STATUS:${canceled ? 'CANCELLED' : 'CONFIRMED'}`,
    'END:VEVENT',
  ]
}

const calendarFile = (headerLines, shows, now) =>
  [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Echo Play Live//Public Shows//EN',
    'CALSCALE:GREGORIAN',
    ...headerLines,
    ...shows.flatMap((show) => eventLines(show, now)),
    'END:VCALENDAR',
  ]
    .map(fold)
    .join('\r\n') + '\r\n'

// One show, saved once ("Add to calendar" on a show page).
export const showCalendar = (show, now = new Date()) => calendarFile([], [show], now)

// A calendar people follow. Their calendar app comes back for it on its own
// schedule, so new dates, time changes and cancellations show up without them
// doing anything. Pass it only shows from getPublicShows(): that list is what
// keeps unpublished shows out.
export const followCalendar = (shows, name, now = new Date()) =>
  calendarFile(
    [
      'METHOD:PUBLISH',
      `X-WR-CALNAME:${escapeText(name)}`,
      'X-WR-TIMEZONE:America/Chicago',
      'REFRESH-INTERVAL;VALUE=DURATION:PT6H',
      'X-PUBLISHED-TTL:PT6H',
    ],
    shows,
    now,
  )
