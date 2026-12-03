# Hub tile photographs

These files are used only on the home-page directory (the bento under the portrait). Every tile uses `object-fit: cover` and fills its frame edge to edge.

## Current files

- `biography.webp` / `biography-800.webp` — 16:9 crop of `images/chapter-desmoines.webp` (the high-chair painting) for the Biography feature.
- `service-window.webp` / `service-window-800.webp` — 16:10 crop of `images/chapter-renown.webp` (Wilhelm at the Tim Hortons drive-thru), kept high so he and the window stay in frame. Replace these two files if a new Service Window photograph arrives; a landscape crop at about 16:10 works best (around 1600px and 800px wide).
- `library.webp` / `library-800.webp` / `library-480.webp` — a 16:10 crop of a grand library hall, keeping the painted ceiling arches and the tiers of shelves. Used on the Archives directory. The largest file is 1599×999, the native size of the crop (not upscaled).
- `screening-room.webp` / `screening-room-800.webp` / `screening-room-480.webp` — a 16:10 crop of a horror memorabilia collection (masks and figures). Used on the Archives directory. The largest file is 1152×720, the native size of the crop (not upscaled).
- `pets.webp` / `pets-800.webp` / `pets-480.webp` — 16:10 crop of the four-cat group photograph (also `images/pets/pets-cover.webp`), framed so the calico in front stays fully in view, along with the other three. The largest file is 1402×876, the native size of the crop (not upscaled).
- `podcasts.webp` / `podcasts-800.webp` / `podcasts-480.webp` — a 16:10 crop of a podcast studio with blue velvet curtains, two grey armchairs, plants, and cameras. Used on the Archives directory.
- `archives.webp` / `archives-480.webp` — a 16:10 crop of hands holding an old letter at a desk of vintage photographs, white gloves, and a laptop. Used on the home-page Archives card. The source is 966×450, so the largest file is the native crop at 720×450; there is no 800 or 1600 variant, to avoid upscaling.
- `crate.webp` / `crate-480.webp` — a 16:10 crop of open crates of vinyl records. Used on the Archives directory. The source is 678×452, so the largest file is the native crop at 678×424; there is no 800 or 1600 variant, to avoid upscaling.
- `cellar-door.webp` / `cellar-door-800.webp` / `cellar-door-480.webp` — a 16:10 crop of a wine cellar seen through glass doors, centred on the barrels and the backlit onyx wall. Used on the Archives directory for The Cellar Door. The largest file is 1077×673, the native size of the crop (not upscaled).
- `memories.webp` / `memories-800.webp` / `memories-480.webp` — a 16:10 crop of scattered vintage photo prints on a table. Used on the home-page Memories card. The largest file is 922×576, the native size of the crop (not upscaled).

## Archives section hero clips

Each Archives section page (Library, Screening Room, Crate, Podcasts, Cellar Door, Memories) has a single slow 8 second zoom of about 1.12x (plus a half second hold) that eases in, eases out and stays on a still. The page first shows the clip's first frame, holds it for about 1.8 seconds after load, and only then calls play() (on desktop after waiting up to about 1.5 seconds for enough buffer; iOS Safari does not fetch media ahead of play(), so there it plays straight after the hold), so the opening seconds are never jerky. It never zooms in and back out. Direction alternates by section: Library out, Screening Room in, Crate out, Podcasts in, Cellar Door out, Memories in. "Out" starts zoomed in and finishes on the full frame; "in" starts on the full frame and finishes zoomed in. Zoom is anchored on each page's `--hero-object-position`.

Per section `<name>`:

- `<name>-hero.mp4` (1920×1080 H.264 High, 24 fps, no audio, faststart), `<name>-hero-mobile.mp4` (960×540 H.264 Main, used at 860px and under) and `<name>-hero.webm` (1280×720 VP9). The CRF was raised from 24 only as far as needed to keep the desktop file under about 3 MB.
- `<name>-hero.webp` / `<name>-hero-960.webp`: the clip's final frame, the still that remains once playback ends.
- `<name>-hero-start.webp`: the first frame, decoded from the encoded desktop clip itself, used as the video poster so nothing jumps when the video takes over.

The frames are cut from a Real-ESRGAN x4plus upscale of the best source (about 2560px wide), then resampled exactly per frame, not AI-generated video. Crate and Memories were blended with the plain enlargement (55% and 65% upscale) because the pure upscale looked painterly; Cellar Door's source (a 1429×673 render) was upscaled from the same crop the page used. The delayed start, the end-on-still behaviour (the video fades out and its decoder is released) and the fall-back are in `js/hero-video.js`: if the clip cannot start (play() rejected, e.g. iOS Low Power Mode, or no frames within about 8 seconds) the still stays and the same round Play button as the home portrait appears; reduced-motion visitors only see the still. The Archives grid keeps using the lighter tile files above, unchanged.
