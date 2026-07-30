import type { APIRoute } from 'astro';
import { SITE } from '../data/site';

/*
 * Generated rather than kept as a static file in public/.
 *
 * The sitemap line has to carry an absolute URL, and a hand-written robots.txt
 * silently keeps pointing at the old domain when SITE.url changes — which is
 * exactly what happened when this site moved off owelements.it. Deriving it
 * means the two cannot drift apart again.
 */
export const GET: APIRoute = () => {
  const body = [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${new URL('sitemap-index.xml', SITE.url).href}`,
    '',
  ].join('\n');

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
