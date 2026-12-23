# Fan photos

Each band page has a "From your side of the stage" section. It shows up to eight fan photos, newest first. Until there are some, it just invites fans to share theirs. The same photos also show on that night's thank-you page (`docs/SHOW_PAGES.md`).

## A photo needs two yeses

1. The fan ticked the repost box on the upload form (`Permission Granted` in the Airtable UPLOADS table).
2. Evan approved that photo.

Nothing goes from the upload form to the website by itself.

## Adding one

1. In UPLOADS, check that `Permission Granted` is ticked and set the status to `Approved`.
2. Look at the photo first. Skip it if a child can be recognized, or if anyone would be embarrassed by it.
3. Run the script with the original file:

```
node scripts/add-fan-photo.mjs --band jambi --file photo.jpg --alt "Jambi on stage at Legacy Hall" --show "Legacy Hall, Jan 29" --date 2027-01-29 --credit "@fanhandle" --approved 2027-02-01 --fan-agreed
```

It makes a web-size copy, removes hidden details like the location, and adds it to `lib/public/fan-photos.json`. Then open a pull request as usual.

`--date` is the day of the show. It puts the photo on the right thank-you page.

Use the credit the fan typed on the form. If they left it blank, leave `--credit` out.

## Taking one down

Delete its entry from `lib/public/fan-photos.json` and its file from `public/fan-photos/`. If a fan asks, do it the same day.
