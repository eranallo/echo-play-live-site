# Band header media

Evan clarified on September 7, 2026 that the short, silent `heroVideo` clips are looping header backgrounds. They must not be presented as standalone performance videos or advertised as having audio.

The So Long Goodnight, Jambi, and Elite pages render their existing clips behind the band title with muted autoplay, looping, inline playback, and a pause/resume button. The original hero photo remains the loading/error fallback. Reduced-motion visitors receive the photo without mounting or fetching the video. Bands without a header clip retain their photo header.

The separate Watch live navigation item, video player, and sound instruction were removed. Original media files are unchanged.

Validation: production build and all 28 existing tests pass. Browser checks cover playback on all three clip pages, pause/resume, the 1440px layout, and all four public band headers at 390px without horizontal overflow. The Dick Beldings retains its photo. Reduced-motion behavior was inspected in source; OS preference emulation was not performed in the browser.

## December 22, 2026 update

- The photo loads first. The video waits until the page has finished loading, then fades in once it is playing. If a phone blocks autoplay, the photo simply stays.
- The video no longer has a `poster`. It downloaded the full-size photo a second time.
- So Long Goodnight's header photo is `hero-band.jpg` (James with the whole band), and the home page uses `hero-stage.jpg`. Both come from the band kit. Use a new file name when replacing either one, so visitors don't see a saved copy of the old photo.
- `heroObjectPosition` sets which part of the photo phones keep. Add `heroVideoPosition` only when the video needs a different setting.

### The Dick Beldings loop

- The Dick Beldings now have a header loop like the other three bands: 12.6 seconds, silent, 2.1 MB for computers and 1 MB for phones.
- It is cut from the band's own phone clips in the shared drive (`The Dick Beldings`): `IMG_9564`, `IMG_0402` (Magnolia Motor Lounge, November 2025), `IMG_9473` and `IMG_9195 (1)` (outdoor stage and crowd, spring 2025).
- `hero-video-poster.jpg` is a 2024 stage photo. It isn't shown on the band page. It is the photo in the picture people see when a show link is shared.
- The 2021 promos and the three full-song videos from 2021 weren't used, because they may show an older lineup.
