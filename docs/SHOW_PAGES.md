# Show pages

Each published show has its own page with a band photo, date, doors, start time, ages, buttons and a short description of each band.

## Web addresses

- Addresses read as band, venue and date: `/shows/jambi-legacy-hall-jan-29-2027`.
- They are built from Airtable each time, so changing the venue, date or lineup changes the address.
- Old addresses keep working. A coded address (`/shows/show_...`) forwards to the readable one. So does an address shared before a venue or lineup change, as long as one of its bands still plays that date. A changed date can't be followed, so that link shows "This show isn't on our calendar."
- The forward is temporary (307) on purpose. A permanent one would be remembered by browsers even after the address changed again.
- If one band has two shows at one venue on one day, both keep their coded addresses.
- The calendar file and tracking still use the coded id, so a saved calendar entry updates instead of doubling.

## Where the buttons come from

| Button | What it needs in the Airtable SHOWS table |
|---|---|
| Buy Tickets | The ticket link |
| Table Reservation | The table reservation link |
| RSVP on Facebook | The Facebook event link |
| Get directions | The venue's name and address |

Tickets come first and get the filled button. With no ticket or table link, the page tells people to check with the venue. When two bands share a bill, put the same links on both rows.

## Write-ups and the full lineup

Both come from the `Event Description` field in the Airtable SHOWS table, the same text used for the Facebook event. No extra fields to fill in.

- The opening paragraphs show under "About the show". The date line, the details list and the closing line are left off, because the page already has those facts.
- Each line starting with 🔥 is an act on the bill, in that order. `🔥 The English Channels (The Cure tribute)` shows the name with "The Cure tribute" beside it, and the text under it as the description.
- Acts that aren't ours show as "With The English Channels" in the shows list, on the show page and in Google's event details.
- If a write-up leaves out one of our own bands, the page adds it at the end.
- With no write-up, the page lists our bands with their usual descriptions.
- When two bands share a night, put the same text on both rows, or on just one. If the two rows differ, the page shows neither.
- A canceled show keeps its page but not its write-up.

The code is `lib/public/show-writeup.mjs`.

## The calendar fans follow

- `/calendar/echo-play-live.ics` has every published show. Each band has its own, like `/calendar/jambi.ics`.
- They read the same list as the Shows page, so an unpublished show can't appear. Unpublish a show and it drops off.
- Canceled shows stay on with "Canceled:" in front.
- Phones check for changes on their own schedule, from every few hours to about a day.
- If Airtable is down, the calendar returns an error instead of an empty list, so nobody's dates disappear.

## Photos

- The page uses each band's card photo (`lib/public/band-photos.mjs`).
- The picture shown when a link is shared uses `public/bands/<band>/hero-video-poster.jpg`.

The code is in `app/shows/[id]/` and `lib/public/show-presentation.mjs`. Tests are in `tests/public-shows/`. `npm run check:pages` (after a build) opens the pages with made-up shows.
