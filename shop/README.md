# The shop

A joke shop: a real-looking shelf, product pages, a working bag and a checkout that never
takes an order. Nothing is sent or stored on a server. The bag lives in the visitor's own
browser (localStorage key `sw-shop-bag-v1`).

## Files

| File | What it is |
| --- | --- |
| `data/shop-products.js` | **The only file to edit to add or change products.** Also holds `SHOP_SETTINGS` (currency label, the "More soon" teaser tile). |
| `images/shop/` | Product pictures. |
| `js/shop.js` | Grid, product page, bag and checkout logic. |
| `css/shop.css` | All shop styling (light and dark follow the site theme). |
| `shop/index.html` | Shop grid. |
| `shop/product/index.html` | One template for every product page, opened as `/shop/product/?p=<slug>`. |
| `shop/cart/index.html` | Bag. |
| `shop/checkout/index.html` | Contact, shipping, payment steps, then the "not available" screen. |
| `images/hub/shop*.webp` | The home page Shop tile. |

## Add a product

Open `data/shop-products.js`, copy the commented template at the bottom into the
`SHOP_PRODUCTS` list and fill it in: `slug`, `name`, `price`, `summary`, `description`,
`details`, `images` and `options`. Drop the pictures into `images/shop/` (about 1000 x 1090 px,
`.webp`, subject near the middle; they are shown in an 11:12 frame). A picture with a
transparent background sits on the shop's light photo ground. The first picture is the grid
tile and the main gallery image; further pictures are the other gallery shots. No other file
needs changing, and the product page is available at once at `/shop/product/?p=<your-slug>`.

Optional fields, rendered on the product page when present:

- `specs`: an array of `{ label, value }`, shown as a specifications table.
- `tasting`: `{ lead, notes }`, where `notes` is an array of `{ label, text }`. Shown as a tasting-notes block.
- `fineprint`: one line under the description. If you leave it off, the page uses "Availability: theoretical. Ships to nowhere at the moment."

## Variants (editions, colours, sizes)

A product's `options` can use plain strings (`"M"`) or objects. An object value can carry its own
`images` (the gallery swaps when it is chosen), a `swatch` colour chip, and an `inBox` list shown as
"You might get". Lil Wilhelm uses this for its Cowboy, Police, Hot Dog and Court Clerk editions.
The chosen value is what shows in the bag and at checkout, e.g. "Lil Wilhelm, Series 01 Blind Box (Court Clerk)".

Set `grid: "editions"` on a product to list one shop tile per edition instead of one tile for
the whole product. Each tile uses that edition's picture and opens
`/shop/product/?p=<slug>&edition=<edition>` with that edition already selected. The edition key
is the value's `slug` when it has one, otherwise the label in lowercase with spaces and
punctuation removed. Hot Dog is `edition=hotdog`. Court Clerk sets `slug: "clerk"`, so its tile
opens `edition=clerk`. The visitor can still switch editions on the product page. The grid does
not swap pictures on hover.

## Swap a picture

Replace the file in `images/shop/` (keep the name) or point the product's `images[].src`
at a new file. Then run `scripts/set-asset-version <new-version>` so browsers fetch it again.

## Checkout rules

The checkout has no card number or security code fields, on purpose. Payment is a choice of
joke methods. Submitting only swaps the page to a message; the form is reset first and
nothing is posted, stored or logged. Keep it that way.
