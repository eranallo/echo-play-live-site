# Ads in the booking form

People type ads into the booking form. The site spots the obvious ones, saves them to Airtable with a note, and skips the email.

- **Where they go:** the Inquiries table, like every other inquiry, with the status New. Internal Notes starts with "Looks like an ad, so the website did not email it."
- **Nothing is deleted.** If an ad can't be saved to Airtable, it's emailed instead.
- **What counts as an ad:** at least two signs, such as a listing or directory offer, search ranking, web design services, or "I will not write again." If the sender picked a band, it takes three signs, because ads pick one too.
- **What never counts:** anything with a date, audience, budget or sound details filled in, a message about a wedding, party, festival, lineup or performing, or one that's looking for a band or asks if we're available.
- The person sees the same thank-you page either way.

Airtable has its own alert, "New Inquiry Notification", that emails about every new inquiry. To keep ads out of that one too, it has to skip records with the note above.

The rules are in `lib/inquiry-ads.mjs`. Tests are in `tests/inquiry/ads.test.mjs`. When a new kind of ad gets through, add its wording to the tests first.
