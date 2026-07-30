/*
 * Imports supplied photographs into the site's photo slots.
 *
 *   node tools/import-photos.mjs <source-dir>
 *
 * Each slot in src/assets/photos has a fixed size and aspect ratio that the
 * layout reserves space for (see PHOTOS.md). This crops and resizes whatever is
 * supplied to fit, using sharp's attention strategy so the crop keeps the
 * subject rather than blindly taking the centre.
 *
 * MAPPING below records which source file feeds which slot. Update it when new
 * photographs arrive; re-running is safe and idempotent.
 *
 * Sources are never upscaled past their intrinsic size — a small original stays
 * soft, and the script says so rather than quietly producing a blurry slot.
 */

import { readdir, stat } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PHOTOS = join(ROOT, 'src/assets/photos');

/**
 * slot → { w, h, match }
 * `match` is a substring of the source filename, so the mapping survives the
 * hashed prefixes that upload directories tend to add.
 */
const MAPPING = [
  // Third batch — the team portraits. Supplied without usable filenames, so the
  // match strings are the ones we renamed them to; who is who came from the
  // farm, not from the pictures.
  { slot: 'team-kevin', w: 1000, h: 1250, match: 'portrait-kevin' },
  { slot: 'team-max', w: 1000, h: 1250, match: 'portrait-max' },
  { slot: 'team-patrick', w: 1000, h: 1250, match: 'portrait-patrick' },
  { slot: 'team-daniel', w: 1000, h: 1250, match: 'portrait-daniel' },
  { slot: 'team-julian', w: 1000, h: 1250, match: 'portrait-julian' },

  // Second batch. The greenhouse row is already 16:9 and fills the hero slot
  // edge to edge; the group shot is 4:3 and loses a little top and bottom.
  { slot: 'hero-orchard', w: 2400, h: 1350, match: '278460BDEA8D' },
  { slot: 'team-group', w: 2000, h: 1333, match: 'IMG_3587' },

  // First batch.
  { slot: 'greenhouse-exterior', w: 2000, h: 1333, match: 'IMG_8745' },
  { slot: 'farm-gate', w: 2000, h: 1125, match: 'IMG_8745' },
  { slot: 'founder-portrait', w: 1200, h: 1500, match: 'IMG_8745' },
  { slot: 'fruit-cluster', w: 2000, h: 1333, match: 'IMG_8742' },
  { slot: 'og-image', w: 1200, h: 630, match: 'IMG_8742' },
  { slot: 'harvest-hands', w: 1600, h: 1067, match: 'IMG_8741' },
  // The two lowest-resolution sources. Assigned on subject: 8743 has shells and
  // foliage so it sits closest to the blossom band, 8744 is prepared fruit in a
  // bowl which reads as grading rather than flowering.
  { slot: 'blossom', w: 1600, h: 1067, match: 'IMG_8743' },
  { slot: 'packing', w: 1600, h: 1067, match: 'IMG_8744' },
];

const sourceDir = process.argv[2];
if (!sourceDir) {
  console.error('usage: node tools/import-photos.mjs <source-dir>');
  process.exit(1);
}

const files = await readdir(sourceDir);

for (const { slot, w, h, match } of MAPPING) {
  const file = files.find((f) => f.includes(match));
  if (!file) {
    console.warn(`skip  ${slot}: no source matching "${match}"`);
    continue;
  }

  const src = join(sourceDir, file);
  const meta = await sharp(src).metadata();
  const out = join(PHOTOS, `${slot}.jpg`);

  /*
   * Never enlarge. Upscaling invents no detail — it just produces a bigger,
   * blurrier file that Astro then has to process. Instead, shrink the slot to
   * the largest crop the source can fill at the required aspect ratio. Astro
   * clamps its responsive `widths` to the intrinsic size, so a smaller-but-sharp
   * file is strictly better than a stretched one.
   */
  const scale = Math.min(1, meta.width / w, meta.height / h);
  const outW = Math.round(w * scale);
  const outH = Math.round(h * scale);

  /*
   * These files are served as-is — the site builds with Astro's passthrough
   * image service, so nothing downstream will convert or resize them again
   * (see astro.config.mjs for why). This is the only place compression
   * happens, which is why it is tuned harder than a source archive would be:
   * quality 78 with default chroma subsampling roughly halves the bytes, and
   * on a full-bleed photographic band the difference is not visible.
   */
  await sharp(src)
    .rotate() // honour EXIF orientation before cropping
    .resize(outW, outH, { fit: 'cover', position: sharp.strategy.attention })
    .jpeg({ quality: 78, mozjpeg: true, progressive: true })
    .toFile(out);

  const { size } = await stat(out);
  const shortfall = scale < 1;
  console.log(
    `${shortfall ? 'SOFT ' : 'ok   '} ${slot.padEnd(20)} ${String(outW).padStart(4)}×${String(outH).padEnd(4)}` +
      `  ← ${match} (${meta.width}×${meta.height})  ${(size / 1024).toFixed(0)} kB` +
      (shortfall ? `  ← wanted ${w}×${h}; source only fills ${Math.round(scale * 100)}%` : ''),
  );
}
