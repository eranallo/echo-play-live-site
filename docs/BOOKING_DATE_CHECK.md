# Booking date check

When someone picks a date on the booking form, the form says whether it looks free. They can send the inquiry either way.

| What it says | When |
|---|---|
| Already has a show | The band they picked has a Confirmed show that day. With no band picked, any band does. |
| Might be tricky | Another of our bands is confirmed that day, there's a Hold, or someone in the band is off. |
| Nothing on the calendar so far | None of the above. It still says we'll confirm. |
| Already passed | The date is in the past. |

## What stays private

The website gets one word back: `taken`, `maybe`, `open` or `past`. It never says which show, venue, person or reason. "Might be tricky" covers holds and days off with the same words on purpose, so nobody can tell them apart.

It does count shows that aren't on the website yet. Someone could learn that a band is busy on a date, but not where or why.

## Where it looks

- SHOWS: date, band and status. Inquiry and Cancelled shows don't count.
- BLACKOUT DATES: member, first and last day, and "Affects Bands" when it's filled in.
- BANDS: who is in each band. Anyone listed as a member counts, including fill-ins.

Changes in Airtable take about two minutes to show. If Airtable can't be reached, the form says nothing about the date.

The code is `lib/public/availability.mjs`, `lib/public/availability-source.js`, `app/api/availability/route.js` and `components/DateCheck.js`. Tests are in `tests/inquiry/availability.test.mjs`.
