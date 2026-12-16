/* The shop's products. This is the only file you edit to add, change or swap a product.
 *
 * Each product:
 *   slug         URL id, lowercase letters, numbers and hyphens. The product page is /shop/product/?p=<slug>
 *   name         shown on the grid, the product page, the bag and checkout
 *   price        number, in the shop's currency (see SHOP_SETTINGS below), e.g. 49.99
 *   compareAt    optional higher "was" price; shows a Sale badge and a struck-through price
 *   soldOut      optional true: shows Sold out and disables add to bag
 *   summary      one short line under the name on the product page
 *   description  array of paragraphs
 *   details      array of short bullet lines (use [] for none)
 *   specs        optional array of { label, value }. Renders as a specifications table.
 *   tasting      optional { lead, notes }. notes is an array of { label, text }, shown as
 *                a tasting-notes block under the description.
 *   fineprint    optional line under the description. If omitted, the page uses the
 *                default "ships to nowhere" line.
 *   badge        optional short label, shown on the grid tile and the product photo.
 *   category     optional group for the All products shelf: Buckles, Figurines,
 *                Drinkware, or Accessories. Featured uses the list order instead.
 *   hidden       optional true: the product stays in the catalog for the bag, and is
 *                left off both shelves.
 *   addon        optional slug of another product offered as a checkbox on this page.
 *   services     optional slug of a hidden product whose option values are joke
 *                add-on services, each with its own price.
 *   images       array of { src, alt }. The first is the grid image and the main product image;
 *                the rest become the thumbnails. Paths are from the site root, no leading slash.
 *                To swap a picture, replace the file in images/shop/ or change its src here.
 *                Pictures show in an 11:12 frame (about 1000x1090 px is ideal; other shapes are
 *                cropped to fit), so keep the subject near the middle.
 *   grid         optional "editions": the shop grid shows one tile per value of the Edition
 *                option (or the first option, if none is named Edition). Each tile uses that
 *                value's first picture, is named "<product> (<Edition>)", and links to
 *                /shop/product/?p=<slug>&edition=<edition>. Omit this, which is the usual
 *                choice: one tile for the product. When an Edition's values carry their own
 *                pictures, that one tile previews them (a thumbnail strip on hover, on
 *                keyboard focus, and always on a touch screen) and says how many styles
 *                there are. The product page still lets the visitor switch editions.
 *                The edition key is the value's slug when it has one, otherwise the label
 *                in lowercase with spaces and punctuation removed. Hot Dog is edition=hotdog.
 *                Court Clerk sets slug "clerk", so it is edition=clerk.
 *   options      array of { name, values, preselect }. Use [] for a product with nothing to choose
 *                (its "+" on the grid then adds it to the bag straight away). Every option must be
 *                chosen before add to bag; with preselect: true the first value starts chosen.
 *                A value is either a plain string ("M") or an object for a variant:
 *                  { label: "Police",            the text on the button; the bag stores this
 *                    name: "Lil Wilhelm, ...",   optional title on the product page and in the bag
 *                    price: 49.99,               optional price for this variant; omit to use the product price
 *                    summary: "One line.",       optional, replaces the product summary while chosen
 *                    description: ["..."],       optional paragraphs, replace the product description while chosen
 *                    badge: "Limited Edition",   optional, replaces the product badge while chosen
 *                    specs: [ { label, value } ], optional, replaces the specifications while chosen
 *                    fineprint: "...",           optional, replaces the fine print while chosen
 *                    slug: "police",             optional URL key; otherwise derived from the label
 *                    swatch: "#1d2a4a",          optional colour chip, used when the value has no picture
 *                    images: [ { src, alt, thumb, srcset } ],
 *                                              optional: swaps the whole gallery when chosen.
 *                                              thumb is a smaller file for strips and buttons.
 *                                              srcset is the usual list, paths from the site root.
 *                    inBox: [ "Party Mode" ] }   optional: the "You might get" list for this variant
 *
 * Order here is the order on the grid. Copy the template at the bottom to add another product.
 */
window.SHOP_SETTINGS = {
  currency: "CAD",                 // shown next to totals; prices are written with a $ sign
  teaser: "More soon, allegedly."  // an extra, empty grid tile; set to "" to turn it off
};

