# The venue services page

`/venue-services` explains what Evan does for venues: flyers, ticket pages,
Facebook events, show sheets, the booking sheet and results after each show. It
is for venues that already book their own bands. Venues that want to hire one of
our bands belong on `/booking/venues-festivals`.

## Keep it safe to share

- The venue, bands, tables and numbers are sample data, and the page says so.
  Never swap in a real venue's shows, sales, contacts or paperwork.
- Show what a venue gets, not how it's made. Templates, checklists, ticket code
  and the way reports are put together stay off the page. The blank lines on the
  sample show sheet are there on purpose.
- Don't name a client without their OK.
- Don't promise bigger crowds or more sales, and don't list a price.
- Booking bands is not one of the services.

The words and sample numbers live in `lib/public/venue-services.mjs`. The three
sales amounts must add up to the featured show's total, and a test checks it.

## The form

It sends to the same place as the booking form (`/api/inquiry`), with the same
spam checks. The email subject starts with "Venue services inquiry".

In Airtable it lands in Inquiries as Booker Type "Venue/Bar". The first line of
the request says "Venue services inquiry, not a band booking", because Inquiry
Kind only has "EPL Booking" and "Sound Work". Add a new choice in Airtable
before using it in the code, or Airtable will turn the save away. Evan would
still get the email.

A sent form is counted as `venue_inquiry`, not as a booking lead.

## Where it's linked

The footer ("Services for venues"), the Venues & festivals booking page and the
sitemap. It isn't in the main menu, which is for fans and people booking a band.
