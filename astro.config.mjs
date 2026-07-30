// @ts-check
import { defineConfig, passthroughImageService } from 'astro/config';
import sitemap from '@astrojs/sitemap';

import { SITE } from './src/data/site.ts';

// https://astro.build/config
export default defineConfig({
  site: SITE.url,
  trailingSlash: 'ignore',
  integrations: [sitemap()],
  build: {
    // Emit `/about/index.html` so the site works on any static host without
    // rewrite rules (GitHub Pages, Netlify, S3, a plain nginx root).
    format: 'directory',
  },
  image: {
    /*
     * Astro's default image service needs `sharp`, which is a native module. It
     * works here but not in the Cloudflare Workers build container — the deploy
     * produced HTML, CSS and SVG correctly while every `_astro/*.webp` was
     * simply absent, which is what broke the photo bands in production.
     *
     * Passthrough removes image processing from the build entirely: the files
     * are emitted exactly as they are committed. That is safe to do here only
     * because tools/import-photos.mjs already crops and compresses each slot to
     * its final size, in an environment where sharp demonstrably runs.
     *
     * The cost is no WebP conversion and no `srcset`. If the images are ever
     * confirmed working end-to-end, this is the one line to revisit.
     */
    service: passthroughImageService(),
  },
  vite: {
    build: {
      cssCodeSplit: false,
    },
  },
});
