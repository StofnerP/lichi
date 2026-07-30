/*
 * Generates every image asset on the site.
 *
 *   node tools/generate-art.mjs
 *
 * Two kinds of output:
 *
 *   src/assets/art/*.svg      Permanent artwork — the five hero parallax layers,
 *                             the botanical illustration, the shell pattern,
 *                             the favicon. These are the design, not stand-ins.
 *
 *   src/assets/photos/*.jpg   Placeholders for the farm's own photography.
 *                             Overwrite any of them with a real photo of the
 *                             same name and rebuild; see PHOTOS.md.
 *
 * The whole file is deterministic — the PRNG is seeded, so re-running produces
 * byte-identical output and never churns the diff.
 */

import { existsSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const ART = join(ROOT, 'src/assets/art');
const PHOTOS = join(ROOT, 'src/assets/photos');

/* ── Palette (mirrors src/styles/tokens.css) ─────────────────────────────── */

const C = {
  canopy: '#12301f',
  canopyDeep: '#0a1d12',
  canopyMid: '#1d4630',
  leaf: '#2f6242',
  leafLight: '#77a37e',
  crimson: '#b3384a',
  crimsonDeep: '#8b2337',
  crimsonLight: '#d4687a',
  blush: '#f2dcd8',
  gold: '#d2a24c',
  goldDeep: '#a2752a',
  parchment: '#f7f2e8',
  parchmentDeep: '#e5d9c4',
  ink: '#191410',
  flesh: '#fdf7f3',
};

/* ── Deterministic PRNG ──────────────────────────────────────────────────── */

const mulberry32 = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const n = (v) => Number(v.toFixed(2));

/* ── Hero parallax layers ────────────────────────────────────────────────── */

const W = 2400;
const H = 1350;

/** Layer 1 — sky. Dawn over the Po valley: cool at the zenith, warm at the horizon. */
function sky() {
  const rand = mulberry32(11);

  const clouds = Array.from({ length: 9 }, (_, i) => {
    const cx = rand() * W;
    const cy = 180 + rand() * 420;
    const rx = 220 + rand() * 380;
    const ry = 18 + rand() * 34;
    const o = 0.16 + rand() * 0.24;
    return `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="url(#cloud)" opacity="${n(o)}"/>`;
  }).join('\n    ');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="presentation">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#c4d3d6"/>
      <stop offset="30%" stop-color="#dde4dc"/>
      <stop offset="58%" stop-color="#f0e7d3"/>
      <stop offset="80%" stop-color="#f7ddbe"/>
      <stop offset="100%" stop-color="#f4cda4"/>
    </linearGradient>
    <radialGradient id="sun" cx="0.72" cy="0.78" r="0.46">
      <stop offset="0%" stop-color="${C.gold}" stop-opacity="0.55"/>
      <stop offset="45%" stop-color="${C.gold}" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="${C.gold}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="cloud" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0"/>
      <stop offset="35%" stop-color="#fffaf0" stop-opacity="1"/>
      <stop offset="70%" stop-color="#fff4e2" stop-opacity="1"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </linearGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#sky)"/>
  <g>
    ${clouds}
  </g>
  <rect width="${W}" height="${H}" fill="url(#sun)"/>
</svg>`;
}

/** Builds one mountain ridge as a closed path across the full width. */
function ridge(rand, { baseline, amplitude, steps, roughness }) {
  const pts = [];
  let y = baseline;
  for (let i = 0; i <= steps; i += 1) {
    const x = (i / steps) * W;
    // A slow swell plus per-step jitter gives peaks that read as a range
    // rather than as noise.
    const swell = Math.sin((i / steps) * Math.PI * 1.6 + 0.7) * amplitude;
    y = baseline - swell - (rand() - 0.5) * roughness;
    pts.push(`${n(x)},${n(y)}`);
  }
  return `M -20,${H} L -20,${n(baseline)} L ${pts.join(' L ')} L ${W + 20},${n(baseline)} L ${W + 20},${H} Z`;
}

/** Layer 2 — the Alps on the northern horizon, flattened by haze. */
function alps() {
  const rand = mulberry32(29);
  const ranges = [
    { baseline: 620, amplitude: 118, steps: 34, roughness: 66, fill: '#aebfc6', opacity: 0.5 },
    { baseline: 690, amplitude: 92, steps: 28, roughness: 54, fill: '#93a8b1', opacity: 0.6 },
    { baseline: 748, amplitude: 62, steps: 22, roughness: 38, fill: '#7b929c', opacity: 0.7 },
  ];

  const paths = ranges
    .map(
      (r) =>
        `<path d="${ridge(rand, r)}" fill="${r.fill}" opacity="${r.opacity}"/>`,
    )
    .join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="presentation">
  <defs>
    <linearGradient id="haze" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#f4e8d4" stop-opacity="0"/>
      <stop offset="70%" stop-color="#f6e2c6" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#f7ddbe" stop-opacity="0.85"/>
    </linearGradient>
  </defs>
  ${paths}
  <rect y="540" width="${W}" height="300" fill="url(#haze)"/>
</svg>`;
}

/** Layer 3 — the glasshouses. Three spans of gable roof, lit from within. */
function greenhouse() {
  const houses = [];
  // Placed left to right, receding slightly toward the centre of the frame.
  const blocks = [
    { x: 120, w: 620, scale: 0.82, bays: 4 },
    { x: 800, w: 760, scale: 1.0, bays: 5 },
    { x: 1620, w: 660, scale: 0.9, bays: 4 },
  ];

  for (const b of blocks) {
    const ground = 880;
    const wallH = 108 * b.scale;
    const roofH = 74 * b.scale;
    const bayW = b.w / b.bays;
    const top = ground - wallH;

    // Sawtooth of gable ends across the block.
    const gables = [];
    for (let i = 0; i < b.bays; i += 1) {
      const x0 = b.x + i * bayW;
      gables.push(`${n(x0)},${n(top)} ${n(x0 + bayW / 2)},${n(top - roofH)} ${n(x0 + bayW)},${n(top)}`);
    }

    // Glazing bars.
    const bars = [];
    for (let i = 0; i <= b.bays * 3; i += 1) {
      const x = b.x + (i * b.w) / (b.bays * 3);
      bars.push(`<line x1="${n(x)}" y1="${n(top)}" x2="${n(x)}" y2="${ground}"/>`);
    }

    houses.push(`<g>
    <polygon points="${gables.join(' ')}" fill="url(#glassRoof)"/>
    <polyline points="${gables.join(' ')}" fill="none" stroke="${C.canopyDeep}" stroke-opacity="0.5" stroke-width="${n(2.5 * b.scale)}"/>
    <rect x="${n(b.x)}" y="${n(top)}" width="${n(b.w)}" height="${n(wallH)}" fill="url(#glassWall)"/>
    <g stroke="${C.canopyDeep}" stroke-opacity="0.28" stroke-width="${n(1.6 * b.scale)}">${bars.join('')}</g>
    <rect x="${n(b.x)}" y="${n(ground - 5)}" width="${n(b.w)}" height="7" fill="${C.canopyDeep}" opacity="0.55"/>
  </g>`);
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="presentation">
  <defs>
    <linearGradient id="glassRoof" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#fdf3dd" stop-opacity="0.95"/>
      <stop offset="100%" stop-color="${C.gold}" stop-opacity="0.62"/>
    </linearGradient>
    <linearGradient id="glassWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="${C.gold}" stop-opacity="0.55"/>
      <stop offset="55%" stop-color="#f6dcae" stop-opacity="0.72"/>
      <stop offset="100%" stop-color="${C.leaf}" stop-opacity="0.55"/>
    </linearGradient>
    <linearGradient id="field" x1="0" y1="0" x2="0" y2="1">
      <!-- Hazy where it meets the foothills, resolving as it comes forward. -->
      <stop offset="0%" stop-color="#c6ceb6"/>
      <stop offset="18%" stop-color="#9fb08a"/>
      <stop offset="55%" stop-color="#6b8a5f"/>
      <stop offset="100%" stop-color="${C.leaf}"/>
    </linearGradient>
  </defs>
  <!-- The plain the glasshouses stand in. Starts at the foot of the mountains
       so no strip of ridge fill shows through, and runs to the bottom of the
       frame so that when this layer drifts against the orchard layer above it,
       no gap of sky can open between the two ground planes. -->
  <rect y="788" width="${W}" height="${H - 788}" fill="url(#field)"/>
  ${houses.join('\n  ')}
</svg>`;
}

/** A single rounded tree canopy built from overlapping lobes. */
function tree(rand, cx, cy, r, fill) {
  const lobes = [];
  const count = 7 + Math.floor(rand() * 4);
  for (let i = 0; i < count; i += 1) {
    const a = (i / count) * Math.PI * 2 + rand() * 0.5;
    const d = r * (0.3 + rand() * 0.42);
    const lr = r * (0.44 + rand() * 0.26);
    lobes.push(
      `<circle cx="${n(cx + Math.cos(a) * d)}" cy="${n(cy + Math.sin(a) * d * 0.72)}" r="${n(lr)}"/>`,
    );
  }
  return `<g fill="${fill}">
      <rect x="${n(cx - r * 0.055)}" y="${n(cy)}" width="${n(r * 0.11)}" height="${n(r * 0.95)}"/>
      ${lobes.join('')}
      <ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(r * 0.92)}" ry="${n(r * 0.72)}"/>
    </g>`;
}

/**
 * Layer 4 — the orchard. Two rows: a low distant one that lets the glasshouse
 * walls read behind it, and a nearer hedge row whose crowns break the ground
 * line. Spacing is wider than the crown diameter so they stay separate trees
 * rather than merging into one dark slab.
 */
function canopy() {
  const rand = mulberry32(53);

  const backRow = [];
  for (let x = -60; x < W + 140; x += 172) {
    backRow.push(tree(rand, x + rand() * 34, 952 + rand() * 12, 66 + rand() * 22, '#35664a'));
  }

  // Kept high enough that the whole row clears the crop the hero's parallax
  // overscan takes off the bottom of the frame — otherwise the crowns get
  // sliced mid-shape and the cut reads as an accident.
  const frontRow = [];
  for (let x = -120; x < W + 200; x += 302) {
    frontRow.push(tree(rand, x + rand() * 60, 1032 + rand() * 14, 106 + rand() * 26, C.canopy));
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="presentation">
  <defs>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
      <!-- Opens on the back row's own green so the ground line reads as a
           horizon rather than as a shelf laid across the frame. -->
      <stop offset="0%" stop-color="#35664a"/>
      <stop offset="40%" stop-color="#1e4830"/>
      <stop offset="100%" stop-color="${C.canopyDeep}"/>
    </linearGradient>
  </defs>
  <rect y="958" width="${W}" height="${H - 958}" fill="url(#ground)"/>
  <g>${backRow.join('\n  ')}</g>
  <g>${frontRow.join('\n  ')}</g>
</svg>`;
}

/* ── Botanical drawing primitives ────────────────────────────────────────── */

/** One lanceolate leaflet, drawn from its base along `angle`. */
function leaflet(x, y, len, wid, angle, fill, veins = true) {
  const rad = (angle * Math.PI) / 180;
  const tx = x + Math.cos(rad) * len;
  const ty = y + Math.sin(rad) * len;
  const px = -Math.sin(rad) * wid;
  const py = Math.cos(rad) * wid;
  const c1x = x + Math.cos(rad) * len * 0.3 + px;
  const c1y = y + Math.sin(rad) * len * 0.3 + py;
  const c2x = x + Math.cos(rad) * len * 0.72 + px;
  const c2y = y + Math.sin(rad) * len * 0.72 + py;
  const c3x = x + Math.cos(rad) * len * 0.72 - px;
  const c3y = y + Math.sin(rad) * len * 0.72 - py;
  const c4x = x + Math.cos(rad) * len * 0.3 - px;
  const c4y = y + Math.sin(rad) * len * 0.3 - py;

  const midrib = veins
    ? `<path d="M ${n(x)},${n(y)} L ${n(tx)},${n(ty)}" stroke="${C.canopyDeep}" stroke-opacity="0.28" stroke-width="${n(wid * 0.09)}" fill="none"/>`
    : '';

  return `<g>
      <path d="M ${n(x)},${n(y)} C ${n(c1x)},${n(c1y)} ${n(c2x)},${n(c2y)} ${n(tx)},${n(ty)} C ${n(c3x)},${n(c3y)} ${n(c4x)},${n(c4y)} ${n(x)},${n(y)} Z" fill="${fill}"/>
      ${midrib}
    </g>`;
}

/** A pinnate lychee leaf: paired leaflets along a rachis. */
function pinnateLeaf(x, y, angle, scale, fill) {
  const rad = (angle * Math.PI) / 180;
  const rachis = 250 * scale;
  const tipX = x + Math.cos(rad) * rachis;
  const tipY = y + Math.sin(rad) * rachis;
  const parts = [
    `<path d="M ${n(x)},${n(y)} L ${n(tipX)},${n(tipY)}" stroke="${fill}" stroke-width="${n(4 * scale)}" stroke-linecap="round" fill="none"/>`,
  ];
  for (let i = 1; i <= 3; i += 1) {
    const t = i / 3.4;
    const bx = x + Math.cos(rad) * rachis * t;
    const by = y + Math.sin(rad) * rachis * t;
    const len = (128 - i * 12) * scale;
    const wid = (30 - i * 2) * scale;
    parts.push(leaflet(bx, by, len, wid, angle - 42, fill));
    parts.push(leaflet(bx, by, len, wid, angle + 42, fill));
  }
  return `<g>${parts.join('')}</g>`;
}

/**
 * The pebbled shell.
 *
 * Real lychee tubercles are irregular, so a tidy polar lattice reads as basket
 * weave rather than fruit. Each scale therefore gets angular and radial jitter,
 * its own rotation, and shading driven by its position relative to a light
 * source at the upper left — the same light the `shell` gradient assumes.
 */
function lycheeFruit(cx, cy, r, { seed = 3, detail = 1, highlight = true } = {}) {
  const rand = mulberry32(seed);
  const scales = [];
  const rings = Math.round(7 * detail);
  // Unit vector toward the light, for per-tubercle shading.
  const lightX = -0.62;
  const lightY = -0.78;

  for (let ring = 0; ring < rings; ring += 1) {
    const rr = (ring + 0.5) / rings;
    const count = Math.max(5, Math.round(rings * 2.9 * rr));
    for (let i = 0; i < count; i += 1) {
      const step = (Math.PI * 2) / count;
      // `ring * 1.7` is an irrational-ish turn per ring so rows never line up.
      const a = i * step + ring * 1.7 + (rand() - 0.5) * step * 0.85;
      const dist = Math.min(0.97, rr + (rand() - 0.5) * 0.1) * r * 0.95;
      const px = cx + Math.cos(a) * dist;
      const py = cy + Math.sin(a) * dist * 0.99;

      // Sized to just overlap its neighbours, so the surface reads as a
      // continuous pebbled skin rather than as scattered confetti. Tubercles
      // also flatten toward the rim, which is what sells the roundness.
      const s = r * 0.16 * (1.12 - rr * 0.42) * (0.82 + rand() * 0.36);
      const rot = n(rand() * 90);

      // −1 fully shadowed, +1 fully lit.
      const lit = (Math.cos(a) * lightX + Math.sin(a) * lightY) * rr;
      const opacity = n(Math.max(0.05, 0.13 + rr * 0.13 - lit * 0.11));
      const fill = lit > 0.3 ? C.crimsonLight : C.crimsonDeep;

      // Rounded diamond — a pebble, not a tile.
      const d =
        `M ${n(px)},${n(py - s)} Q ${n(px + s * 0.62)},${n(py - s * 0.62)} ${n(px + s)},${n(py)} ` +
        `Q ${n(px + s * 0.62)},${n(py + s * 0.62)} ${n(px)},${n(py + s)} ` +
        `Q ${n(px - s * 0.62)},${n(py + s * 0.62)} ${n(px - s)},${n(py)} ` +
        `Q ${n(px - s * 0.62)},${n(py - s * 0.62)} ${n(px)},${n(py - s)} Z`;

      scales.push(
        `<path d="${d}" transform="rotate(${rot} ${n(px)} ${n(py)})" fill="${fill}" opacity="${opacity}"/>`,
      );
    }
  }

  const gloss = highlight
    ? `<ellipse cx="${n(cx - r * 0.34)}" cy="${n(cy - r * 0.38)}" rx="${n(r * 0.24)}" ry="${n(r * 0.15)}" fill="#ffffff" opacity="0.14" transform="rotate(-30 ${n(cx - r * 0.34)} ${n(cy - r * 0.38)})"/>`
    : '';

  return `<g>
      <circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="url(#shell)"/>
      <g clip-path="url(#clip-${seed})">${scales.join('')}</g>
      <circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="none" stroke="${C.crimsonDeep}" stroke-width="${n(r * 0.03)}" stroke-opacity="0.4"/>
      ${gloss}
    </g>
    <clipPath id="clip-${seed}"><circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}"/></clipPath>`;
}

/** Layer 5 — foreground foliage and a fruit cluster, framing the scene. */
function foreground() {
  const cluster = [
    { x: 2010, y: 240, r: 74, seed: 3 },
    { x: 2148, y: 316, r: 66, seed: 7 },
    { x: 2044, y: 396, r: 60, seed: 12 },
  ];

  const fruit = cluster
    .map(
      (f) => `<g>
      <path d="M ${n(f.x)},${n(f.y - f.r)} C ${n(f.x - 10)},${n(f.y - f.r - 60)} ${n(2090)},${n(120)} ${n(2100)},${n(60)}" stroke="${C.canopyMid}" stroke-width="7" fill="none" stroke-linecap="round"/>
      ${lycheeFruit(f.x, f.y, f.r, { seed: f.seed, detail: 1 })}
    </g>`,
    )
    .join('\n  ');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="presentation">
  <defs>
    <radialGradient id="shell" cx="0.36" cy="0.32" r="0.78">
      <stop offset="0%" stop-color="${C.crimsonLight}"/>
      <stop offset="55%" stop-color="${C.crimson}"/>
      <stop offset="100%" stop-color="${C.crimsonDeep}"/>
    </radialGradient>
  </defs>
  <g opacity="0.95">
    ${pinnateLeaf(-40, -30, 38, 1.5, C.canopyDeep)}
    ${pinnateLeaf(120, -80, 62, 1.25, C.canopy)}
    ${pinnateLeaf(330, -110, 74, 0.95, C.canopyMid)}
    ${pinnateLeaf(2440, -20, 142, 1.5, C.canopyDeep)}
    ${pinnateLeaf(2300, -90, 118, 1.15, C.canopy)}
  </g>
  ${fruit}
</svg>`;
}

/* ── Standalone artwork ──────────────────────────────────────────────────── */

/** Botanical plate: whole fruit, cut half, and a leaf spray. */
function botanical() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 720 900" width="720" height="900" role="presentation">
  <defs>
    <radialGradient id="shell" cx="0.36" cy="0.32" r="0.78">
      <stop offset="0%" stop-color="${C.crimsonLight}"/>
      <stop offset="55%" stop-color="${C.crimson}"/>
      <stop offset="100%" stop-color="${C.crimsonDeep}"/>
    </radialGradient>
    <radialGradient id="fleshGrad" cx="0.4" cy="0.34" r="0.8">
      <stop offset="0%" stop-color="#ffffff"/>
      <stop offset="70%" stop-color="${C.flesh}"/>
      <stop offset="100%" stop-color="${C.blush}"/>
    </radialGradient>
    <linearGradient id="seedGrad" x1="0.2" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="#5a3520"/>
      <stop offset="100%" stop-color="#2b160c"/>
    </linearGradient>
  </defs>

  <!-- Leaf spray, radiating from the point where the fruit stem branches. -->
  <g>
    ${pinnateLeaf(300, 262, -122, 1.0, C.leaf)}
    ${pinnateLeaf(300, 262, -74, 0.86, C.canopyMid)}
    ${pinnateLeaf(300, 262, -28, 0.72, C.canopy)}
    <path d="M 300,262 Q 288,300 276,336" stroke="${C.canopy}" stroke-width="11" stroke-linecap="round" fill="none"/>
  </g>

  <!-- Whole fruit, hanging from that stem. -->
  <g>
    ${lycheeFruit(272, 486, 150, { seed: 3, detail: 1.45 })}
  </g>

  <!-- Cut half, overlapping the whole fruit at the lower right. -->
  <g>
    <circle cx="498" cy="694" r="120" fill="${C.crimson}"/>
    <circle cx="498" cy="694" r="120" fill="none" stroke="${C.crimsonDeep}" stroke-width="4" stroke-opacity="0.55"/>
    <circle cx="498" cy="694" r="105" fill="url(#fleshGrad)"/>
    <!-- Flesh sits slightly proud of the shell, so it shades where they meet. -->
    <circle cx="498" cy="694" r="105" fill="none" stroke="${C.blush}" stroke-width="14" stroke-opacity="0.55"/>
    <ellipse cx="490" cy="702" rx="46" ry="61" fill="url(#seedGrad)" transform="rotate(-9 490 702)"/>
    <ellipse cx="476" cy="682" rx="13" ry="20" fill="#ffffff" opacity="0.14" transform="rotate(-9 476 682)"/>
  </g>
</svg>`;
}

/** Seamless tile of the shell's tubercles, used as a section-divider texture. */
function shellPattern() {
  const size = 120;
  const cells = [];
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const offset = row % 2 === 0 ? 0 : size / 8;
      const x = col * (size / 4) + offset + size / 8;
      const y = row * (size / 4) + size / 8;
      const s = size / 11;
      cells.push(
        `<path d="M ${n(x)},${n(y - s)} L ${n(x + s)},${n(y)} L ${n(x)},${n(y + s)} L ${n(x - s)},${n(y)} Z"/>`,
      );
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" role="presentation">
  <g fill="currentColor">${cells.join('')}</g>
</svg>`;
}

/** Favicon — a single lychee, readable at 16px. */
function favicon() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64">
  <defs>
    <radialGradient id="s" cx="0.36" cy="0.3" r="0.8">
      <stop offset="0%" stop-color="${C.crimsonLight}"/>
      <stop offset="55%" stop-color="${C.crimson}"/>
      <stop offset="100%" stop-color="${C.crimsonDeep}"/>
    </radialGradient>
  </defs>
  <rect width="64" height="64" rx="14" fill="${C.canopy}"/>
  <path d="M 34,20 C 34,12 40,8 46,7" stroke="${C.leafLight}" stroke-width="3.4" fill="none" stroke-linecap="round"/>
  <ellipse cx="45" cy="12" rx="9" ry="5" fill="${C.leaf}" transform="rotate(-28 45 12)"/>
  <circle cx="30" cy="38" r="18" fill="url(#s)"/>
  <g fill="${C.crimsonDeep}" opacity="0.42">
    <path d="M 30,30 L 33.4,33.4 L 30,36.8 L 26.6,33.4 Z"/>
    <path d="M 22,38 L 25.4,41.4 L 22,44.8 L 18.6,41.4 Z"/>
    <path d="M 38,38 L 41.4,41.4 L 38,44.8 L 34.6,41.4 Z"/>
    <path d="M 30,44 L 33.4,47.4 L 30,50.8 L 26.6,47.4 Z"/>
  </g>
  <ellipse cx="24" cy="31" rx="5" ry="3.4" fill="#ffffff" opacity="0.26" transform="rotate(-30 24 31)"/>
</svg>`;
}

/* ── Photo placeholders ──────────────────────────────────────────────────── */

/**
 * Every photo the site expects. `subject` is what should replace it — the same
 * list drives PHOTOS.md, so the two can never drift apart.
 */
export const PHOTO_SLOTS = [
  {
    /*
     * 16:9, not 3:2. This is the home page hero — a band that stays wide and
     * shallow at every viewport, so the extra height of a 3:2 frame is height
     * the layout would only crop away again.
     */
    file: 'hero-orchard',
    w: 2400,
    h: 1350,
    tone: 'canopy',
    subject: 'Looking down a row of lychee trees inside a greenhouse, light coming through the glass',
    usedOn: ['/ (hero)'],
  },
  {
    file: 'greenhouse-exterior',
    w: 2000,
    h: 1333,
    tone: 'sky',
    subject: 'The glasshouses from outside, with the Lombardy landscape or the Alps behind',
    usedOn: ['/ (parallax band, captioned)', '/orchard'],
  },
  {
    // Landscape, not square. This only ever appears in full-bleed bands that are
    // roughly 3:1 on a desktop, so a square source loses three quarters of its
    // height to the crop and lands on an unreadable extreme close-up.
    file: 'fruit-cluster',
    w: 2000,
    h: 1333,
    tone: 'crimson',
    subject: 'Close-up of a ripe cluster still on the branch, shell texture sharp',
    usedOn: ['/ (parallax band)', '/lychees'],
  },
  {
    file: 'blossom',
    w: 1600,
    h: 1067,
    tone: 'gold',
    subject: 'Flowering panicles in late winter, ideally with bees working them',
    usedOn: ['/orchard'],
  },
  {
    file: 'harvest-hands',
    w: 1600,
    h: 1067,
    tone: 'canopy',
    subject: 'Hands cutting a panicle, or a full crate at the end of a picking row',
    usedOn: ['/lychees', '/story'],
  },
  {
    file: 'packing',
    w: 1600,
    h: 1067,
    tone: 'parchment',
    subject: 'Grading and packing — crates, scales, the cold room',
    usedOn: ['/orchard'],
  },
  {
    file: 'farm-gate',
    w: 2000,
    h: 1125,
    tone: 'gold',
    subject: 'The farm shop or gate, as a visitor first sees it',
    usedOn: ['/visit'],
  },
  {
    file: 'founder-portrait',
    w: 1200,
    h: 1500,
    tone: 'canopy',
    subject: 'Portrait of the grower among the trees, vertical',
    usedOn: ['/story'],
  },
  {
    file: 'team-group',
    w: 2000,
    h: 1333,
    tone: 'gold',
    subject: 'The whole team together, off the farm — the group shot at the top of the team section',
    usedOn: ['/story'],
  },
  /*
   * One portrait per person on the team, all at the same 4:5 crop so the row of
   * cards stays even. `subject` names who belongs in the slot — the file name
   * alone would not survive someone changing roles.
   */
  ...[
    ['kevin', 'Kevin, CEO'],
    ['max', 'Max, COO'],
    ['patrick', 'Patrick, CFO/CIO'],
    ['daniel', 'Daniel, chief mechanic'],
    ['julian', 'Julian, head of the picking crews'],
  ].map(([name, who]) => ({
    file: `team-${name}`,
    w: 1000,
    h: 1250,
    tone: 'canopy',
    subject: `Portrait of ${who} — vertical, head and shoulders, ideally on the farm`,
    usedOn: ['/story (team)'],
  })),
  {
    file: 'og-image',
    w: 1200,
    h: 630,
    tone: 'crimson',
    subject: 'Social sharing card — the strongest single image you have, room at the centre',
    usedOn: ['Open Graph / Twitter card on every page'],
  },
];

const TONES = {
  canopy: [C.canopy, C.leaf, C.canopyDeep],
  sky: ['#9fb3bb', '#dfe4d8', '#7b929c'],
  crimson: [C.crimsonDeep, C.crimson, '#5e1624'],
  gold: [C.goldDeep, C.gold, '#7c5518'],
  parchment: [C.parchmentDeep, C.parchment, '#c9b998'],
};

function placeholderSvg({ file, w, h, tone, subject }) {
  const [a, b, c] = TONES[tone];
  const rand = mulberry32(file.length * 37);
  const short = Math.min(w, h);

  // A few soft blooms so each placeholder has its own composition rather than
  // being a flat swatch.
  const blooms = Array.from({ length: 5 }, (_, i) => {
    const cx = rand() * w;
    const cy = rand() * h;
    const r = short * (0.24 + rand() * 0.4);
    return `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${i % 2 ? b : c}" opacity="${n(0.16 + rand() * 0.18)}"/>`;
  }).join('');

  const label = `${file}.jpg`;
  const dims = `${w} × ${h}`;
  const fs = Math.max(18, Math.round(short * 0.038));

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
  <defs>
    <linearGradient id="g" x1="0.1" y1="0" x2="0.9" y2="1">
      <stop offset="0%" stop-color="${a}"/>
      <stop offset="55%" stop-color="${b}" stop-opacity="0.75"/>
      <stop offset="100%" stop-color="${c}"/>
    </linearGradient>
    <pattern id="tex" width="46" height="46" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
      <path d="M 23,14 L 32,23 L 23,32 L 14,23 Z" fill="#ffffff" opacity="0.05"/>
    </pattern>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
  <g>${blooms}</g>
  <rect width="${w}" height="${h}" fill="url(#tex)"/>
  <g font-family="DejaVu Sans, sans-serif" text-anchor="middle" fill="#ffffff">
    <text x="${n(w / 2)}" y="${n(h / 2 - fs * 0.5)}" font-size="${fs}" font-weight="bold" opacity="0.9" letter-spacing="${n(fs * 0.06)}">${label}</text>
    <text x="${n(w / 2)}" y="${n(h / 2 + fs * 1.1)}" font-size="${n(fs * 0.66)}" opacity="0.62">${dims} — replace with a real photo</text>
    <text x="${n(w / 2)}" y="${n(h / 2 + fs * 2.5)}" font-size="${n(fs * 0.56)}" opacity="0.46">${escapeXml(subject)}</text>
  </g>
</svg>`;
}

const escapeXml = (s) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/* ── Write everything ────────────────────────────────────────────────────── */

async function main() {
  await mkdir(ART, { recursive: true });
  await mkdir(PHOTOS, { recursive: true });

  const art = {
    'layer-1-sky.svg': sky(),
    'layer-2-alps.svg': alps(),
    'layer-3-greenhouse.svg': greenhouse(),
    'layer-4-canopy.svg': canopy(),
    'layer-5-foreground.svg': foreground(),
    'lychee-botanical.svg': botanical(),
    'shell-pattern.svg': shellPattern(),
  };

  for (const [name, svg] of Object.entries(art)) {
    await writeFile(join(ART, name), `${svg}\n`, 'utf8');
    console.log(`art      ${name}`);
  }

  await writeFile(join(ROOT, 'public/favicon.svg'), `${favicon()}\n`, 'utf8');
  console.log('art      public/favicon.svg');

  /*
   * Never clobber a photograph that is already in place. This script exists to
   * fill empty slots, and real photography is the thing it would destroy —
   * `--force` is the only way to overwrite, and it is not something you want to
   * discover you needed after the fact.
   */
  const force = process.argv.includes('--force');

  for (const slot of PHOTO_SLOTS) {
    const out = join(PHOTOS, `${slot.file}.jpg`);

    if (!force && existsSync(out)) {
      console.log(`keep     ${slot.file}.jpg  (already present — pass --force to replace)`);
      continue;
    }

    const svg = placeholderSvg(slot);
    await sharp(Buffer.from(svg)).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
    console.log(`photo    ${slot.file}.jpg  ${slot.w}×${slot.h}`);
  }

  await writeFile(join(ROOT, 'PHOTOS.md'), await photosDoc(), 'utf8');
  console.log('doc      PHOTOS.md');
}

/**
 * PHOTOS.md is generated from PHOTO_SLOTS, and the "Current" column is measured
 * off the files on disk — so the table cannot drift from what is actually in the
 * slots, however the images got there.
 */
async function photosDoc() {
  const rows = [];
  let anySoft = false;

  for (const s of PHOTO_SLOTS) {
    const path = join(PHOTOS, `${s.file}.jpg`);
    let current = '— missing —';
    if (existsSync(path)) {
      const m = await sharp(path).metadata();
      const soft = m.width < s.w || m.height < s.h;
      if (soft) anySoft = true;
      current = `${m.width} × ${m.height}${soft ? ' ⚠️' : ''}`;
    }
    rows.push(
      `| \`${s.file}.jpg\` | ${s.w} × ${s.h} | ${ratio(s.w, s.h)} | ${current} | ${s.subject} | ${s.usedOn.join('<br>')} |`,
    );
  }

  const softNote = anySoft
    ? `
> ⚠️ marks a slot whose current image is **smaller than the space it fills**, so it
> will look soft on a large screen. Those are the ones worth replacing first.
`
    : '';

  return `# Photography

Every image on the site lives in \`src/assets/photos/\` at a fixed filename. Swapping
one is a file copy — no code changes.

## How to swap one in

1. Save your photo as **JPEG**, at the exact filename in the table below.
2. Drop it into \`src/assets/photos/\`, replacing what is there.
3. Run \`npm run build\`.

Astro converts each photo to WebP, generates the responsive sizes and sets the
width and height attributes, so straight-out-of-camera files are fine. Bigger
than the listed size is good — it will be scaled down. Smaller will look soft.

**If the new photo shows something different from the old one, update its \`alt\`
text** on the matching \`<PhotoBand>\` in \`src/pages/\`. Alt text describes the
image; leaving a stale description in place is a real accessibility fault, not a
cosmetic one.

To bring several photos in at once, put them in a folder and run
\`node tools/import-photos.mjs <folder>\` — it crops each to the right shape and
never enlarges a source past its native size. The filename mapping is at the top
of that script.

## The slots
${softNote}
| File | Target (px) | Ratio | Current | What it should show | Appears on |
| --- | --- | --- | --- | --- | --- |
${rows.join('\n')}

## Notes

- **Aspect ratio matters more than resolution.** The layout reserves space at the
  ratio given, and each band crops to fill. A photo at a very different shape
  will crop in ways you did not intend — match the ratio and you keep control of
  the framing.
- **The parallax bands crop vertically.** They drift as the page scrolls, so keep
  the subject away from the top and bottom edges; roughly the middle 80% of the
  frame is always visible.
- **The five \`team-*.jpg\` portraits share one 4:5 crop**, and the row of cards
  only looks even if a replacement is framed like the rest — head and shoulders,
  the same distance back. Their \`alt\` text describes the picture and lives in
  \`src/data/team.ts\`; a new photograph of the same person still needs it checked.
- **\`og-image.jpg\` is the social card.** It is what appears when someone shares a
  link on WhatsApp, Slack or LinkedIn. Keep the subject central — the corners get
  cropped differently by each platform.
- **Regenerating placeholders:** \`node tools/generate-art.mjs\` fills any slot that
  is **empty**. It will not touch a file that already exists — replacing real
  photography with a placeholder needs an explicit \`--force\`.
`;
}

/*
 * Snapped to the ratio a photographer would actually recognise. An exact GCD is
 * no use here: 1600×1067 is 3:2 for every practical purpose, but reduces to
 * "1600:1067" because 1067 is prime to 1600.
 */
const COMMON_RATIOS = [
  [1, 1],
  [5, 4],
  [4, 3],
  [3, 2],
  [16, 10],
  [16, 9],
  [2, 1],
  [4, 5],
  [3, 4],
  [2, 3],
  [9, 16],
];

const ratio = (w, h) => {
  const target = w / h;
  for (const [a, b] of COMMON_RATIOS) {
    if (Math.abs(a / b - target) < 0.012) return `${a}:${b}`;
  }
  return `${target.toFixed(2)}:1`;
};

await main();
