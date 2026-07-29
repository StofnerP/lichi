/**
 * The cultivars in the orchard. Ordered by harvest date, earliest first —
 * the varieties page and the home-page preview both rely on that order.
 */

export interface Variety {
  /** Cultivar name as growers use it. */
  name: string;
  /** Alternative name, where the trade uses one. */
  alsoKnownAs?: string;
  /** Where the cultivar comes from. */
  origin: string;
  /** Position in the six-week picking window. */
  window: string;
  /** Skin colour and shape, in tasting-note register. */
  appearance: string;
  /** How it eats. */
  notes: string;
  /** Seed size — the thing that decides how much fruit you actually get. */
  seed: string;
  /** Short label for the comparison strip. */
  character: string;
  /** 0–1, relative share of the orchard. Used for the proportion bars. */
  share: number;
}

export const VARIETIES: Variety[] = [
  {
    name: 'Tai So',
    alsoKnownAs: 'Mauritius',
    origin: 'Guangdong, China',
    window: 'Week 1–2',
    appearance:
      'Heart-shaped, shoulders slightly uneven, skin a bright brick red that dulls fast once picked.',
    notes:
      'The most perfumed fruit we grow — rose and muscat grape, almost floral enough to be a dessert wine. It bruises if you look at it wrong, which is exactly why it never travels well and why almost nobody in Italy has tasted it properly.',
    seed: 'Full-sized',
    character: 'Perfumed',
    share: 0.18,
  },
  {
    name: 'Kwai May Pink',
    origin: 'Guangdong, China',
    window: 'Week 2–4',
    appearance:
      'Deep carmine deepening to purple at the stem, pebbled shell with sharp, well-defined tubercles.',
    notes:
      'Our benchmark. Dense, crisp flesh with real acidity behind the sweetness, so it finishes clean rather than cloying. If you have only ever eaten lychee from a tin, this is the one that rearranges your idea of the fruit.',
    seed: 'Small, often shrivelled',
    character: 'Benchmark',
    share: 0.34,
  },
  {
    name: 'Salathiel',
    origin: 'Queensland, Australia',
    window: 'Week 3–5',
    appearance: 'Rounder and slightly smaller, matte crimson, unusually thick shell for its size.',
    notes:
      'Bred for flesh recovery and it shows — the seed aborts to a sliver, so you get close to a third more fruit per kilo than the old cultivars. Crisp, almost grape-like snap. The one the restaurants ask for by name because there is nothing to work around.',
    seed: 'Chicken-tongue, aborted',
    character: 'Highest yield',
    share: 0.26,
  },
  {
    name: 'Wai Chee',
    origin: 'Guangdong, China',
    window: 'Week 5–6',
    appearance: 'Compact, squat, dark red with a slightly rough, granular shell.',
    notes:
      'Flowers reliably when a cool spring would leave the others blind, which is the whole reason it is in the ground here. Later, firmer and less aromatic than the Kwai May, with a honeyed rather than floral sweetness. It closes the season.',
    seed: 'Small',
    character: 'Cold-tolerant',
    share: 0.22,
  },
];
