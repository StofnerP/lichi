# Photography

Every image on the site lives in `src/assets/photos/` at a fixed filename. Swapping
one is a file copy — no code changes.

## How to swap one in

1. Save your photo as **JPEG**, at the exact filename in the table below.
2. Drop it into `src/assets/photos/`, replacing what is there.
3. Run `npm run build`.

Astro converts each photo to WebP, generates the responsive sizes and sets the
width and height attributes, so straight-out-of-camera files are fine. Bigger
than the listed size is good — it will be scaled down. Smaller will look soft.

**If the new photo shows something different from the old one, update its `alt`
text** on the matching `<PhotoBand>` in `src/pages/`. Alt text describes the
image; leaving a stale description in place is a real accessibility fault, not a
cosmetic one.

To bring several photos in at once, put them in a folder and run
`node tools/import-photos.mjs <folder>` — it crops each to the right shape and
never enlarges a source past its native size. The filename mapping is at the top
of that script.

## The slots

> ⚠️ marks a slot whose current image is **smaller than the space it fills**, so it
> will look soft on a large screen. Those are the ones worth replacing first.

| File | Target (px) | Ratio | Current | What it should show | Appears on |
| --- | --- | --- | --- | --- | --- |
| `hero-orchard.jpg` | 2400 × 1350 | 16:9 | 1672 × 941 ⚠️ | Looking down a row of lychee trees inside a greenhouse, light coming through the glass | / (hero) |
| `greenhouse-exterior.jpg` | 2000 × 1333 | 3:2 | 2000 × 1333 | The glasshouses from outside, with the Lombardy landscape or the Alps behind | / (parallax band, captioned)<br>/orchard |
| `fruit-cluster.jpg` | 2000 × 1333 | 3:2 | 2000 × 1333 | Close-up of a ripe cluster still on the branch, shell texture sharp | / (parallax band)<br>/lychees |
| `blossom.jpg` | 1600 × 1067 | 3:2 | 588 × 392 ⚠️ | Flowering panicles in late winter, ideally with bees working them | /orchard |
| `harvest-hands.jpg` | 1600 × 1067 | 3:2 | 1092 × 728 ⚠️ | Hands cutting a panicle, or a full crate at the end of a picking row | /lychees<br>/story |
| `packing.jpg` | 1600 × 1067 | 3:2 | 750 × 500 ⚠️ | Grading and packing — crates, scales, the cold room | /orchard |
| `farm-gate.jpg` | 2000 × 1125 | 16:9 | 2000 × 1125 | The farm shop or gate, as a visitor first sees it | /visit |
| `founder-portrait.jpg` | 1200 × 1500 | 4:5 | 1200 × 1500 | Portrait of the grower among the trees, vertical | /story |
| `team-group.jpg` | 2000 × 1333 | 3:2 | 2000 × 1333 | The whole team together, off the farm — the group shot at the top of the team section | /story |
| `team-kevin.jpg` | 1000 × 1250 | 4:5 | 1000 × 1250 | Portrait of Kevin, CEO — vertical, head and shoulders, ideally on the farm | /story (team) |
| `team-max.jpg` | 1000 × 1250 | 4:5 | 1000 × 1250 | Portrait of Max, COO — vertical, head and shoulders, ideally on the farm | /story (team) |
| `team-patrick.jpg` | 1000 × 1250 | 4:5 | 1000 × 1250 | Portrait of Patrick, CFO/CIO — vertical, head and shoulders, ideally on the farm | /story (team) |
| `team-daniel.jpg` | 1000 × 1250 | 4:5 | 1000 × 1250 | Portrait of Daniel, chief mechanic — vertical, head and shoulders, ideally on the farm | /story (team) |
| `team-julian.jpg` | 1000 × 1250 | 4:5 | 1000 × 1250 | Portrait of Julian, head of the picking crews — vertical, head and shoulders, ideally on the farm | /story (team) |
| `og-image.jpg` | 1200 × 630 | 1.90:1 | 1200 × 630 | Social sharing card — the strongest single image you have, room at the centre | Open Graph / Twitter card on every page |

## Notes

- **Aspect ratio matters more than resolution.** The layout reserves space at the
  ratio given, and each band crops to fill. A photo at a very different shape
  will crop in ways you did not intend — match the ratio and you keep control of
  the framing.
- **The parallax bands crop vertically.** They drift as the page scrolls, so keep
  the subject away from the top and bottom edges; roughly the middle 80% of the
  frame is always visible.
- **The five `team-*.jpg` portraits share one 4:5 crop**, and the row of cards
  only looks even if a replacement is framed like the rest — head and shoulders,
  the same distance back. Their `alt` text describes the picture and lives in
  `src/data/team.ts`; a new photograph of the same person still needs it checked.
- **`og-image.jpg` is the social card.** It is what appears when someone shares a
  link on WhatsApp, Slack or LinkedIn. Keep the subject central — the corners get
  cropped differently by each platform.
- **Regenerating placeholders:** `node tools/generate-art.mjs` fills any slot that
  is **empty**. It will not touch a file that already exists — replacing real
  photography with a placeholder needs an explicit `--force`.
