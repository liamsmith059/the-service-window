/* Photograph prints for the Memories collage.

 * To add a memory:
 *   1. Liam supplies a print already on white photo paper. Do not add a
 *      border, filter, or frame of your own. Compress it to WebP and keep
 *      the original off the repository.
 *        images/memories/<name>.webp        long edge about 1600px, or the
 *                                           native size if smaller — never
 *                                           upscale
 *        images/memories/<name>-480.webp    a smaller thumbnail of the same
 *                                           image, 480px wide (height follows
 *                                           the print's aspect) — never upscale
 *   2. Append an object to window.MEMORIES:
 *        {
 *          date: "2019-07-12",   // optional: YYYY-MM-DD, YYYY-MM, or YYYY
 *          src: "2019-07-12-cottage.webp",
 *          alt: "A short description of the print.",
 *          caption: "An optional line shown under the picture.",
 *          width: 1600,          // actual pixel size of the large WebP
 *          height: 1000,
 *          tilt: -2.1            // optional: degrees. A default is chosen
 *                                // from the index if omitted.
 *        }
 *      Omit `date` rather than invent one; undated prints keep their
 *      place in this array (dated prints still sort oldest to newest).
 *      Omit `caption` rather than invent one.
 *      `src` is the large filename under images/memories/. If it contains
 *      a slash, it is treated as a path from the site root instead.
 *      An optional `thumb` overrides the default <name>-480.webp.
 *      `width` and `height` should match the large file so the collage
 *      can reserve the right shape.
 *   3. The page lays the prints out in scattered pairs. Adding an entry
 *      here is enough; do not invent dates or photographs.
 */
window.MEMORIES = [
  {
    date: "2016-03-11",
    src: "cottage-lawn.webp",
    alt: "Wilhelm mowing a lawn in the woods, wearing a red tank top.",
    width: 750,
    height: 1334
  },
  {
    date: "2020-04-28",
    src: "arbor-ppe.webp",
    alt: "Wilhelm in a white protective suit, mask, and green gloves, standing in a workshop beside a tractor.",
    width: 1242,
    height: 1656
  },
  {
    date: "2020-08-07",
    src: "algonquin-canoe.webp",
    alt: "Wilhelm carrying a green canoe overhead on a forest trail in Algonquin Park.",
    width: 1200,
    height: 1600
  },
  {
    src: "barbershop.webp",
    alt: "A white-bordered print of Mr. Smithers in a barber's chair with a cigar, having his hair cut by a man in the likeness of Winston Churchill.",
    width: 1402,
    height: 1122
  },
  {
    src: "spacex-welding.webp",
    alt: "A white-bordered print of Mr. Smithers in a SpaceX jacket, welding at sunset with a rocket on the pad behind him.",
    width: 1234,
    height: 1274
  },
  {
    src: "moon-landing.webp",
    alt: "A white-bordered print of Mr. Smithers in a NASA spacesuit, kneeling on the lunar surface with an American flag and the Earth behind him.",
    width: 1243,
    height: 1265
  },
  {
    src: "nvidia.webp",
    alt: "A white-bordered print of Mr. Smithers and a man in the likeness of Jensen Huang, standing back to back in leather jackets and sunglasses beneath an NVIDIA logo.",
    width: 1231,
    height: 1278
  },
  {
    src: "amazon-gym.webp",
    alt: "A white-bordered print of two men in the likeness of Jeff Bezos, in Amazon shirts and silver chains, one bench-pressing in a gym while the other spots him.",
    width: 1226,
    height: 1283
  },
  {
    src: "balls-of-fury.webp",
    alt: "A white-bordered print of Mr. Smithers in a cowboy hat, sunglasses and a red robe, cheering at a Balls of Fury event with a foam finger and a cup.",
    width: 1235,
    height: 1274
  }
];