window.SHOP_PRODUCTS = [
  {
    slug: "lil-wilhelm",
    category: "Figurines",
    name: "Lil Wilhelm, Series 01 Blind Box",
    price: 49.99,
    summary: "A vinyl collectible in a costume, in a box that will not say which.",
    description: [
      "Lil Wilhelm is a vinyl collectible with strong opinions about nothing in particular. He comes in four editions, Cowboy, Police, Hot Dog and Court Clerk, each with a costume that fits him better than it has any right to. Court Clerk carries the files and a gavel, and wears the badge so nobody has to ask.",
      "Series 01 is a blind box: the edition is your choice, but the mode inside is not. Each box holds one of five, and one of them is marked Rare. The box has not been known to take requests."
    ],
    details: [
      "Vinyl collectible figure",
      "Series 01 blind box, four editions",
      "Five modes per edition, one of them marked Rare"
    ],
    images: [
      { src: "images/shop/lil-wilhelm.webp", alt: "The Lil Wilhelm Cowboy figure, in a brown cowboy hat, camo jacket, white tee, belt buckle, jeans and boots, holding a can of beer, beside its Series 01 box." },
      { src: "images/shop/lil-wilhelm-figure.webp", alt: "Close-up of the Lil Wilhelm Cowboy figure on its own: curly hair under a brown cowboy hat, camo jacket, white tee and a can of beer." },
      { src: "images/shop/lil-wilhelm-box.webp", alt: "The Lil Wilhelm Cowboy Series 01 box. It shows five modes: Party Mode in sunglasses, Wink Mode, Chill Mode in a camp chair, Back View, and a mystery silhouette marked Rare." }
    ],
    options: [
      {
        name: "Edition",
        preselect: true,
        values: [
          {
            label: "Cowboy",
            name: "Lil Wilhelm, Series 01 Blind Box (Cowboy)",
            price: 49.99,
            swatch: "#7a5230",
            inBox: ["Party Mode", "Wink Mode", "Chill Mode", "Back View", "Rare ?"],
            images: [
              { src: "images/shop/lil-wilhelm.webp", alt: "The Lil Wilhelm Cowboy figure, in a brown cowboy hat, camo jacket, white tee, belt buckle, jeans and boots, holding a can of beer, beside its Series 01 box." },
              { src: "images/shop/lil-wilhelm-figure.webp", alt: "Close-up of the Lil Wilhelm Cowboy figure on its own: curly hair under a brown cowboy hat, camo jacket, white tee and a can of beer." },
              { src: "images/shop/lil-wilhelm-box.webp", alt: "The Lil Wilhelm Cowboy Series 01 box. It shows five modes: Party Mode in sunglasses, Wink Mode, Chill Mode in a camp chair, Back View, and a mystery silhouette marked Rare." }
            ]
          },
          {
            label: "Police",
            name: "Lil Wilhelm, Series 01 Blind Box (Police)",
            price: 49.99,
            swatch: "#1f2a48",
            inBox: ["Party Mode", "Coffee Mode", "Radio Mode", "Back View", "Rare ?"],
            images: [
              { src: "images/shop/lil-wilhelm-police.webp", alt: "The Lil Wilhelm Police figure, in a navy police cap with a maple leaf badge, a tactical vest and navy trousers, holding a coffee cup marked Police Life, beside its Series 01 box." },
              { src: "images/shop/lil-wilhelm-police-figure.webp", alt: "Close-up of the Lil Wilhelm Police figure on its own: curly hair under a navy police cap with a maple leaf badge, a tactical vest and a Police Life coffee cup." },
              { src: "images/shop/lil-wilhelm-police-box.webp", alt: "The Lil Wilhelm Police Series 01 box. It shows five modes: Party Mode in sunglasses, Coffee Mode, Radio Mode in a chair, Back View, and a mystery silhouette marked Rare." }
            ]
          },
          {
            label: "Hot Dog",
            name: "Lil Wilhelm, Series 01 Blind Box (Hot Dog)",
            price: 49.99,
            swatch: "#c23b2e",
            inBox: ["Served Mode", "Relaxed Mode", "Grill Mode", "Back View", "Rare ?"],
            images: [
              { src: "images/shop/lil-wilhelm-hotdog.webp", alt: "The Lil Wilhelm Hot Dog figure, in a paper hot dog hat, a red-and-white striped shirt, a bow tie and a Hot Dogs apron with a Wilhelm name tag, holding a hot dog, beside its Series 01 box." },
              { src: "images/shop/lil-wilhelm-hotdog-figure.webp", alt: "Close-up of the Lil Wilhelm Hot Dog figure on its own: curly hair under a paper hot dog hat, a striped shirt, bow tie, Hot Dogs apron and a hot dog." },
              { src: "images/shop/lil-wilhelm-hotdog-box.webp", alt: "The Lil Wilhelm Hot Dog Series 01 box. It shows five modes: Served Mode in sunglasses, Relaxed Mode, Grill Mode at a grill, Back View, and a mystery silhouette marked Rare." }
            ]
          },
          {
            label: "Court Clerk",
            name: "Lil Wilhelm, Series 01 Blind Box (Court Clerk)",
            price: 49.99,
            slug: "clerk",
            swatch: "#2c2c2c",
            inBox: ["Work Mode", "Gavel Mode", "Document Mode", "Back View", "Rare ?"],
            images: [
              { src: "images/shop/lil-wilhelm-clerk.webp", alt: "The Lil Wilhelm Court Clerk figure, in a black suit and tie with a Court Clerk badge, holding a folder of court files and a gavel, beside its Series 01 box." },
              { src: "images/shop/lil-wilhelm-clerk-figure.webp", alt: "Close-up of the Lil Wilhelm Court Clerk figure on its own: curly hair, black suit, striped tie, Court Clerk badge, a folder of court files and a gavel." },
              { src: "images/shop/lil-wilhelm-clerk-box.webp", alt: "The Lil Wilhelm Court Clerk Series 01 box. It shows five modes: Work Mode in sunglasses, Gavel Mode, Document Mode at a desk, Back View, and a mystery silhouette marked Rare." }
            ]
          }
        ]
      }
    ]
  },
  {
    slug: "freedom-buckle",
    category: "Buckles",
    name: "The Freedom Buckle",
    price: 999.99,
    badge: "Flagship",
    addon: "freedom-collection-case",
    services: "buckle-services",
    summary: "Hand-forged in the fires of liberty. Worn by men who have never once asked for directions.",
    description: [
      "Some belt buckles hold up pants. This one holds up a nation. A bald eagle in aviators, wings fully deployed, talons out, gold cross catching the light, a Star-Spangled Banner streaming off its shoulders, and the Rocky Mountains behind it standing at attention.",
      "Every buckle is plated in real gold, because fake gold is how the other guys do it. Wearing it adds approximately four inches to your height and forty years to your handshake. Side effects include spontaneous fireworks, unprompted eagle screeches when walking into a room, and strangers calling you 'sir' at gas stations."
    ],
    details: [],
    specs: [
      { label: "Plating", value: "Genuine 24K gold (yes, really)" },
      { label: "Weight", value: "31 lbs 4 oz (14.2 kg). Belt sold separately; suspenders strongly recommended" },
      { label: "Dimensions", value: "4.5 in x 3 in of pure freedom" },
      { label: "Eagle sunglasses", value: "Polarized, UV400" },
      { label: "Materials", value: "Solid brass core, enamel, liberty" },
      { label: "Compatible belts", value: "2 in wide minimum, reinforced" },
      { label: "Origin", value: "Forged on the Fourth of July" },
      { label: "Warranty", value: "Lifetime (yours or the eagle's, whichever is longer)" }
    ],
    fineprint: "Not responsible for metal detectors, airport security, or sudden urges to buy a pickup truck. Do not wear while swimming.",
    images: [
      { src: "images/shop/freedom-buckle.webp?v=20261209t", alt: "A large gold belt buckle of a bald eagle in aviators, wings spread, wearing a flag and a gold cross, with the Rocky Mountains behind it." }
    ],
    options: [
      {
        name: "Edition",
        preselect: true,
        values: [
          {
            label: "Freedom",
            name: "The Freedom Buckle",
            price: 999.99,
            badge: "Flagship",
            summary: "Hand-forged in the fires of liberty. Worn by men who have never once asked for directions.",
            description: [
              "Some belt buckles hold up pants. This one holds up a nation. A bald eagle in aviators, wings fully deployed, talons out, gold cross catching the light, a Star-Spangled Banner streaming off its shoulders, and the Rocky Mountains behind it standing at attention.",
              "Every buckle is plated in real gold, because fake gold is how the other guys do it. Wearing it adds approximately four inches to your height and forty years to your handshake. Side effects include spontaneous fireworks, unprompted eagle screeches when walking into a room, and strangers calling you 'sir' at gas stations."
            ],
            specs: [
              { label: "Plating", value: "Genuine 24K gold (yes, really)" },
              { label: "Weight", value: "31 lbs 4 oz (14.2 kg). Belt sold separately; suspenders strongly recommended" },
              { label: "Dimensions", value: "4.5 in x 3 in of pure freedom" },
              { label: "Eagle sunglasses", value: "Polarized, UV400" },
              { label: "Materials", value: "Solid brass core, enamel, liberty" },
              { label: "Compatible belts", value: "2 in wide minimum, reinforced" },
              { label: "Origin", value: "Forged on the Fourth of July" },
              { label: "Warranty", value: "Lifetime (yours or the eagle's, whichever is longer)" }
            ],
            fineprint: "Not responsible for metal detectors, airport security, or sudden urges to buy a pickup truck. Do not wear while swimming.",
            images: [
              { src: "images/shop/freedom-buckle.webp?v=20261209t", alt: "A large gold belt buckle of a bald eagle in aviators, wings spread, wearing a flag and a gold cross, with the Rocky Mountains behind it." }
            ]
          },
          {
            label: "Moose",
            name: "The Moose Buckle",
            price: 1249.99,
            badge: "Limited Edition",
            summary: "Antlers, aviators, a flag cape, and a canoe that knows its place.",
            description: [
              "The Moose Buckle has taken the lake and has not asked whose it was. Aviators, a flag worn as a cape, a gold chain with a cross, and a canoe waiting in case the sunset needs company.",
              "Limited edition, which is what we call it when the antlers would not fit on a smaller buckle. Heavier than the flagship, on account of the opinions."
            ],
            specs: [
              { label: "Plating", value: "Genuine 24K gold (the antlers insisted)" },
              { label: "Weight", value: "38 lbs 2 oz. The canoe is not included. The attitude is." },
              { label: "Sunglasses", value: "Polarized, lake-tested" },
              { label: "Cape", value: "One flag, worn properly" },
              { label: "Origin", value: "A lake that did not file a complaint" },
              { label: "Warranty", value: "Lifetime, or until the ice goes out" }
            ],
            fineprint: "Not responsible for low doorways, chandeliers, or canoes that were not invited.",
            images: [
              {
                src: "images/shop/moose-buckle.webp?v=20261209x",
                thumb: "images/shop/moose-buckle-240.webp?v=20261209x",
                srcset: "images/shop/moose-buckle-640.webp?v=20261209x 640w, images/shop/moose-buckle.webp?v=20261209x 1000w",
                alt: "A gold belt buckle of a moose in aviators, wearing a Canadian flag as a cape and a gold chain, with a lake and a canoe behind it."
              }
            ]
          },
          {
            label: "Goose",
            name: "The Goose Buckle",
            price: 879.99,
            badge: "Limited Edition",
            summary: "A Canada goose, in aviators, already on the way.",
            description: [
              "The Goose Buckle does not land. Aviators, a flag worn as a scarf, wings out, and a lake below that has been informed. Honking is sold separately.",
              "Limited edition. Side effects include strangers yielding the sidewalk, and an urge to migrate somewhere more expensive."
            ],
            specs: [
              { label: "Plating", value: "Genuine 24K gold" },
              { label: "Altitude", value: "Decorative" },
              { label: "Sunglasses", value: "Polarized, UV400, honk-resistant" },
              { label: "Scarf", value: "One flag, in flight" },
              { label: "Origin", value: "Already left" },
              { label: "Warranty", value: "Lifetime, provided you do not ask it to land" }
            ],
            fineprint: "Not responsible for golf courses, sidewalks, or sudden honking in quiet rooms.",
            images: [
              {
                src: "images/shop/goose-buckle.webp?v=20261209x",
                thumb: "images/shop/goose-buckle-240.webp?v=20261209x",
                srcset: "images/shop/goose-buckle-640.webp?v=20261209x 640w, images/shop/goose-buckle.webp?v=20261209x 1000w",
                alt: "A gold belt buckle of a Canada goose in flight, in aviators, with a Canadian flag worn as a scarf, over a lake at sunset."
              }
            ]
          },
          {
            label: "Beaver",
            name: "The Beaver Buckle",
            price: 1149.99,
            badge: "Limited Edition",
            summary: "A cottage, a flag float, and a beer that says Canadian.",
            description: [
              "The Beaver Buckle has clocked out. A flag float, aviators, a gold maple leaf, a cigar, and a can that has already introduced itself. The cottage is doing the work in the background.",
              "Limited edition, in the sense that the float only holds one. The beaver is not swimming. You should not either."
            ],
            specs: [
              { label: "Plating", value: "Genuine 24K gold" },
              { label: "Float", value: "Flag, one occupant" },
              { label: "Beverage", value: "Canadian, theoretically" },
              { label: "Cigar", value: "Lit, for display" },
              { label: "Cottage", value: "Included in the picture only" },
              { label: "Warranty", value: "Lifetime, or until the ice-out" }
            ],
            fineprint: "Not responsible for cottage envy, wet belts, or finishing the beer.",
            images: [
              {
                src: "images/shop/beaver-buckle.webp?v=20261209x",
                thumb: "images/shop/beaver-buckle-240.webp?v=20261209x",
                srcset: "images/shop/beaver-buckle-640.webp?v=20261209x 640w, images/shop/beaver-buckle.webp?v=20261209x 1000w",
                alt: "A gold belt buckle of a beaver lounging on a Canadian-flag float, in aviators, with a beer can, a cigar, and a cottage."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    slug: "freedom-collection-case",
    category: "Buckles",
    name: "The Freedom Collection Display Case",
    price: 349.99,
    summary: "Cherry wood, navy velvet, and a plaque that has already made the introduction.",
    description: [
      "The Freedom Collection Display Case is glossy cherry wood with a navy velvet bed. The plaque inside reads American Pride, Collector's Edition. The plaque on the front reads Freedom Collection. The eagle in the photograph is The Freedom Buckle, who does not come in the box.",
      "The clasp is gold, small, and sure of itself. Side effects include clearing a shelf so the case can have the good light, and telling guests that this is a collection."
    ],
    details: [
      "Glossy cherry wood",
      "Navy velvet interior",
      "Holds one buckle",
      "Buckle sold separately"
    ],
    specs: [
      { label: "Wood", value: "Cherry, high gloss" },
      { label: "Lining", value: "Navy velvet" },
      { label: "Plaques", value: "American Pride, Collector's Edition; Freedom Collection" },
      { label: "Capacity", value: "One buckle. Opinions extra." },
      { label: "Clasp", value: "Gold-tone" }
    ],
    fineprint: "The buckle in the picture has its own page. This is the case.",
    images: [
      {
        src: "images/shop/freedom-collection-case.webp?v=20261216c",
        thumb: "images/shop/freedom-collection-case-240.webp?v=20261216c",
        srcset: "images/shop/freedom-collection-case-640.webp?v=20261216c 640w, images/shop/freedom-collection-case.webp?v=20261216c 1000w",
        alt: "An open cherry-wood display case with navy velvet, a plaque reading American Pride, Collector's Edition, and a front plaque reading Freedom Collection, holding a gold eagle belt buckle."
      }
    ],
    options: []
  },
  {
    slug: "lil-larry",
    category: "Figurines",
    name: "Lil Larry",
    price: 49.99,
    summary: "A calico in a costume. The box decides the rest.",
    description: [
      "Lil Larry is a vinyl collectible who has run the house since 2016 and has now agreed to be merchandise. She comes in four editions. You pick the edition. The box picks the mood."
    ],
    details: [
      "Vinyl collectible figure",
      "Blind box, four editions",
      "Five modes per edition, one of them marked Rare"
    ],
    images: [
      {
        src: "images/shop/lil-larry-exorcist.webp?v=20261209v",
        thumb: "images/shop/lil-larry-exorcist-240.webp?v=20261209v",
        srcset: "images/shop/lil-larry-exorcist-640.webp?v=20261209v 640w, images/shop/lil-larry-exorcist.webp?v=20261209v 1000w",
        alt: "Lil Larry, Exorcist Edition: a calico cat in a black robe and purple stole, holding a crucifix and a Holy Bible, beside the Exorcist Edition box."
      }
    ],
    options: [
      {
        name: "Edition",
        preselect: true,
        values: [
          {
            label: "Exorcist",
            name: "Lil Larry, Exorcist Edition",
            price: 49.99,
            summary: "A crucifix, a Holy Bible, and very little interest in being saved.",
            description: [
              "Lil Larry, Exorcist Edition, has the robe, the crucifix and a Holy Bible she has not opened. She already knows how she feels about it.",
              "The box may hold Priest, Possessed, Holy Water, Cross, or the Rare it will not name."
            ],
            inBox: ["Priest Mode", "Possessed Mode", "Holy Water Mode", "Cross Mode", "Rare ?"],
            images: [
              {
                src: "images/shop/lil-larry-exorcist.webp?v=20261209v",
                thumb: "images/shop/lil-larry-exorcist-240.webp?v=20261209v",
                srcset: "images/shop/lil-larry-exorcist-640.webp?v=20261209v 640w, images/shop/lil-larry-exorcist.webp?v=20261209v 1000w",
                alt: "Lil Larry, Exorcist Edition: a calico cat in a black robe and purple stole, holding a crucifix and a Holy Bible, beside the Exorcist Edition box."
              }
            ]
          },
          {
            label: "Christmas",
            name: "Lil Larry, Christmas Edition",
            price: 49.99,
            summary: "Santa hat, red booties, and a firm policy of staying seated.",
            description: [
              "Lil Larry, Christmas Edition, has the Santa hat and the red booties and considers that the whole job. She will sit. The tree can wait.",
              "Inside: Santa, Cozy, Sleepy, Tree, or a Rare that was not on the list."
            ],
            inBox: ["Santa Mode", "Cozy Mode", "Sleepy Mode", "Tree Mode", "Rare ?"],
            images: [
              {
                src: "images/shop/lil-larry-christmas.webp?v=20261209v",
                thumb: "images/shop/lil-larry-christmas-240.webp?v=20261209v",
                srcset: "images/shop/lil-larry-christmas-640.webp?v=20261209v 640w, images/shop/lil-larry-christmas.webp?v=20261209v 1000w",
                alt: "Lil Larry, Christmas Edition: a calico cat in a Santa hat and red booties, beside the Christmas Edition box."
              }
            ]
          },
          {
            label: "Halloween",
            name: "Lil Larry, Halloween Edition",
            price: 49.99,
            summary: "Witch hat, cape, and a pumpkin that answers to her.",
            description: [
              "Lil Larry, Halloween Edition, wears the witch hat and the cape as if October had asked her first. The pumpkin answers to her.",
              "The box holds Witch, Pumpkin, Ghost, Devil, or a Rare that does not come when called."
            ],
            inBox: ["Witch Mode", "Pumpkin Mode", "Ghost Mode", "Devil Mode", "Rare ?"],
            images: [
              {
                src: "images/shop/lil-larry-halloween.webp?v=20261209v",
                thumb: "images/shop/lil-larry-halloween-240.webp?v=20261209v",
                srcset: "images/shop/lil-larry-halloween-640.webp?v=20261209v 640w, images/shop/lil-larry-halloween.webp?v=20261209v 1000w",
                alt: "Lil Larry, Halloween Edition: a calico cat in a witch hat and cape, beside the Halloween Edition box."
              }
            ]
          },
          {
            label: "Wizard",
            name: "Lil Larry, Wizard Edition",
            price: 49.99,
            summary: "Glasses, a scarf, a wand, and a nap already scheduled.",
            description: [
              "Lil Larry, Wizard Edition, has the glasses, the scarf and the wand. Quidditch is theoretical. The potion is unlabelled on purpose. Nap is the advanced class.",
              "One per box: Wizard, Quidditch, Potions, Nap, or a Rare that has already turned in."
            ],
            inBox: ["Wizard Mode", "Quidditch Mode", "Potions Mode", "Nap Mode", "Rare ?"],
            images: [
              {
                src: "images/shop/lil-larry-wizard.webp?v=20261209v",
                thumb: "images/shop/lil-larry-wizard-240.webp?v=20261209v",
                srcset: "images/shop/lil-larry-wizard-640.webp?v=20261209v 640w, images/shop/lil-larry-wizard.webp?v=20261209v 1000w",
                alt: "Lil Larry, Wizard Edition: a calico cat in round glasses, a striped scarf and a robe, holding a wand, beside the Wizard Edition box."
              }
            ]
          }
        ]
      }
    ]
  },
  {
    slug: "bench-warrant-ipa",
    category: "Drinkware",
    name: "Bench Warrant IPA",
    price: 3.99,
    summary: "A hazy India pale ale in a tall can, issued by order of the court.",
    description: [
      "Bench Warrant IPA is brewed by Halton Brewing Company, established 2016, by order of the court. The can has already entered the findings. Product of Canada, as the label insists.",
      "Serve it cold, between 7 and 10 C, in a tulip or a shaker glass, and drink it while it is still fresh. Best before the next court date."
    ],
    details: [],
    specs: [
      { label: "Style", value: "Hazy India Pale Ale" },
      { label: "ABV", value: "6.8%" },
      { label: "IBU", value: "45" },
      { label: "Format", value: "473 mL tall can" },
      { label: "Brewed by", value: "Halton Brewing Company, est. 2016, by order of the court" },
      { label: "Hops", value: "Citra, Mosaic, Simcoe" },
      { label: "Malt", value: "Pale malt, oats, wheat" },
      { label: "Pairings", value: "A spicy chicken sandwich, nachos, sharp cheddar, and a vending-machine lunch eaten between plea court sittings" },
      { label: "Serve", value: "Cold, 7 to 10 C, in a tulip or shaker glass" }
    ],
    tasting: {
      lead: "Citrus, pine, and a strong presumption of refreshment.",
      notes: [
        { label: "Aroma", text: "Grapefruit zest and fresh-cut pine." },
        { label: "Flavour", text: "Mango, orange peel, and a resinous pine verdict." },
        { label: "Mouthfeel", text: "Soft and pillowy." },
        { label: "Finish", text: "Dry and bitter, and it holds up on appeal." }
      ]
    },
    fineprint: "This is a joke product. No beer will be shipped. Please drink responsibly.",
    images: [
      { src: "images/shop/bench-warrant-ipa-scene.webp", alt: "The Bench Warrant IPA can on a wooden desk beside a judge's gavel and a sealed envelope." },
      { src: "images/shop/bench-warrant-ipa.webp", alt: "A tall can of Bench Warrant IPA, a hazy India pale ale from Halton Brewing Company, on a plain light background." }
    ],
    options: []
  },
  {
    slug: "plea-court-mug",
    category: "Drinkware",
    name: "Plea Court Mug",
    price: 19.99,
    summary: "An 11 oz mug that will not call the list until it has had coffee.",
    description: [
      "Plea Court Mug is glossy ceramic for the sitting that starts at 9:30 a.m. The scales on the front have already ruled: the coffee outweighs the gavel.",
      "It says ALL RISE (after coffee), and Plea Court, Est. 9:30 a.m. It holds enough coffee to get through a full docket."
    ],
    details: [],
    specs: [
      { label: "Size", value: "11 oz" },
      { label: "Material", value: "Ceramic" },
      { label: "Finish", value: "Glossy" },
      { label: "Care", value: "Dishwasher and microwave safe, allegedly" },
      { label: "Holds", value: "Enough coffee to get through a full docket" }
    ],
    images: [
      { src: "images/shop/plea-court-mug.webp", alt: "A white ceramic mug of coffee on a desk, printed with scales of justice, ALL RISE (after coffee), and Plea Court, Est. 9:30 a.m., beside a stack of court files." }
    ],
    options: []
  },
  {
    slug: "union-steward-tote",
    category: "Accessories",
    name: "Union Steward Tote",
    price: 24.99,
    summary: "A canvas tote that has read the agreement, and will tell you so.",
    description: [
      "Union Steward Tote is heavyweight natural cotton canvas. The seal says Union Steward, Local Wilhelm, which is not a real local and does not collect dues. The fist is holding a rolled document.",
      "Under that: I know my rights. And yours. And his. It fits a collective agreement, two grievances, and lunch."
    ],
    details: [],
    specs: [
      { label: "Material", value: "Heavyweight natural cotton canvas" },
      { label: "Size", value: "15 x 16 in" },
      { label: "Handles", value: "Long" },
      { label: "Holds", value: "A collective agreement, two grievances, and lunch" }
    ],
    images: [
      { src: "images/shop/union-steward-tote.webp", alt: "A natural canvas tote hanging from a hook, printed with a Union Steward, Local Wilhelm seal and the words I know my rights. And yours. And his." }
    ],
    options: []
  },
  {
    slug: "kitty-committee-keychain",
    category: "Accessories",
    name: "The Kitty Committee Keychain",
    price: 14.99,
    summary: "The board has convened. Motion to sit on your keys: carried.",
    description: [
      "Four enamel charms on a gold-tone ring, one for each member of the committee. Larry has the chair, and has held it since 2016.",
      "Jimmy, Lenny and Freddy are honorary members, held here in loving memory."
    ],
    details: [],
    specs: [
      { label: "Charms", value: "4 enamel charms" },
      { label: "Finish", value: "Gold-tone" },
      { label: "Ring", value: "30 mm split ring" },
      { label: "Committee", value: "4 (quorum: whoever's awake)" },
      { label: "Care", value: "Do not leave on keyboard." }
    ],
    fineprint: "Committee meetings may be rescheduled without notice for naps.",
    images: [
      { src: "images/shop/kitty-committee-keychain.webp", alt: "Four enamel cat-face charms on gold chains, hanging from a gold ring, on white marble." }
    ],
    options: []
  },
  {
    slug: "buckle-services",
    hidden: true,
    name: "Add-on Service",
    price: 0,
    summary: "",
    description: [],
    details: [],
    images: [],
    options: [
      {
        name: "Service",
        values: [
          { label: "Artisanal Spit Shine, performed by hand", name: "Artisanal Spit Shine", blurb: "Performed by hand.", price: 50 },
          { label: "Bald Eagle Fly-By Delivery, weather permitting", name: "Bald Eagle Fly-By Delivery", blurb: "Weather permitting.", price: 1776 },
          { label: "National Anthem Unboxing, a live a cappella performance while you open the box", name: "National Anthem Unboxing", blurb: "A live a cappella performance while you open the box.", price: 250 },
          { label: "Buckle Blessing by a Certified Cowboy", name: "Buckle Blessing by a Certified Cowboy", blurb: "One blessing. The hat stays on.", price: 75 },
          { label: "Extended Warranty, covering rodeos, bar fights with mechanical bulls, and that one wedding", name: "Extended Warranty", blurb: "Rodeos, mechanical bulls, and that one wedding.", price: 199.99 },
          { label: "Monogram Engraving, your initials, or FREEDOM in all caps if you're shy", name: "Monogram Engraving", blurb: "Your initials, or FREEDOM in all caps if you're shy.", price: 89 },
          { label: "Emotional Support Belt. It comes with the buckle. We figured you'd need one.", name: "Emotional Support Belt", blurb: "It comes with the buckle. We figured you'd need one.", price: 0.99 },
          { label: "Gold Leaf Gift Wrap, hand-applied by a guy named Hank", name: "Gold Leaf Gift Wrap", blurb: "Hand-applied by a guy named Hank.", price: 420 },
          { label: "Monthly Buckle Wellness Check-in Call", name: "Monthly Buckle Wellness Check-in Call", blurb: "One call. The monthly part is the joke.", price: 29.99, priceLabel: "$29.99/mo" },
          { label: "Firework Send-off on Delivery", name: "Firework Send-off on Delivery", blurb: "A short burst when the package arrives.", price: 500 }
        ]
      }
    ]
  }

  /* Template for the next product (remove the comment marks, and add a comma after the product above):
  ,{
    slug: "your-product-slug",
    name: "Product name",
    price: 24.99,
    summary: "One short line.",
    description: ["First paragraph.", "Second paragraph."],
    details: ["A short bullet"],
    images: [{ src: "images/shop/your-picture.webp", alt: "What the picture shows." }],
    options: [{ name: "Size", values: ["S", "M", "L", "XL"] }]
  }
  */
];
