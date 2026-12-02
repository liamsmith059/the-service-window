Photographs for the Memories page.

Liam supplies prints already on white photo paper. Do not add a border,
filter, or frame, and do not upscale.

For each print, add two WebP files:

  images/memories/<name>.webp        long edge about 1600px, or the native
                                     size if smaller
  images/memories/<name>-480.webp    a smaller thumbnail, 480px wide

Then append an entry to data/memories.js. Date, caption and tilt are
optional; omit date and caption rather than inventing either. See that
file for the fields.
Do not commit original camera files; they are too large for the repository.
