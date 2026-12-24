# Hub tile photographs

These files are used only on the home-page directory (the bento under the portrait). Every tile uses `object-fit: cover` and fills its frame edge to edge.

## Current files

- `biography.webp` / `biography-800.webp` — 16:9 crop of `images/chapter-desmoines.webp` (the high-chair painting) for the Biography feature.
- `service-window.webp` / `service-window-800.webp` — 16:10 crop of `images/chapter-renown.webp` (Wilhelm at the Tim Hortons drive-thru), kept high so he and the window stay in frame. Replace these two files if a new Service Window photograph arrives; a landscape crop at about 16:10 works best (around 1600px and 800px wide).
- `library.webp` / `library-800.webp` / `library-480.webp` — a 16:10 crop of a grand library hall, keeping the painted ceiling arches and the tiers of shelves. Used on the Archives directory. The largest file is 1599×999, the native size of the crop (not upscaled).
- `screening-room.webp` / `screening-room-800.webp` / `screening-room-480.webp` — a 16:10 crop of a horror memorabilia collection (masks and figures). Used on the Archives directory. The largest file is 1152×720, the native size of the crop (not upscaled).
- `pets.webp` / `pets-800.webp` / `pets-480.webp` — 16:10 crop of the four-cat group photograph (also `images/pets/pets-cover.webp`), framed so the calico in front stays fully in view, along with the other three. The largest file is 1402×876, the native size of the crop (not upscaled).
- `pets-tile.webp` / `pets-tile-800.webp` / `pets-tile-480.webp` — the homepage Pets tile. Full 4:3 frame of an orange-and-white cat resting its chin on a calico cat, 1600×1200, 800×600, and 480×360. The tile uses `object-position: 88% 50%` so both faces stay in view when the frame crops the sides.
- `podcasts.webp` / `podcasts-800.webp` / `podcasts-480.webp` — a 16:10 crop of a podcast studio with blue velvet curtains, two grey armchairs, plants, and cameras. Used on the Archives directory.
- `archives.webp` / `archives-480.webp` — a 16:10 crop of hands holding an old letter at a desk of vintage photographs, white gloves, and a laptop. Used on the home-page Archives card. The source is 966×450, so the largest file is the native crop at 720×450; there is no 800 or 1600 variant, to avoid upscaling.
- `crate.webp` / `crate-480.webp` — a 16:10 crop of open crates of vinyl records. Used on the Archives directory. The source is 678×452, so the largest file is the native crop at 678×424; there is no 800 or 1600 variant, to avoid upscaling.
- `cellar-door.webp` / `cellar-door-800.webp` / `cellar-door-480.webp` — a 16:10 crop of a wine cellar seen through glass doors, centred on the barrels and the backlit onyx wall. Used on the Archives directory for The Cellar Door. The largest file is 1077×673, the native size of the crop (not upscaled).
- `memories.webp` / `memories-800.webp` / `memories-480.webp` — a 16:10 crop of scattered vintage photo prints on a table. Used on the home-page Memories card. The largest file is 922×576, the native size of the crop (not upscaled).

## Archives section headers

Each Archives section page (Library, Screening Room, Crate, Podcasts, Cellar Door, Memories) opens on a still of the enhanced photograph, not the smaller directory tile. The header files are `<name>-hero.webp` (2400×1350) and `<name>-hero-1280.webp` (1280×720), a 16:9 frame of the 2560px upscale, full-bleed with `object-fit: cover`. The crop on a tall phone is set with `--hero-object-position` on the header. The directory tiles stay on `<name>.webp` and its 800 and 480 variants. The home portrait is a separate clip and is not one of these headers.
