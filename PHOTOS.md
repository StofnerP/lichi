# Photography

The site ships with generated placeholders so it builds and looks finished today.
Every one is waiting to be replaced by a real photograph of the farm.

## How to swap one in

1. Save your photo as **JPEG**, at the exact filename in the table below.
2. Drop it into `src/assets/photos/`, replacing the placeholder.
3. Run `npm run build`.

That is the whole process — no code changes. Astro converts each photo to WebP,
generates the responsive sizes and sets the width and height attributes, so
straight-out-of-camera files are fine. Bigger than the listed size is fine too;
it will be scaled down. Smaller will look soft.

Placeholders are easy to spot: each one has its own filename printed across it.

## The slots

| File | Size (px) | Ratio | What it should show | Appears on |
| --- | --- | --- | --- | --- |
| `hero-orchard.jpg` | 2400 × 1600 | 3:2 | Looking down a row of lychee trees inside a greenhouse, light coming through the glass | Held in reserve — the home page hero is illustrated, not photographic |
| `greenhouse-exterior.jpg` | 2000 × 1333 | 3:2 | The glasshouses from outside, with the Lombardy landscape or the Alps behind | / (parallax band, captioned)<br>/orchard |
| `fruit-cluster.jpg` | 1600 × 1600 | 1:1 | Close-up of a ripe cluster still on the branch, shell texture sharp | / (parallax band)<br>/lychees |
| `blossom.jpg` | 1600 × 1067 | 3:2 | Flowering panicles in late winter, ideally with bees working them | /orchard |
| `harvest-hands.jpg` | 1600 × 1067 | 3:2 | Hands cutting a panicle, or a full crate at the end of a picking row | /lychees<br>/story |
| `packing.jpg` | 1600 × 1067 | 3:2 | Grading and packing — crates, scales, the cold room | /orchard |
| `farm-gate.jpg` | 2000 × 1125 | 16:9 | The farm shop or gate, as a visitor first sees it | /visit |
| `founder-portrait.jpg` | 1200 × 1500 | 4:5 | Portrait of the grower among the trees, vertical | /story |
| `og-image.jpg` | 1200 × 630 | 1.90:1 | Social sharing card — the strongest single image you have, room at the centre | Open Graph / Twitter card on every page |

## Notes

- **Aspect ratio matters more than resolution.** The layout reserves space at the
  ratio given, and each band crops to fill. A photo at a very different shape
  will crop in ways you did not intend — match the ratio and you keep control of
  the framing.
- **The parallax bands crop vertically.** They drift as the page scrolls, so keep
  the subject away from the top and bottom edges; roughly the middle 80% of the
  frame is always visible.
- **`og-image.jpg` is the social card.** It is what appears when someone shares a
  link on WhatsApp, Slack or LinkedIn. Keep the subject central — the corners get
  cropped differently by each platform.
- **Alt text lives in the pages**, not here. When you replace a photo with
  something that shows a different thing, update the `alt` on the matching
  `<PhotoBand>` so it still describes the image.
- **Regenerating placeholders:** `node tools/generate-art.mjs`. This overwrites
  every file in `src/assets/photos/`, so do not run it after you have put real
  photos in.
