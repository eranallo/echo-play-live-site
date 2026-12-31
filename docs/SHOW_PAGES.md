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

Tickets come first and get the filled button. With no ticket or table link, the page gives the cover instead: "It's free to get in" or "It's $10 at the door." That comes from the `Cover:` line in the write-up's event details (`Cover: $10` or `Cover: No cover`). Without one, or with anything longer, it tells people to check with the venue. When two bands share a bill, put the same links on both rows.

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

## The morning after

At 6 AM Central the next morning, a show's page becomes a thank-you page at the same address. Nobody has to do anything.

- It says "Thank you, Mansfield." using the city in the venue's address, thanks any guest bands, and invites fans to send photos and videos. The button opens the upload form with that show already picked.
- It lists each band's next published show and links to the calendar fans can follow.
- The show drops off the Shows page, calendars and sitemap at the same moment. Until 6 AM it still counts as tonight, so the QR pages keep "Share tonight's photos" after midnight.
- For seven days, that band's QR page and the main one have a "Were you at Fat Daddys?" link to it.
- It's kept out of Google, so people searching find the next show instead.

**The recap link** comes from the Airtable SOCIAL POSTS table: Post Type "Show Recap", Linked Show set to that night, and the link to the post in `Public Post URL`. Instagram, Facebook, TikTok and YouTube links work. A post linked to more than one night is left off. No recap, no button.

**Fan photos** show up once approved. See `docs/FAN_PHOTOS.md`.

**If a show is called off,** set its status to Cancelled before 6 AM the next day, or the page will thank people for coming. Marking a show Payout or Completed on the night switches the page right away.

Only shows from January 1, 2027 on get one (`AFTER_SHOW_SINCE` in `lib/public/after-show.mjs`). Older show links say the show isn't on our calendar, as before.

## The calendar fans follow

- `/calendar/echo-play-live.ics` has every published show. Each band has its own, like `/calendar/jambi.ics`.
- They read the same list as the Shows page, so an unpublished show can't appear. Unpublish a show and it drops off.
- Canceled shows stay on with "Canceled:" in front.
- Phones check for changes on their own schedule, from every few hours to about a day.
- Each entry ends at the show's End Time in Airtable. If two bands share a night, the later one counts. With no End Time, or one that can't be right, the entry only has a start.
- If Airtable is down, the calendar returns an error instead of an empty list, so nobody's dates disappear.

## Photos

- The page uses each band's card photo (`lib/public/band-photos.mjs`).
- The picture shown when a link is shared uses `public/bands/<band>/hero-video-poster.jpg`.

The code is in `app/shows/[id]/` and `lib/public/show-presentation.mjs`. Tests are in `tests/public-shows/`. `npm run check:pages` (after a build) opens the pages with made-up shows, with the clock set to during a show, after midnight and the next morning.
