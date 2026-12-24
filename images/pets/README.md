# Pet photographs

Drop each portrait here as a WebP, named to match the card slug on the Pets page:

    images/pets/<slug>.webp

A narrower `images/pets/<slug>-480.webp` companion is also used in the `srcset` when one exists.

Already in place:

- `larry.webp` / `larry-480.webp` (960px and 480px wide, landscape)
- `fred.webp` / `fred-480.webp` (960px and 480px wide, portrait)
- `lenny.webp` / `lenny-480.webp` (960px and 480px wide, portrait)
- `jade.webp` / `jade-480.webp` (960px and 480px wide, nearly square; Jade (Jimmy) in front, with Larry as a kitten behind him)
- `pets-hero.webp` / `pets-hero-1280.webp` (2400×1800 and 1280×960, 4:3; Jade and Larry as a kitten, the full-screen photograph at the top of the Pets page)
- `pets-cover.webp` / `pets-cover-960.webp` / `pets-cover-480.webp` (1402px, 960px and 480px wide, landscape; the earlier four-cat group photograph, kept on file)
- `larry-and-fred.webp` / `larry-and-fred-480.webp` (960px and 480px wide, portrait; the earlier family portrait, kept on file and no longer used on the page)

Then, in `pets/index.html`, add a card (there is a commented template on the page) and point the `<img>` at those files. Use the photograph’s natural aspect ratio; the frame will follow it, the same way Library covers do. For a pet that has died, add the class `is-memoriam` to the article and an “In memoriam” label.
