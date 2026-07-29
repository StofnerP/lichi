/*
 * Motion fallback for browsers without CSS scroll-driven animations.
 *
 * Does nothing at all when `animation-timeline: view()` is supported (~84% of
 * traffic) — the CSS in motion.css is already doing the work there — or when
 * the visitor asks for reduced motion. Everything below is dead weight in the
 * common case, which is why it is the only script on the site.
 */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const supportsScrollTimeline =
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('animation-timeline', 'view()');

if (!supportsScrollTimeline && !reduceMotion.matches) {
  document.documentElement.classList.add('js-motion');

  /* ── Reveals ──────────────────────────────────────────────────────────── */

  const revealables = document.querySelectorAll<HTMLElement>('[data-reveal]');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add('is-revealed');
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.05 },
    );

    for (const el of revealables) observer.observe(el);
  } else {
    // No IntersectionObserver either — show everything rather than hide it.
    for (const el of revealables) el.classList.add('is-revealed');
  }

  /* ── Parallax ─────────────────────────────────────────────────────────── */

  const layers = Array.from(document.querySelectorAll<HTMLElement>('.px-layer'));

  if (layers.length > 0) {
    let ticking = false;

    const paint = () => {
      ticking = false;
      const viewportHeight = window.innerHeight;

      for (const layer of layers) {
        const scene = layer.parentElement;
        if (!scene) continue;

        const box = scene.getBoundingClientRect();
        // Skip anything comfortably off-screen.
        if (box.bottom < -200 || box.top > viewportHeight + 200) continue;

        // 0 when the scene's top edge sits at the bottom of the viewport,
        // 1 when its bottom edge reaches the top — the same span the CSS
        // `animation-range: cover 0% cover 100%` covers.
        const span = box.height + viewportHeight;
        const progress = (viewportHeight - box.top) / span;

        // `--px` is a percentage of the layer's own height, matching px-drift.
        const magnitude = Number.parseFloat(
          getComputedStyle(layer).getPropertyValue('--px') || '0',
        );
        const shift = (progress * 2 - 1) * magnitude;

        layer.style.transform = `translate3d(0, ${shift.toFixed(3)}%, 0)`;
      }
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(paint);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    paint();
  }
}

/* If the visitor flips the reduced-motion switch mid-visit, drop straight back
   to a static page rather than leaving half-applied transforms behind. */
reduceMotion.addEventListener('change', (event) => {
  if (!event.matches) return;
  document.documentElement.classList.remove('js-motion');
  for (const layer of document.querySelectorAll<HTMLElement>('.px-layer')) {
    layer.style.transform = '';
  }
});
