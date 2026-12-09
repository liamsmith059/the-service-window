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

/* Currently reading. Shown above the catalogue, not among the finished
 * volumes. library.js renders this and does not add it to the book list,
 * so it is not counted in the volume total and it does not sort with
 * the catalogue. No stars and no review: he has not finished it.
 *
 * To swap the book, replace this object (cover files live in
 * images/covers/, named <cover>.webp and <cover>-240.webp).
 * To clear the section, set LIBRARY_CURRENTLY_READING to null.
 */
window.LIBRARY_CURRENTLY_READING = {
  title: "Washington: A Life",
  author: "Ron Chernow",
  cover: "washington",
  coverWidth: 292,
  coverHeight: 450,
  coverAlt: "Cover of the Penguin paperback of Washington: A Life by Ron Chernow."
};
