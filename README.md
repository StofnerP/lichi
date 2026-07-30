# OW Elements

Website for **OW Elements** — lychee grown under glass in Lombardy, Italy.

A static site: no database, no server, no runtime dependencies. It builds to plain
HTML and ships roughly 1.5 KB of JavaScript, none of which runs in most browsers.

---

## Before this goes live

Three things need doing. The first is not optional.

### 1. Fill in the company details

Open **`src/data/site.ts`**. Everything the business says about itself lives in
that one file — the footer, the contact page, all four legal pages and the
structured data all read from it.

Values still wrapped in `pending()` render on the page as a **loud amber
marker**, so you can see at a glance what is missing. When `pending()` no longer
appears in that file, the site is ready.

> **Why they are blank.** Art. 2250 of the Italian civil code requires a business
> website to publish its real partita IVA, REA number, codice fiscale and
> registered office. Inventing plausible-looking ones would be a fabricated legal
> record, so none were written. The same goes for the street address, the phone
> number and the email address.

While you are in there, set `SITE.url` to the real domain — canonical URLs, the
sitemap and the social share tags all derive from it.

**Have the legal pages reviewed.** The text in `src/pages/legal/` is a careful,
accurate starting point for a farm that sells nothing online, but it is not legal
advice. A commercialista should check it against the company's actual form and
activity. Each file opens with a note on what it assumes.

### 2. Add real photographs

The site ships with generated placeholders so it builds and looks finished today.
Replacing one is a matter of dropping a JPEG into `src/assets/photos/` under the
same filename and rebuilding — no code changes.

**See [PHOTOS.md](PHOTOS.md)** for the nine slots, their exact dimensions and what
each should show.

### 3. Connect the contact form

The form at `/contact` currently sends nothing, and says so on the page rather
than pretending to work. It is wired for **Netlify Forms** as written — deploy on
Netlify and it starts working. For **Formspree** instead, set the `action` and
delete two attributes. Instructions are at the top of
`src/components/ContactForm.astro`.

---

## Running it

```sh
npm install
npm run dev        # http://localhost:4321
npm run build      # → dist/
npm run preview    # serve dist/ locally
```

Node 20 or newer.

### Regenerating the artwork

```sh
node tools/generate-art.mjs
```

Redraws the hero's parallax layers, the botanical illustration and the favicon.
It fills any **empty** photo slot with a placeholder but will not touch a slot
that already has a photograph in it — replacing real photography needs an
explicit `--force`. It also rewrites `PHOTOS.md`, which is generated from the
same slot list, so the two cannot drift apart.

The script is deterministic: its PRNG is seeded, so re-running produces
byte-identical output and never churns the diff.

### Bringing in photographs

```sh
node tools/import-photos.mjs <folder>
```

Crops each source to its slot's aspect ratio, compresses it, and never enlarges
past the source's native size — a slot whose source is too small is reported as
`SOFT` rather than quietly upscaled. The filename mapping is at the top of the
script.

**This is the only place image compression happens.** The site builds with
Astro's passthrough image service, so whatever this script writes is exactly
what gets served — see the note in `astro.config.mjs`.

---

## How it is put together

```
src/
  data/site.ts          Single source of truth — company, contact, legal, season
  data/varieties.ts     The four cultivars
  assets/art/           Hero parallax layers, botanical plate, shell pattern (SVG)
  assets/photos/        Photo slots — replace these
  styles/tokens.css     Palette, type scale, spacing. Semantic tokens only in components
  styles/global.css     Reset, typography, layout primitives
  styles/motion.css     Parallax and scroll reveals
  scripts/motion.ts     The only script. Inert in most browsers — see below
  layouts/              Base (every page), Legal (the four legal pages)
  components/           Header, Footer, Seo, HeroScene, PhotoBand, …
  pages/                11 routes
tools/generate-art.mjs  Draws everything in assets/art and assets/photos
```

### Parallax

Three layers of progressive enhancement, in this order:

1. **No JavaScript, no scroll-timeline support** — every element renders in its
   final, fully visible state. The page is complete without any of this.
2. **`animation-timeline: view()` supported** (~84% of traffic) — native CSS
   scroll-driven animation. No scroll listener, no JavaScript, no jank.
3. **Neither, but JavaScript available** — `src/scripts/motion.ts` feature-detects,
   adds `.js-motion` and drives the same effects with `requestAnimationFrame`.

`prefers-reduced-motion: reduce` disables all of it, in every branch.

Two things worth knowing before editing this:

- **`overflow: clip`, never `overflow: hidden`** on a parallax container.
  `hidden` makes the element a scroll container, which stops `view()` resolving
  against the page and silently kills the effect.
- **Keep `--px` within ±10.** `.px-layer` overscans by 12%; drift beyond that
  exposes the edge of the artwork.

### Privacy by construction

The built site makes **zero external network requests**. Fonts are self-hosted via
`@fontsource-variable` rather than pulled from Google Fonts, there is no
analytics, and nothing is embedded from a third party. That is what lets
`/legal/cookies` say truthfully that no consent banner is needed.

Adding analytics, a Google Maps embed or a video player would change that, and
`/legal/cookies` and `/legal/privacy` would both need rewriting. Both files open
with a note saying so.

---

## Deploying

The site is served by a **Cloudflare Worker** in assets-only mode. `wrangler.jsonc`
holds the whole configuration — `dist/` as the asset directory, and the built
`404.html` for unknown paths. There is no `main` script: Cloudflare serves the
files directly.

```sh
npm run build && npx wrangler deploy
```

Cloudflare's Git-connected builds read the same file, so a push to `main`
redeploys with identical settings. Build command `npm run build`, deploy command
`npx wrangler deploy`. `.node-version` pins the builder to Node 22.

**The custom domain is bound in the dashboard, not here.** Worker → *Settings →
Domains & Routes → Add Custom Domain*. Cloudflare creates the DNS record and
issues the certificate itself. Until that is done the site is only reachable at
its `*.workers.dev` address, no matter how healthy the deploy is.

### Why there is no image optimization in the build

Astro's default image service needs `sharp`, a native module. It runs fine
locally but not in Cloudflare's build container — a deploy produced correct
HTML, CSS and SVG while every `_astro/*.webp` was simply missing, which showed up
as broken photo bands in production. The build therefore uses
`passthroughImageService()`: images are emitted exactly as committed, and
`tools/import-photos.mjs` does the cropping and compression up front instead.

The trade-off is no WebP and no `srcset`. If you want those back, that is one
line in `astro.config.mjs` — but verify the images actually survive a Cloudflare
build before relying on it.

---

## Accessibility

Semantic landmarks, a skip link, visible focus rings, correct heading order and
real alt text throughout. The mobile menu is a `<details>` disclosure, so it opens
and takes keyboard focus correctly with no JavaScript at all. Colour contrast
meets WCAG AA against the token palette.

When you replace a photograph with one showing something different, update the
`alt` text on the matching `<PhotoBand>`.
