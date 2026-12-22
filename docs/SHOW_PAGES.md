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

## Photos

- The page uses each band's card photo (`lib/public/band-photos.mjs`).
- The picture shown when a link is shared uses `public/bands/<band>/hero-video-poster.jpg`.

The code is in `app/shows/[id]/` and `lib/public/show-presentation.mjs`. Tests are in `tests/public-shows/show-address.test.mjs`.
