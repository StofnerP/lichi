/**
 * The cultivars in the orchard. Ordered by harvest date, earliest first —
 * the varieties page and the home-page preview both rely on that order.
 *
 * Two cultivars, not four. Four went into the trial planting in 2016; two of
 * them flowered reliably under a manufactured winter and those are the two the
 * orchard was planted with, so they are the only two that produce a crop. See
 * the timeline on /story.
 *
 * `share` and `tonnes` are the same split seen from two sides and must stay
 * consistent with SITE.facts.tonnes: 70/30 of 600 t is 420 t and 180 t.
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
  /** Tonnes in an average season. */
  tonnes: number;
}

export const VARIETIES: Variety[] = [
  {
    name: 'Kwai May Pink',
    origin: 'Guangdong, China',
    window: 'Week 1–4',
    appearance:
      'Deep carmine deepening to purple at the stem, pebbled shell with sharp, well-defined tubercles.',
    notes:
      'Our benchmark and the bulk of the crop. Dense, crisp flesh with real acidity behind the sweetness, so it finishes clean rather than cloying. If you have only ever eaten lychee from a tin, this is the one that rearranges your idea of the fruit.',
    seed: 'Small, often shrivelled',
    character: 'The main crop',
    share: 0.7,
    tonnes: 420,
  },
  {
    name: 'No Mai Tsze',
    alsoKnownAs: 'No Mai Chee',
    origin: 'Guangdong, China',
    window: 'Week 4–6',
    appearance:
      'Rounder and slightly squat, a duller brick red with a fine, close-set shell that feels almost leathery.',
    notes:
      'The cultivar the Chinese trade has rated above all others for centuries, and the reason is in the eating: very high sugar, almost no acid, and a chewy density closer to a fresh date than to the Kwai May. It is late, it is shy to set, and it sells for a good deal more. It closes the season.',
    seed: 'Aborted, chicken-tongue',
    character: 'Late and prized',
    share: 0.3,
    tonnes: 180,
  },
];
