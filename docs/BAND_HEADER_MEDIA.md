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
