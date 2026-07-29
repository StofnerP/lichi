// @ts-check
import { defineConfig } from 'astro/config';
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
    // Photo slots are large; cap the widths we generate so the build stays quick
    // and the payload stays small once real photography is dropped in.
    responsiveStyles: true,
  },
  vite: {
    build: {
      cssCodeSplit: false,
    },
  },
});
