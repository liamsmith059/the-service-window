/* Library overrides. Liam's explicit choices for The Library.

 * A Goodreads or weekly shelf refresh must apply these instead of
 * whatever rating or catalogue position the import would give.
 * The Holy Bible is not always on the Goodreads shelf; do not drop it,
 * move it back to the front, or restore an older star rating.
 *
 * `id` matches the book's data-title in library/index.html.
 * `rating` is the star rating shown on the page (1–5).
 * `catalogueIndex` is the 0-based position in catalogue order.
 */
window.LIBRARY_OVERRIDES = [
  {
    id: "holy bible",
    rating: 5,
    catalogueIndex: 17,
    note: "Liam asked for a 5-star rating and a place in the middle of the catalogue. This overrides any Goodreads rating."
  }
];
